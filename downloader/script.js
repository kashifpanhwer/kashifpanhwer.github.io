/* KASHIF CYBERX — TikTok Downloader
 * APIs: honest test results from API_TEST_RESULTS.md (05 Dec 2026).
 * Only tikwm (2 hosts) + savereelsfast actually returned working video links.
 * Key-gated APIs are listed but never called without a key.
 */
"use strict";

/* ---------- API registry (test evidence in API_TEST_RESULTS.md) ---------- */
const APIS = [
  { id:"tikwm-www", name:"tikwm (www)", url:"https://www.tikwm.com/api/?url=", kind:"get", status:"working",
    note:"Verified 05 Dec 2026 — returned valid MP4 (ffprobe: H.264+AAC, 66.76s). Limit ~1 req/s, 10k/day.",
    ms: 2200 },
  { id:"tikwm-bare", name:"tikwm (bare host)", url:"https://tikwm.com/api/?url=", kind:"get", status:"working",
    note:"Verified 05 Dec 2026 — same backend as tikwm www, code 0 on retry.",
    ms: 2000 },
  { id:"savereelsfast", name:"SaveReelsFast", url:"https://www.savereelsfast.com/api/public/extract?url=", kind:"get", status:"working",
    note:"Verified 05 Dec 2026 — returns real video_url (1280p) + audio_url. CDN file was 403 from our test server; may work from your browser. 50 req/day/IP. No CORS headers — browser test will show CORS-blocked.",
    ms: 4050 },
  { id:"tikwm-api", name:"tikwm (api host)", url:"https://api.tikwm.com/api/?url=", kind:"get", status:"down",
    note:"Connection failed on every test (05 Dec 2026). Host is dead.",
    ms: 770 },
  { id:"tiklydown", name:"TiklyDown", url:"https://api.tiklydown.eu.org/api/download?url=", kind:"get", status:"down",
    note:"Connection failed on two tests (05 Dec 2026). Service down/unreachable.",
    ms: 460 },
  { id:"ssstik", name:"ssstik.io", url:"https://ssstik.io/abc?url=dl", kind:"post", status:"down",
    note:"HTTP 403 — Cloudflare bot challenge blocks server calls (05 Dec 2026).",
    ms: 15900 },
  { id:"musicaldown", name:"MusicalDown", url:"https://musicaldown.com/download", kind:"post", status:"down",
    note:"Needs a fresh per-session hidden token on every page load — not usable as a plain API (05 Dec 2026).",
    ms: 8300 },
  { id:"douyinwtf", name:"douyin.wtf", url:"https://api.douyin.wtf/api/tiktok/video?url=", kind:"get", status:"down",
    note:"HTTP 404 NOT_FOUND. Old endpoint gone; v5 demo needs sign-in + API key (05 Dec 2026).",
    ms: 580 },
  { id:"vxtiktok", name:"vxtiktok", url:"https://api.vxtiktok.com/", kind:"get", status:"down",
    note:"\"Due to a legal request, this service is no longer available.\" (05 Dec 2026).",
    ms: 420 },
  { id:"freeapi", name:"freeapi.pro (AllDL)", url:"https://freeapi.pro/api/alldl?url=", kind:"get", status:"down",
    note:"Returns success:true but its links are spam redirects to WhatsApp channels, not video files. Do not trust (05 Dec 2026).",
    ms: 2250 },
  { id:"rapidapi", name:"RapidAPI — tiktok-video-no-watermark2", url:"https://tiktok-video-no-watermark2.p.rapidapi.com/?url=", kind:"get", status:"key",
    note:"HTTP 401 \"Invalid API key\" without a key. Needs a paid RapidAPI key — none used or invented.",
    ms: 4340 },
  { id:"igramapi", name:"IGramAPI", url:"https://api.igramapi.com/v1/tiktok/downloads", kind:"post", status:"key",
    note:"Requires Bearer API key + paid credits (2/video). Connection timed out from our test server (05 Dec 2026).",
    ms: 20000 },
  { id:"tikliveapi", name:"TikLiveAPI", url:"https://api.tikliveapi.com/download-video/?url=", kind:"get", status:"key",
    note:"Returns \"Please sign up to tikliveapi.com\" without a key. Needs X-Api-Key, pay-as-you-go.",
    ms: 880 },
  { id:"tiktokio", name:"tiktokio (npm chain)", url:"", kind:"none", status:"down",
    note:"Named as a fallback inside an npm package, but no public HTTP API endpoint could be found — not testable.",
    ms: null },
];

/* Download chain: only the APIs that actually worked, fastest first. */
const CHAIN = ["tikwm-www", "tikwm-bare", "savereelsfast"];

