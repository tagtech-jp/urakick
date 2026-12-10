// Local mock of the Kick official Public API for Pages Functions verification.
// Implements POST /oauth/token and GET /public/v1/channels with switchable
// scenarios. NOT part of the deployed site; used only for local testing.
import { createServer } from "node:http";

const PORT = 8791;
let mode = "happy";
let tokenHits = 0;
let channelHits = 0;
let lastSlugs = [];
let unauthOnceArmed = false;

const LIVE_SLUG = "erupi1022";
const MISSING_SLUG = "pompikasatoshi";

function channelPayload(slug) {
  if (slug === LIVE_SLUG) {
    return {
      slug,
      broadcaster_user_id: 1001,
      stream_title: "モック配信タイトル",
      category: { id: 1, name: "Just Chatting" },
      stream: {
        is_live: true,
        viewer_count: 123,
        start_time: "2026-12-10T17:00:00Z",
        thumbnail: "https://example.invalid/thumb.jpg",
        language: "ja",
        is_mature: false,
        url: "rtmps://mock.invalid/live",
        key: "MOCK_STREAM_KEY_DO_NOT_LEAK",
      },
    };
  }
  return {
    slug,
    broadcaster_user_id: 2000,
    stream_title: "前回のタイトル",
    category: { id: 1, name: "Just Chatting" },
    stream: { is_live: false, viewer_count: 0, thumbnail: "", language: "ja", is_mature: false, url: "rtmps://mock.invalid/live", key: "MOCK_STREAM_KEY_DO_NOT_LEAK" },
  };
}

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const json = (code, obj, headers = {}) => {
    res.writeHead(code, { "Content-Type": "application/json", ...headers });
    res.end(JSON.stringify(obj));
  };

  if (url.pathname === "/__set") {
    mode = url.searchParams.get("mode") ?? "happy";
    if (mode === "unauth-once") unauthOnceArmed = true;
    return json(200, { mode });
  }
  if (url.pathname === "/__reset") {
    tokenHits = 0; channelHits = 0; lastSlugs = []; mode = "happy"; unauthOnceArmed = false;
    return json(200, { ok: true });
  }
  if (url.pathname === "/__stats") {
    return json(200, { tokenHits, channelHits, lastSlugs, mode });
  }
  if (url.pathname === "/oauth/token" && req.method === "POST") {
    tokenHits++;
    return json(200, { access_token: `mock-token-${tokenHits}`, token_type: "Bearer", expires_in: 7200 });
  }
  if (url.pathname === "/public/v1/channels") {
    channelHits++;
    lastSlugs = url.searchParams.getAll("slug");
    const auth = req.headers.authorization ?? "";
    if (!auth.startsWith("Bearer mock-token-")) return json(401, { data: null, message: "Unauthorized" });
    if (mode === "unauth-once" && unauthOnceArmed) {
      unauthOnceArmed = false;
      return json(401, { data: null, message: "Unauthorized" });
    }
    if (mode === "rate-limit") return json(429, { data: null, message: "Too Many Requests" }, { "Retry-After": "1" });
    if (mode === "down") return json(500, { data: null, message: "Internal Server Error" });
    const data = lastSlugs.filter((s) => s !== MISSING_SLUG).map(channelPayload);
    return json(200, { data, message: "OK" });
  }
  return json(404, { message: "not found" });
});

server.listen(PORT, "127.0.0.1", () => console.log(`mock-kick listening on ${PORT}`));
