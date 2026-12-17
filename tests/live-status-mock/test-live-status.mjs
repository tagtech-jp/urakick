// Assertion driver for /api/live-status against wrangler pages dev + mock Kick.
// Usage: node test-live-status.mjs <phase> [fetchedAt]
// Phases: happy | stale | unauth | unconfigured | down
const API = `http://127.0.0.1:${process.env.API_PORT ?? "8790"}/api/live-status`;
const MOCK = "http://127.0.0.1:8791";
const phase = process.argv[2];

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " :: " + extra : ""}`);
  if (!cond) failures++;
}
async function setMode(mode) { await fetch(`${MOCK}/__set?mode=${mode}`); }
async function stats() { return (await fetch(`${MOCK}/__stats`)).json(); }
async function getApi() {
  const t0 = Date.now();
  const res = await fetch(API);
  const text = await res.text();
  return { res, text, json: JSON.parse(text), elapsed: Date.now() - t0, t0 };
}

if (phase === "happy") {
  await fetch(`${MOCK}/__reset`);
  const a = await getApi();
  check("happy status 200", a.res.status === 200);
  check("happy X-Cache MISS", a.res.headers.get("x-cache") === "MISS", a.res.headers.get("x-cache"));
  check("happy X-Live-Status ok", a.res.headers.get("x-live-status") === "ok", a.res.headers.get("x-live-status"));
  const slugs = Object.keys(a.json.statuses);
  check("happy 11 statuses", slugs.length === 11, `count=${slugs.length}`);
  const erupi = a.json.statuses["erupi"];
  check("happy erupi live", erupi?.isLive === true);
  check("happy erupi title", erupi?.title === "モック配信タイトル", erupi?.title);
  check("happy erupi viewers", erupi?.viewers === 123, String(erupi?.viewers));
  check("happy erupi liveUrl", erupi?.liveUrl === "https://kick.com/erupi1022", erupi?.liveUrl);
  check("happy erupi category", erupi?.category === "Just Chatting", erupi?.category);
  check("happy erupi startedAt", erupi?.startedAt === "2026-12-10T17:00:00Z", erupi?.startedAt);
  check("happy erupi thumbnail", erupi?.thumbnail === "https://example.invalid/thumb.jpg", erupi?.thumbnail);
  check("happy missing slug offline", a.json.statuses["pompika-satoshi"]?.isLive === false);
  check("happy no stream key leak", !a.text.includes("MOCK_STREAM_KEY_DO_NOT_LEAK"));
  check("happy no rtmps leak", !a.text.includes("rtmps://"));
  check("happy fetchedAt fresh", Math.abs(a.json.fetchedAt - a.t0) < 15000, `fetchedAt=${a.json.fetchedAt} t0=${a.t0}`);
  const s1 = await stats();
  check("happy tokenHits=1", s1.tokenHits === 1, `tokenHits=${s1.tokenHits}`);
  check("happy channelHits=1", s1.channelHits === 1, `channelHits=${s1.channelHits}`);
  check("happy slugs batched=11", s1.lastSlugs.length === 11, `slugs=${s1.lastSlugs.length}`);
  const b = await getApi();
  check("cache HIT", b.res.headers.get("x-cache") === "HIT", b.res.headers.get("x-cache"));
  check("cache fetchedAt preserved", b.json.fetchedAt === a.json.fetchedAt, `${b.json.fetchedAt} vs ${a.json.fetchedAt}`);
  const s2 = await stats();
  check("cache no extra upstream", s2.channelHits === 1 && s2.tokenHits === 1, `ch=${s2.channelHits} tok=${s2.tokenHits}`);
  console.log(`STATE fetchedAt=${a.json.fetchedAt}`);
} else if (phase === "stale") {
  const expectedFetchedAt = Number(process.argv[3]);
  await setMode("rate-limit");
  const a = await getApi();
  check("stale status 200", a.res.status === 200);
  check("stale X-Cache STALE", a.res.headers.get("x-cache") === "STALE", a.res.headers.get("x-cache"));
  check("stale X-Live-Status upstream-error", a.res.headers.get("x-live-status") === "upstream-error", a.res.headers.get("x-live-status"));
  check("stale fetchedAt is original", a.json.fetchedAt === expectedFetchedAt, `${a.json.fetchedAt} vs ${expectedFetchedAt}`);
  check("stale erupi still live", a.json.statuses["erupi"]?.isLive === true);
  check("stale Retry-After honored (elapsed>=1500ms)", a.elapsed >= 1500, `elapsed=${a.elapsed}`);
  const s = await stats();
  check("stale retried upstream (channelHits>=4)", s.channelHits >= 4, `channelHits=${s.channelHits}`);
  await setMode("happy");
  const b = await getApi();
  check("recover MISS ok", b.res.headers.get("x-cache") === "MISS" && b.res.headers.get("x-live-status") === "ok");
  check("recover fetchedAt advanced", b.json.fetchedAt > expectedFetchedAt);
  const s2 = await stats();
  check("recover token still cached (tokenHits=1)", s2.tokenHits === 1, `tokenHits=${s2.tokenHits}`);
} else if (phase === "unauth") {
  await fetch(`${MOCK}/__reset`);
  await setMode("unauth-once");
  const a = await getApi();
  check("unauth status 200", a.res.status === 200);
  check("unauth recovered ok", a.res.headers.get("x-live-status") === "ok", a.res.headers.get("x-live-status"));
  check("unauth erupi live", a.json.statuses["erupi"]?.isLive === true);
  const s = await stats();
  check("unauth token refreshed (tokenHits=2)", s.tokenHits === 2, `tokenHits=${s.tokenHits}`);
  check("unauth channels retried (channelHits=2)", s.channelHits === 2, `channelHits=${s.channelHits}`);
} else if (phase === "unconfigured") {
  const a = await getApi();
  check("unconfigured status 200", a.res.status === 200);
  check("unconfigured header", a.res.headers.get("x-live-status") === "unconfigured", a.res.headers.get("x-live-status"));
  check("unconfigured all offline", Object.values(a.json.statuses).every((s) => s.isLive === false));
  check("unconfigured 11 statuses", Object.keys(a.json.statuses).length === 11);
} else if (phase === "down") {
  await fetch(`${MOCK}/__reset`);
  await setMode("down");
  const a = await getApi();
  check("down status 200", a.res.status === 200);
  check("down upstream-error", a.res.headers.get("x-live-status") === "upstream-error", a.res.headers.get("x-live-status"));
  check("down all offline", Object.values(a.json.statuses).every((s) => s.isLive === false));
  const s1 = await stats();
  const b = await getApi();
  check("down negative-cache HIT", b.res.headers.get("x-cache") === "HIT", b.res.headers.get("x-cache"));
  const s2 = await stats();
  check("down no extra upstream on HIT", s2.channelHits === s1.channelHits, `ch ${s1.channelHits}->${s2.channelHits}`);
} else {
  console.error(`unknown phase: ${phase}`);
  process.exit(2);
}

console.log(failures === 0 ? `PHASE ${phase}: ALL PASS` : `PHASE ${phase}: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