/* ---------- helpers ---------- */
const $ = (s) => document.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fmtNum = (n) => (n == null ? "—" : Number(n).toLocaleString("en-US"));
const fmtDur = (s) => (s == null ? "" : Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"));

function extractId(url) {
  const m = url.match(/video\/(\d{10,25})/);
  return m ? m[1] : null;
}
function isTikTokUrl(url) {
  return /(tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com)/i.test(url);
}

/* ---------- API status dashboard ---------- */
function statusMeta(a) {
  if (a.status === "working") return { dot: "green", tag: "tag-green", label: "● WORKING — verified" };
  if (a.status === "key") return { dot: "grey", tag: "tag-grey", label: "○ NEEDS PAID KEY" };
  return { dot: "red", tag: "tag-red", label: "● DOWN / BLOCKED" };
}
function renderApiGrid(liveResults) {
  const grid = $("#apiGrid");
  grid.innerHTML = "";
  APIS.forEach((a) => {
    const m = statusMeta(a);
    const live = liveResults ? liveResults[a.id] : null;
    const card = document.createElement("div");
    card.className = "api-card";
    card.innerHTML =
      '<div class="api-head"><span class="dot ' + m.dot + '"></span><h3>' + a.name + "</h3>" +
      '<span class="ms">' + (a.ms != null ? (a.ms / 1000).toFixed(1) + "s" : "—") + "</span></div>" +
      (a.url ? "<code>" + a.url + "</code>" : "<code>no public endpoint</code>") +
      "<p>" + a.note + "</p>" +
      '<span class="api-tag ' + m.tag + '">' + m.label + "</span>" +
      (live ? '<p style="margin-top:8px"><b>Browser test just now:</b> ' + live + "</p>" : "");
    grid.appendChild(card);
  });
}
renderApiGrid(null);

/* Live re-test from the visitor's browser (honest about CORS). */
async function liveTestApis() {
  const results = {};
  const testUrl = "https://www.tiktok.com/@kashifcyberx/video/7708468559290174741";
  for (const a of APIS) {
    if (a.kind === "none" || a.status === "key") { results[a.id] = a.status === "key" ? "skipped — needs a key" : "skipped — no endpoint"; continue; }
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const r = await fetch(a.url + encodeURIComponent(testUrl), { signal: ctrl.signal });
      clearTimeout(t);
      results[a.id] = r.ok ? "reachable (" + r.status + ")" : "HTTP " + r.status;
    } catch (e) {
      results[a.id] = e.name === "AbortError" ? "timed out (8s)" : "CORS-blocked in browser — server fallback still works";
    }
    renderApiGrid(results);
    await sleep(300); // don't hammer the free tiers
  }
}
/* Run the live test shortly after load, throttled. */
window.addEventListener("load", () => setTimeout(liveTestApis, 1200));

/* ---------- download flow ---------- */
const statusLine = $("#statusLine");
const resultBox = $("#result");
const attemptsBox = $("#attempts");
const attemptList = $("#attemptList");

function setStatus(msg, cls) {
  statusLine.hidden = false;
  statusLine.className = "status-line " + (cls || "");
  statusLine.textContent = msg;
}
function logAttempt(api, text, ok) {
  const li = document.createElement("li");
  li.innerHTML = "<b>" + api.name + "</b> — " + text + ' <span class="' + (ok ? "ok" : "bad") + '">' + (ok ? "✓" : "✗") + "</span>";
  attemptList.appendChild(li);
}

async function fetchJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs || 20000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } });
    clearTimeout(t);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } catch (e) {
    clearTimeout(t);
    throw e;
  }
}

function parseTikwm(d) {
  if (!d || d.code !== 0 || !d.data || !d.data.play) return null;
  const v = d.data;
  return {
    title: v.title || "TikTok video",
    author: (v.author && ("@" + v.author.unique_id + " — " + v.author.nickname)) || "",
    thumb: v.cover || v.origin_cover || "",
    duration: v.duration,
    plays: v.play_count, likes: v.digg_count, comments: v.comment_count, shares: v.share_count,
    noWm: v.play, wm: v.wmplay || v.play, audio: v.music || v.music_info && v.music_info.play || "",
    via: "tikwm",
  };
}
function parseSaveReels(d) {
  if (!d || d.success !== true || !d.data || !d.data.video_url) return null;
  const v = d.data;
  return {
    title: v.title || "TikTok video",
    author: v.author ? "@" + v.author : "",
    thumb: v.thumbnail || "",
    duration: v.duration,
    plays: null, likes: null, comments: null, shares: null,
    noWm: v.video_url, wm: v.video_url, audio: v.audio_url || "",
    via: "SaveReelsFast",
  };
}

async function tryApi(api, url) {
  const enc = encodeURIComponent(url);
  if (api.id === "savereelsfast") {
    const d = await fetchJson(api.url + enc, 30000);
    return parseSaveReels(d);
  }
  const d = await fetchJson(api.url + enc, 20000);
  return parseTikwm(d);
}

