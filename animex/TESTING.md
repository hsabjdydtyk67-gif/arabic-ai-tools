# ANIME X — Testing report (v4.1.0, 2026-12-30)

## v4.1 QA — 28/28 checks passed (Chromium, Playwright)

Catalog verification (live archive.org, 2026-12-30): 47 candidates checked;
41 shipped after verifying public-domain/CC0 licenseurl + MP4 range 206 +
thumbnail 200 (4 items whose download/thumb consistently failed and 2 with
no MP4 metadata were excluded; Gulliver's Travels swapped to a verified
identifier; Sita Sings the Blues uses the full-feature small.mp4, 206).
Dynamic search fixture test: a mislabeled 2020 "public domain" item was
correctly excluded by the pre-1964 rule.

Browser QA (360x740 + 412x915, AniList 403 fixture → Kitsu fixtures,
archive MP4 served as a real local test file, service workers blocked in
the test context so route interception applies): home + Watch CTA + bottom
nav, editor's picks, Watch hub (41 catalog, categories, honest licensing
note), classics grid = 41, search "popeye" = 8, Superman category = 7,
dynamic archive verification, player opens and playback time advances,
continue-watching saved, detail + 5-star user rating saved, local comment
saved/shown, playable-only search returns classics, discovery wheel result,
achievements + streak in profile, drawer Watch item, no horizontal
overflow at 360/412, zero page errors. Screenshots: home/watch/classics/
player/search/profile/drawer 360x740, watch 412x915.

Limitations: no real-device test; YouTube embeds depend on channel embed
permission (fallback link provided); AniList still 403s the sandbox IP so
metadata QA used schema-accurate Kitsu fixtures (Kitsu verified live in v3).

## v4 QA — 50/50 checks passed (Chromium, Playwright)
Intercepted schema-accurate fixtures (AniList 403 as sandbox receives,
Kitsu-shaped data with CORS, local 6s MP4 for player, SVG covers);
service workers blocked in main context (SW bypasses route interception)
and registration verified in a separate context. Screenshots inspected:
home/details/player/drawer/discover/search/diagnostics/profile/settings
at 360x740, home at 320x640 + 768x1024 (screenshots/).
Verified: hero Watch Now/Details; Top 10 = 10 ranked items; availability
badges; Arabic dub/sub honest note; lazy rows fill on scroll incl. Movies;
drawer >=16 items; Discover mood results; Assistant results; Diagnostics
per-source rows; trending searches; instant suggestions; search results;
details buttons/episodes/availability; provider panel honest; player opens
with TEST badge, video time advances, seek, speed 1.5x applied, quality +
audio honestly disabled without provider levels/tracks, subtitle selection
persists, subtitle offset control present, episode drawer + switch to ep.2,
progress saved, Continue Watching row after close (progress saved on sheet
close), personal calendar tab, profile create+switch (separate data),
settings export/import/privacy controls, library sort/search, Movies browse,
EN/FR LTR + AR RTL, no horizontal overflow at 320/360/390/412/768/1280,
manifest valid, SW registered, zero page errors.
Bugs found+fixed during QA: progress lost on player close; desktop topnav
overflow; autoplay-countdown/pause/spinner null-DOM errors after sheet
close; "episode null" chip for Kitsu nextRelease without episode number.
Not tested: real Android device, real licensed provider playback (none
configured), Google OAuth (no Supabase credentials), AniList from a user
device (403 from sandbox; Kitsu fallback covers), PiP/orientation/
gestures on hardware (capability-gated code paths).

---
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

## v4.2.0 QA (2026-12-30)
Chromium 360x740 + 412x915, 16/16 passed, zero page errors:
premium page >=20 free features, Arabic title, no horizontal overflow
(premium + downloads), >=30 download buttons, offline download stored
(5,137,290 bytes; real classic MP4 served via route interception because
the sandbox browser cannot reach archive.org — CORS verified live via
curl: `Access-Control-Allow-Origin: *`), download listed after reload,
offline player opens with blob: source and playback time advances with
archive.org blocked. Screenshots: premium-360x740, downloads-360x740,
player-offline-360x740.
