// Cloudflare Pages Function: GET /api/live-status
//
// Returns live-streaming status for all members in the exact shape the
// current site consumes:
//   { "statuses": { "<slug>": { "isLive": boolean, ... } }, "fetchedAt": <epoch ms> }
//
// Design (Cloudflare migration, step 2; Kick official API switch):
// - Upstream is the Kick OFFICIAL Public API with an App Access Token
//   (OAuth client_credentials), replacing the unofficial kick.com/api/v2
//   endpoint used on Vercel. Credentials come from Pages secrets
//   KICK_CLIENT_ID / KICK_CLIENT_SECRET (env only; values are never
//   written in code, files, or logs, and never sent to the client).
// - One batched request fetches all members:
//   GET https://api.kick.com/public/v1/channels?slug=a&slug=b... (max 50).
//   Live detection uses stream.is_live only (viewer_count can be 0 for
//   channels that hide it). stream.url / stream.key are never read into
//   the response; only whitelisted fields are mapped.
// - A 60-second shared cache (Cache API) fronts the upstream calls, so
//   Kick sees one fetch round per minute (1,440/day) regardless of
//   visitor count. `fetchedAt` is the actual upstream fetch time (cache
//   generation time), preserving the current 60s-step "最終更新" display.
// - Degraded operation: 401 -> refresh token once and retry. 429/5xx ->
//   honor Retry-After with exponential backoff, then serve the previous
//   (stale) cached response instead of an empty/offline page. Slugs
//   missing from the upstream response are treated as individually
//   unavailable (isLive: false + log) without failing the whole response;
//   the exact missing-slug behavior is to be confirmed in the Pages
//   preview measurement (official docs do not specify it).
// - YouTube support is kept for parity (env YOUTUBE_API_KEY) but no
//   current member has a YouTube handle, so that path is dormant.
//
// Spec source: KickDevDocs + official OpenAPI (see
// kick-official-api-research.md in the migration records).

import membersJson from "../../content/members/members.json";

type StreamingPlatform =
  | "kick"
  | "youtube"
  | "twitch"
  | "fuwacchi"
  | "niconico"
  | "twitcasting";

type StreamingHandle = {
  platform: StreamingPlatform;
  username: string;
  url: string;
};

type Member = {
  slug: string;
  streamingPlatforms: StreamingHandle[];
};

type LiveStatus = {
  isLive: boolean;
  platform?: StreamingPlatform;
  liveUrl?: string;
  title?: string;
  viewers?: number;
  thumbnail?: string;
  // Kick category name (channel.category.name); live only.
  category?: string;
  // Stream start time (stream.start_time, ISO 8601); live only.
  // Clients derive elapsed time from this.
  startedAt?: string;
};

interface Env {
  KICK_CLIENT_ID?: string;
  KICK_CLIENT_SECRET?: string;
  YOUTUBE_API_KEY?: string;
  // Optional overrides for local mock verification only. Unset in
  // production, where the official endpoints below are used.
  KICK_TOKEN_URL?: string;
  KICK_API_BASE_URL?: string;
}

const members = (membersJson as { members: Member[] }).members;

const CACHE_TTL_SECONDS = 60;
const STALE_TTL_SECONDS = 900;
const NEGATIVE_CACHE_SECONDS = 15;
const FETCH_TIMEOUT_MS = 4000;
const TOKEN_REFRESH_MARGIN_MS = 5 * 60_000;
const MAX_UPSTREAM_ATTEMPTS = 3;
const MAX_RETRY_WAIT_MS = 5000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Kick official API: token (client_credentials)
// ---------------------------------------------------------------------------

// Module-scope token cache (per isolate). expires_in is read dynamically;
// the token is refreshed 5 minutes before expiry, and once on a 401.
let cachedToken: { value: string; expiresAt: number } | null = null;

async function getKickAccessToken(env: Env): Promise<string | null> {
  if (!env.KICK_CLIENT_ID || !env.KICK_CLIENT_SECRET) return null;
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt - TOKEN_REFRESH_MARGIN_MS > now) {
    return cachedToken.value;
  }
  const tokenUrl = env.KICK_TOKEN_URL ?? "https://id.kick.com/oauth/token";
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: env.KICK_CLIENT_ID,
    client_secret: env.KICK_CLIENT_SECRET,
  });
  const res = await fetchWithTimeout(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res || !res.ok) return null;
  try {
    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) return null;
    const ttlMs = (data.expires_in ?? 3600) * 1000;
    cachedToken = { value: data.access_token, expiresAt: now + ttlMs };
    return cachedToken.value;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Kick official API: channels (batched by slug)
