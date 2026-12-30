# ANIME X — Testing report (v1.0.0, 2026-12-30)

## Environment honesty
The build sandbox's egress IP is **blocked by AniList's Cloudflare (HTTP 403
"Your request was blocked")** and Jikan times out from here, so live API
responses could not be recorded from the sandbox. The app fetches AniList
client-side from the user's device (public GraphQL API, CORS-enabled, no key),
with Jikan fallback. QA below therefore ran the real app in Chromium with
**intercepted, schema-accurate AniList-shaped fixture responses** (well-known
titles; fixture synopses/covers clearly not shipped). Endpoints that could be
verified live from the sandbox were verified by curl (see below). First real
device load is the definitive AniList check; if AniList is unreachable the app
falls back to Jikan, then to a graceful error state with retry.

## Automated QA — 30/30 checks passed
Chromium mobile emulation (Playwright), screenshots inspected visually at
**360×740, 320×640, 412×915**:
- Home: hero, 71 cards across rails, RTL default, 8-item bottom nav
- No horizontal overflow at all three sizes
- Details: title, spoiler blur + reveal, "Watching" status persisted
- Watch: legal-provider panel, player opens, episode grid, subtitle controls
- Search "frieren" returns results; filters present (genre/year/status/score/format)
- Manga grid → details → reader: vertical pages, single-page mode switch
- Calendar: airing items grouped by day
- My List entry with status; Downloads page
- Sign up (first local account = admin), admin dashboard, notifications sheet
- Language switching EN (LTR) / FR / AR (RTL); manhwa + anime browse grids
- **Zero page errors**

## Static checks
- `node --check` clean on all JS (`js/*.js`, `sw.js`, `config.js`)
- Local server serves shell + assets

## Live endpoint probes (curl from sandbox)
- `graphql.anilist.co` → 403 Cloudflare block for sandbox IP (documented above)
- `api.jikan.moe` → timeout from sandbox
- Legal test stream `media.w3.org/2010/05/sintel/trailer.mp4` → **206** ✓
  (Google sample bucket returned 403 and was replaced)
- Google Fonts → 200 ✓

## Not tested / limitations
- No real Android device; Chromium emulation only
- AniList/Jikan live responses not verifiable from sandbox (see above)
- Player playback of test stream aborted in QA network; URL verified 206 by curl
- Cloud auth/sync not active until owner supplies Supabase credentials
- No licensed streaming/manga provider connected (by design — legal links only)
- Background notifications depend on browser; in-app notification center works
- Published icon is `logo.svg` (GitHub publish tool is text-only; no PNGs)
