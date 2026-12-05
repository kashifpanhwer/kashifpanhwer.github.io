# TikTok Downloader — API Test Results

**Test video:** https://www.tiktok.com/@kashifcyberx/video/7708468559290174741 (apple.com phishing, @kashifcyberx, 66s)
**Test date:** 2026-12-05, ~11:22–11:28 UTC (16:22–16:28 PKT)
**Test method:** curl from this VM, real requests, no keys used anywhere.

## Results

| # | API | Endpoint tested | Result | Time | Notes |
|---|-----|-----------------|--------|------|-------|
| 1 | tikwm (www) | `GET https://www.tikwm.com/api/?url=<link>` | ✅ WORKS | 0.9–2.2s | code 0, full metadata (title, author, duration 66s, 85,332 plays, 5,136 likes), play (no watermark) + wmplay + music + cover. **Video downloaded and ffprobe-verified: valid MP4, H.264 + AAC, 576×1024, 66.76s, 1.5 MB.** First call hit transient rate limit (`code -1`, "Free Api Limit"), retry worked. Limit ≈ 1 req/sec, 10,000/day. |
| 2 | tikwm (bare) | `GET https://tikwm.com/api/?url=<link>` | ✅ WORKS | 0.9–2.0s | Same backend as #1, code 0 on retry. Same rate limit behaviour. |
| 3 | tikwm (api host) | `GET https://api.tikwm.com/api/?url=<link>` | ❌ FAIL | 0.17–0.77s | Connection failed (HTTP 000). Host is dead. |
| 4 | tikwm hd=1 | `GET https://www.tikwm.com/api/?url=<link>&hd=1` | ⚠️ SAME API | 0.99s | Same tikwm backend; this call hit the transient rate limit (`code -1`). No separate HD field in the response (`hdplay: null`). |
| 5 | tiklydown | `GET https://api.tiklydown.eu.org/api/download?url=<link>` | ❌ FAIL | 0.23–0.46s | Connection failed (HTTP 000) on two tries. Service down/unreachable. |
| 6 | ssstik.io | `POST https://ssstik.io/abc?url=dl` (form id/locale/tt) | ❌ BLOCKED | 15.9s | HTTP 403, Cloudflare "Just a moment..." challenge page. Bot protection blocks server calls. |
| 7 | musicaldown | `POST https://musicaldown.com/download` | ❌ FAIL | 0.58–8.3s | Returns homepage or 302 redirect to /en. The form needs a per-session hidden token (`_LwKtn`) that changes on every page load — not usable as a plain API. |
| 8 | douyin.wtf | `GET https://api.douyin.wtf/api/tiktok/video?url=<link>` | ❌ FAIL | 0.58s | HTTP 404 `NOT_FOUND`. Old endpoint is gone. v5 demo (demo.douyin.wtf) needs sign-in + API key. |
| 9 | vxtiktok | `GET https://api.vxtiktok.com/<link>` | ❌ DEAD | 0.42s | HTTP 200 but body says: "Due to a legal request, this service is no longer available." |
| 10 | freeapi.pro (AllDL) | `GET https://freeapi.pro/api/alldl?url=<link>` | ❌ FAIL (deceptive) | 2.25s | Returns `success:true` with correct title/thumbnail, BUT the `links` array contains **spam redirects to WhatsApp channels** (tinyurl → whatsapp.com/channel/...), not video files. No `videoUrl`/`audioUrl` in the response. Do not trust. |
| 11 | savereelsfast | `GET https://www.savereelsfast.com/api/public/extract?url=<link>` | ✅ WORKS (with caveat) | 4.1s | `success:true`, returns real `video_url` (1280p), `audio_url`, thumbnail, author, duration 66. First attempt 503 `EXTRACTION_FAILED`, retry worked. **Caveat:** the returned TikTok CDN video URL returns **HTTP 403 from this VM** (TikTok CDN blocks datacenter IPs / needs browser cookies). The API itself works; the file download may work from a real browser. 50 req/day/IP, no key. Sends **no CORS headers** — browser fetch will be CORS-blocked. |
| 12 | RapidAPI tiktok-video-no-watermark2 | `GET https://tiktok-video-no-watermark2.p.rapidapi.com/?url=<link>` (no key) | 🔑 NEEDS KEY | 4.34s | HTTP 401 "Invalid API key." No key was invented or used. |
| 13 | igramapi | `POST https://api.igramapi.com/v1/tiktok/downloads` (no key) | 🔑 NEEDS KEY | 20s timeout | Connection timed out from this VM. Docs require `Authorization: Bearer <key>`; paid credits (2 credits/video). |
| 14 | TikLiveAPI | `GET https://api.tikliveapi.com/download-video/?url=<link>` (no key) | 🔑 NEEDS KEY | 0.88s | HTTP 200, body: `{"message":"Please sign up to tikliveapi.com"}`. Needs X-Api-Key, pay-as-you-go credits. |

## Summary

- **Tested:** 14 candidates.
- **Working (verified):** 3 endpoints — tikwm www, tikwm bare, savereelsfast (API works; its CDN file is 403 from this server).
- **Fully verified end-to-end (API → valid MP4 file):** tikwm only. Test file: `test/test_video.mp4` — ffprobe: H.264 + AAC, 576×1024, 66.76s, 1,495,693 bytes.
- **Needs a paid key:** RapidAPI, igramapi, TikLiveAPI (3).
- **Dead / blocked / broken:** api.tikwm.com, tiklydown, ssstik.io (Cloudflare), musicaldown (session token), douyin.wtf (404), vxtiktok (shut down), freeapi.pro (spam links) (7).
- **Honest warning:** TikTok and these third-party services change or block access without notice. An API that works today can stop tomorrow. The tool tries the working ones in order and shows which one actually succeeded; it never claims a dead API works.

## Files in test/

- `tikwm_retry.json` — successful tikwm response (code 0)
- `tikwm_bare2.json` — successful bare-host response
- `savereels2.json` — successful savereelsfast response
- `freeapi.json`, `ssstik.html`, `musical.html`, `musical2/3.html`, `rapidapi.json`, `tiklive.json` — raw evidence of the failures
- `test_video.mp4` — ffprobe-verified MP4 from tikwm
- `test_video_savereels.mp4` / `test_video_savereels2.mp4` — 504-byte 403 error bodies (evidence of the CDN block)