// ---------------------------------------------------------------------------

type KickChannel = {
  slug?: string;
  stream_title?: string;
  category?: { name?: string } | null;
  stream?: {
    is_live?: boolean;
    viewer_count?: number;
    start_time?: string;
    thumbnail?: string;
    // stream.url / stream.key exist upstream but are deliberately not
    // declared or read here: they must never reach the client.
  } | null;
};

type ChannelsResult =
  | { kind: "ok"; liveByUsername: Map<string, LiveStatus>; seenSlugs: Set<string> }
  | { kind: "unauthorized" }
  | { kind: "error" };

function retryWaitMs(res: Response | null, attempt: number): number {
  const retryAfter = res?.headers.get("Retry-After");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
      return Math.min(Math.max(seconds, 0) * 1000, MAX_RETRY_WAIT_MS);
    }
    const at = Date.parse(retryAfter);
    if (Number.isFinite(at)) {
      return Math.min(Math.max(at - Date.now(), 0), MAX_RETRY_WAIT_MS);
    }
  }
  return Math.min(500 * 2 ** attempt, MAX_RETRY_WAIT_MS);
}

async function fetchKickChannels(
  env: Env,
  usernames: string[],
  token: string,
): Promise<ChannelsResult> {
  const apiBase = env.KICK_API_BASE_URL ?? "https://api.kick.com/public/v1";
  const params = new URLSearchParams();
  for (const username of usernames) params.append("slug", username);
  const url = `${apiBase}/channels?${params.toString()}`;

  for (let attempt = 0; attempt < MAX_UPSTREAM_ATTEMPTS; attempt++) {
    const res = await fetchWithTimeout(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    if (res && res.status === 401) return { kind: "unauthorized" };
    if (res && res.ok) {
      try {
        const data = (await res.json()) as { data?: KickChannel[] };
        const liveByUsername = new Map<string, LiveStatus>();
        const seenSlugs = new Set<string>();
        for (const channel of data.data ?? []) {
          if (!channel.slug) continue;
          const key = channel.slug.toLowerCase();
          seenSlugs.add(key);
          const stream = channel.stream;
          if (!stream || stream.is_live !== true) continue;
          liveByUsername.set(key, {
            isLive: true,
            platform: "kick",
            // stream_title is channel-scoped and may hold a previous
            // title while offline; it is only surfaced when live.
            title: channel.stream_title,
            viewers: stream.viewer_count,
            thumbnail: stream.thumbnail ?? undefined,
            category: channel.category?.name ?? undefined,
            startedAt: stream.start_time ?? undefined,
          });
        }
        return { kind: "ok", liveByUsername, seenSlugs };
      } catch {
        return { kind: "error" };
      }
    }
    const retryable = res === null || res.status === 429 || res.status >= 500;
    if (!retryable || attempt === MAX_UPSTREAM_ATTEMPTS - 1) {
      return { kind: "error" };
    }
    await sleep(retryWaitMs(res, attempt));
  }
  return { kind: "error" };
}

// ---------------------------------------------------------------------------
// YouTube (parity path; dormant while no member has a YouTube handle)
// ---------------------------------------------------------------------------

async function checkYouTube(
  handle: StreamingHandle,
  apiKey: string | undefined,
): Promise<LiveStatus | null> {
  if (!apiKey) return null;

  let channelId = handle.username;
  if (!handle.username.startsWith("UC")) {
    const resolveUrl = `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${encodeURIComponent(handle.username)}&key=${apiKey}`;
    const resolveRes = await fetchWithTimeout(resolveUrl);
    if (!resolveRes || !resolveRes.ok) return null;
    try {
      const data = (await resolveRes.json()) as { items?: { id: string }[] };
      channelId = data.items?.[0]?.id ?? "";
      if (!channelId) return null;
    } catch {
      return null;
    }
  }

  const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${encodeURIComponent(channelId)}&type=video&eventType=live&key=${apiKey}`;
  const res = await fetchWithTimeout(searchUrl);
  if (!res || !res.ok) return null;
  try {
    const data = (await res.json()) as {
      items?: {
        id?: { videoId?: string };
        snippet?: { title?: string; thumbnails?: { medium?: { url?: string } } };
      }[];
    };
    const item = data.items?.[0];
    if (!item?.id?.videoId) return null;
    return {
      isLive: true,
      platform: "youtube",
      liveUrl: handle.url,
      title: item.snippet?.title,
      thumbnail: item.snippet?.thumbnails?.medium?.url ?? undefined,
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Status assembly
// ---------------------------------------------------------------------------

type BuildOutcome = {
  statuses: Record<string, LiveStatus>;
  outcome: "ok" | "unconfigured" | "token-error" | "upstream-error";
};

async function buildStatuses(env: Env): Promise<BuildOutcome> {
  const statuses: Record<string, LiveStatus> = {};
  for (const member of members) statuses[member.slug] = { isLive: false };

  const kickHandles = new Map<string, StreamingHandle>(); // member slug -> handle
  for (const member of members) {
    const handle = member.streamingPlatforms.find((h) => h.platform === "kick");
    if (handle) kickHandles.set(member.slug, handle);
  }

  let outcome: BuildOutcome["outcome"] = "ok";

  if (kickHandles.size > 0) {
    if (!env.KICK_CLIENT_ID || !env.KICK_CLIENT_SECRET) {
      outcome = "unconfigured";
    } else {
      const usernames = [...kickHandles.values()].map((h) => h.username);
      let token = await getKickAccessToken(env);
      if (!token) {
        outcome = "token-error";
      } else {
        let result = await fetchKickChannels(env, usernames, token);
        if (result.kind === "unauthorized") {
          // Token may have expired/revoked early: refresh once and retry.
          cachedToken = null;
          token = await getKickAccessToken(env);
          result = token
            ? await fetchKickChannels(env, usernames, token)
            : { kind: "error" };
        }
        if (result.kind !== "ok") {
          outcome = "upstream-error";
        } else {
          const missing = usernames.filter(
            (u) => !result.seenSlugs.has(u.toLowerCase()),
          );
          if (missing.length > 0) {
            // Missing slugs stay isLive:false individually; the rest of
            // the response is unaffected. To be confirmed by preview
            // measurement (official docs do not specify this case).
            console.warn(
              `live-status: slugs missing from Kick response: ${missing.join(",")}`,
            );
          }
          for (const [slug, handle] of kickHandles) {
            const live = result.liveByUsername.get(
              handle.username.toLowerCase(),
            );
            if (live) statuses[slug] = { ...live, liveUrl: handle.url };
          }
        }
      }
    }
  }

  // YouTube parity: only members still offline and holding a YouTube handle.
  for (const member of members) {
    if (statuses[member.slug].isLive) continue;
    const ytHandle = member.streamingPlatforms.find(
      (h) => h.platform === "youtube",
    );
    if (!ytHandle) continue;
    const ytStatus = await checkYouTube(ytHandle, env.YOUTUBE_API_KEY);
    if (ytStatus?.isLive) statuses[member.slug] = ytStatus;
  }

  return { statuses, outcome };
}

// ---------------------------------------------------------------------------
// Handler with 60s shared cache + stale fallback
// ---------------------------------------------------------------------------

function jsonResponse(
  body: string,
  cacheControl: string,
  xCache: string,
  outcome: string,
): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": cacheControl,
      "X-Cache": xCache,
      "X-Live-Status": outcome,
    },
  });
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const cache = caches.default;
  const freshKey = new Request(
    new URL("/api/live-status", context.request.url).toString(),
  );
  const staleKey = new Request(
    new URL("/api/live-status?stale=1", context.request.url).toString(),
  );

  const cached = await cache.match(freshKey);
  if (cached) {
    const hit = new Response(cached.body, cached);
    hit.headers.set("X-Cache", "HIT");
    return hit;
  }

  // fetchedAt marks the actual upstream fetch moment; stored bodies keep
  // it, so cache hits report the generation time (60s-step display parity).
  const fetchedAt = Date.now();
  const { statuses, outcome } = await buildStatuses(context.env);

  if (outcome !== "ok" && outcome !== "unconfigured") {
    // Degraded operation: serve the previous successful response (its
    // fetchedAt honestly shows the last successful fetch time).
    const stale = await cache.match(staleKey);
    if (stale) {
      const body = await stale.text();
      return jsonResponse(body, "public, max-age=0", "STALE", outcome);
    }
  }

  const body = JSON.stringify({ statuses, fetchedAt });
  const ttl =
    outcome === "ok" || outcome === "unconfigured"
      ? CACHE_TTL_SECONDS
      : NEGATIVE_CACHE_SECONDS;
  const response = jsonResponse(
    body,
    `public, max-age=${ttl}`,
    "MISS",
    outcome,
  );

  context.waitUntil(cache.put(freshKey, response.clone()));
  if (outcome === "ok") {
    const staleCopy = jsonResponse(
      body,
      `public, max-age=${STALE_TTL_SECONDS}`,
      "MISS",
      outcome,
    );
    context.waitUntil(cache.put(staleKey, staleCopy));
  }
  return response;
};
