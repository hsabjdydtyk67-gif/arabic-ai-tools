# CINEX Testing Report — 2026-12-30

## Live API verification (curl from sandbox)
- TVMaze `api.tvmaze.com/shows`, search, schedule: HTTP 200, real data.
- Kitsu `kitsu.io/api/edge/trending/anime`, popular, search: HTTP 200.
- Internet Archive: metadata license check + MP4 range request HTTP 206
  (His Girl Friday, Detour verified; curated classics previously verified).

## Browser QA (Chromium mobile emulation, Playwright)
Sandbox browser cannot reach external APIs directly, so genuine recorded API
responses (fetched live via curl) were served to the test browser; service
workers blocked in QA to avoid cache interference. 29 checks:
home cards (136) + hero, details, search (Squid Game), movies grid, player opens
and classic actually plays (time advances), library/watchlist, community post,
CINEX AI picks, kids PIN + grid, admin guard, plans/party/calendar/settings/
explore/profile/notifications/downloads pages, EN LTR + AR RTL switching,
no horizontal overflow at 320/360/390/412/768/1280, zero page errors
(after fixing async-render null guards and player handler guards found in QA).
Screenshots inspected at 360/412/768; logo redesigned after visual review.

## Not tested / limitations
- No real Android/iOS device or Smart TV test (Chromium emulation only).
- Google sign-in, cloud sync, real community/party: need owner Supabase project.
- Licensed episodes: need provider agreement; player proven with public-domain classics.
- TMDB movies: need owner API key. Payments: not enabled (no gateway).
- First load on a real phone is the definitive live-API check; error states + retry are built in.
