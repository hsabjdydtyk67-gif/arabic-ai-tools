# ANIME X — Testing report (v2.0.0 streaming platform, 2026-12-30)

## Environment honesty
The build sandbox's egress IP is **blocked by AniList's Cloudflare (HTTP 403)**
(re-verified by curl during this upgrade) and Jikan times out from here, so
live API responses cannot be recorded from the sandbox. The app fetches
AniList client-side from the user's device (public GraphQL, CORS, no key)
with Jikan fallback. QA ran the real app in Chromium with **intercepted,
schema-accurate AniList-shaped fixtures** (well-known titles; fixture
art/synopses not shipped). The legal test stream URL was verified live by
curl (**206**, range supported); in QA the same player played a locally
generated MP4 served with Range responses. First real-device load is the
definitive AniList check.

## Automated QA — 49/49 checks passed
Chromium mobile emulation (Playwright), screenshots inspected visually at
**320×640, 360×740, 390×844, 412×915, 768×1024 (tablet)** — saved in
`screenshots/` (home, details, episodes, player, settings, drawer, discover,
library, reader):
- Home: featured carousel (slides+dots), Continue Watching (empty state →
  populated after watching), Recently Watched, Trending, Most Popular,
  New Episodes, New Releases, Recently Updated, Upcoming Episodes,
  Popular This Week, Recommended, Seasonal, Top Rated, Recently Added,
  My Anime List, Popular/Updated Manga & Manhwa rows; RTL default
- Journey: Home → Anime → Details → Season tabs (3 seasons from
  PREQUEL/SEQUEL relations, S2 loads its 23 episodes) → Episode cards
  (titles/thumbnails/availability from `streamingEpisodes`) → WATCH NOW →
  provider-needed panel with legal links → labeled TEST player → playing,
  +10s/−10s seek verified, settings menu (speed 1.5x applied, quality/audio
  honestly disabled without provider levels, brightness overlay),
  episode drawer → next episode, progress saved (ep 2 @ ~6s),
  Continue Watching button + home row resume
- Navigation: 7-item bottom nav + hamburger drawer (13 sections + genres),
  manhua catalog, Discover (genre/seasonal/rankings), Library anime/manga/
  favorites tabs with Reading status, Notifications center panels,
  guest-mode entry, search + search-history chips, manga authors on details
- Reader: horizontal mode (6 pages), direction RTL/LTR toggle, brightness,
  bookmark, auto progress (IntersectionObserver)
- Settings center: Account/Video/Reading/Appearance/Notifications/Storage
  categories; quality/subtitle/speed/theme/accent/data-saver/auto-skip
  persisted across reload; text-size scaling applied; storage/cache controls
- Admin: local user management + API/provider config status
- **Zero page errors; no horizontal overflow at any tested width**

## Static / live checks
- `node --check` clean on all JS (`js/*.js` incl. new `providers.js`,
  `cloud.js`, `sw.js`, `config.js`)
- `graphql.anilist.co` → 403 from sandbox IP (documented above)
- `media.w3.org/2010/05/sintel/trailer.mp4` → **206** ✓

## Not tested / limitations
- No real Android device; Chromium emulation only (PiP/orientation-lock are
  capability-gated and untested on hardware)
- AniList/Jikan live responses not verifiable from sandbox (see above)
- No licensed streaming provider connected: in-app episode playback needs
  owner licensing + `PROVIDERS` config (README); player proven with the
  labeled CC-BY test stream only. Skip intro/outro, quality levels and
  audio tracks activate only with provider data.
- Cloud auth/sync (Google/email) needs owner Supabase project + keys +
  Google provider enabled; guest/local accounts and guest→account progress
  migration work now. Background notifications browser-dependent.
- Published icon is `logo.svg` (GitHub publish tool is text-only; no PNGs)

---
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