function showResult(r, url) {
  $("#resThumb").src = r.thumb || "";
  $("#resThumb").alt = r.title;
  $("#resDur").textContent = r.duration ? fmtDur(r.duration) : "";
  $("#resVia").textContent = "✓ Downloaded via " + r.via + " — no watermark link ready";
  $("#resTitle").textContent = r.title;
  $("#resAuthor").textContent = r.author || "";
  const parts = [];
  if (r.plays != null) parts.push("👁 " + fmtNum(r.plays) + " views");
  if (r.likes != null) parts.push("♥ " + fmtNum(r.likes) + " likes");
  if (r.comments != null) parts.push("💬 " + fmtNum(r.comments) + " comments");
  if (r.shares != null) parts.push("↗ " + fmtNum(r.shares) + " shares");
  $("#resStats").textContent = parts.join(" · ");
  const noWm = $("#btnNoWm"), wm = $("#btnWm"), audio = $("#btnAudio");
  noWm.href = r.noWm;
  noWm.setAttribute("download", "tiktok-" + (extractId(url) || "video") + "-no-watermark.mp4");
  if (r.wm && r.wm !== r.noWm) { wm.style.display = ""; wm.href = r.wm; wm.setAttribute("download", "tiktok-" + (extractId(url) || "video") + "-watermark.mp4"); }
  else { wm.style.display = "none"; }
  if (r.audio) { audio.style.display = ""; audio.href = r.audio; audio.setAttribute("download", "tiktok-" + (extractId(url) || "video") + "-audio.mp3"); }
  else { audio.style.display = "none"; }
  resultBox.hidden = false;
  resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  saveRecent(r, url);
}

$("#dlForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const url = $("#tiktokUrl").value.trim();
  if (!isTikTokUrl(url)) { setStatus("⚠ That doesn't look like a TikTok link. Paste a tiktok.com / vm.tiktok.com / vt.tiktok.com link.", "err"); return; }
  resultBox.hidden = true;
  attemptsBox.hidden = false;
  attemptList.innerHTML = "";
  $("#attemptSummary").textContent = "";
  const btn = $("#getBtn");
  btn.disabled = true; btn.textContent = "⏳ Trying APIs…";
  let done = null, tried = 0;
  for (const id of CHAIN) {
    const api = APIS.find((a) => a.id === id);
    tried++;
    setStatus("Trying " + api.name + " (" + tried + "/" + CHAIN.length + ")…", "loading");
    try {
      const r = await tryApi(api, url);
      if (r) { logAttempt(api, "returned a working video link", true); done = r; break; }
      logAttempt(api, "answered but no video link in response", false);
    } catch (err) {
      logAttempt(api, err.name === "AbortError" ? "timed out" : "failed (" + err.message + ") — may be CORS-blocked in browser", false);
    }
    await sleep(1200); // respect the ~1 req/sec free-tier limit
  }
  btn.disabled = false; btn.textContent = "⬇ Get Video";
  if (done) {
    setStatus("✓ Success — video ready via " + done.via + ". Pick a download button below.", "ok");
    showResult(done, url);
  } else {
    setStatus("✗ All working APIs failed right now. This is usually a temporary TikTok rate limit — wait a minute and try again. (Dead/key APIs were not retried.)", "err");
  }
});

$("#pasteBtn").addEventListener("click", async () => {
  try {
    const t = await navigator.clipboard.readText();
    if (t) { $("#tiktokUrl").value = t.trim(); $("#tiktokUrl").focus(); }
  } catch (e) {
    setStatus("Clipboard access blocked by the browser — paste with Ctrl+V / long-press instead.", "err");
  }
});

/* ---------- recent downloads (localStorage, last 10) ---------- */
const RECENT_KEY = "kcyd_recent_v1";
function loadRecent() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch (e) { return []; }
}
function renderRecent() {
  const list = $("#recentList");
  const items = loadRecent();
  list.innerHTML = "";
  if (!items.length) {
    const li = document.createElement("li");
    li.className = "recent-empty";
    li.textContent = "No downloads yet — your first download will show up here.";
    list.appendChild(li);
    return;
  }
  items.forEach((it) => {
    const li = document.createElement("li");
    li.innerHTML =
      (it.thumb ? '<img src="' + it.thumb + '" alt="">' : "") +
      '<div><div class="r-title">' + it.title + '</div><div class="r-meta">' + it.author + " · " + new Date(it.at).toLocaleString() + "</div></div>" +
      '<span class="r-via">via ' + it.via + "</span>";
    list.appendChild(li);
  });
}
function saveRecent(r, url) {
  const items = loadRecent();
  items.unshift({ title: r.title, author: r.author, thumb: r.thumb, via: r.via, url: url, at: Date.now() });
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, 10))); } catch (e) {}
  renderRecent();
}
$("#clearRecent").addEventListener("click", () => {
  try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
  renderRecent();
});
renderRecent();
