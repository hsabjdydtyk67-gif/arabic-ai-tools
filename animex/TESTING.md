# ANIME X — Testing report (v3.0.0, 2026-12-30)

## Data sources — verified live from the sandbox (curl/urllib)
- **AniList GraphQL: HTTP 403** "Your request was blocked." (Cloudflare
  blocks the sandbox egress IP; re-verified with browser UA). Expected to
  work from user devices; app tries it first, circuit-breaker skips it
  for 5 min after a failure.
- **Kitsu JSON:API: HTTP 200 live** — trending, top rated, search
  (`filter[text]=naruto`), manga, trending manga, categories, characters,
  seasonal, upcoming all verified. Now the automatic fallback with full
  mapping (covers, score, genres, age rating, trailer YouTube ID,
  characters). This is the source that served QA below.
- **Jikan: timeout** from sandbox; kept as last fallback.
- **Internet Archive: HTTP 200** advancedsearch + metadata. All 6 shipped
  classics verified individually: public-domain licenseurl in metadata,
  MP4 range request **HTTP 206**, thumbnail **HTTP 200**.
- Sandbox Chromium cannot tunnel through the egress proxy, so browser QA
  served **genuine recorded responses** fetched server-side (real Kitsu /
  archive.org payloads; AniList 403 as the sandbox receives; classics MP4
  = the real downloaded Betty Boop file). No fabricated metadata.

## QA — 47/47 checks passed (Chromium mobile emulation)
Home loads real Kitsu data + classics rail; drawer has exactly the 16
specified sections; all 19 pages render (anime/manga/manhwa/calendar/
library/continue/favorites/downloads/notifications/history/collections/
settings/profile/help/about/classics/watch-together/discover/search);
guest entry with zero setup; Google button shows honest
configuration-required sheet (not fake); local email registration;
search "naruto" returns real results; detail page with trailer embed /
availability badge, characters, favorite-character saving; **classic
plays in-app from archive.org source, playback time advances, next
classic switches source, watch progress saved**; parental-control
setting persists; feedback saved; watch-together room + labeled demo
sync; EN LTR / FR / AR RTL switching; admin owner setup checklist;
no horizontal overflow at 320/360/390/412/768; offline shell renders.
Console errors: only the expected AniList 403s (fallback handles them).
`node --check` clean on all JS. Screenshots in `screenshots/`
(home/drawer/search/details/classics/player/settings/admin at 360×740,
home at 320/390/412/768), inspected visually.

## Not tested / requires owner configuration
- Google OAuth + Supabase sync + Realtime watch-together: code complete
  (`js/cloud.js`, schema with RLS) but **untestable without owner
  credentials** — see `SUPABASE-SETUP.md` numbered steps.
- Licensed provider playback: no provider configured (needs agreement);
  player proven with public-domain classics + labeled CC-BY test stream.
- AniList from a real user device: definitive check is first phone load;
  if blocked there too, Kitsu fallback serves real data automatically.
- No real Android device test (Chromium emulation only).
