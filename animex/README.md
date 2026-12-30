# ANIME X | عالم الأنمي — v4.1.0

Premium Arabic-first anime & manga platform PWA. **Guests can use
everything immediately with zero setup.** Real metadata, official trailer
embeds, and free public-domain classics playable in-app are pre-configured;
only Google/cloud sync and licensed episode streaming need owner
credentials (simple steps in `SUPABASE-SETUP.md`).

**Live:** https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/animex/

## v4.1.0 — in-app watching + platform ideas

- **▶ Watch Now hub** (`#/watch`, bottom nav): everything genuinely playable
  inside the app — classics by category, curated collections, continue
  watching, titles with official YouTube episode/trailer embeds.
- **Classics library expanded 6 → 41 verified titles** (early anime,
  Superman, Popeye, Betty Boop, Fleischer, Felix/silent, Casper, Woody,
  feature films): each verified against archive.org (public-domain/CC0
  licenseurl, MP4 HTTP 206, thumbnail 200). Search, category tabs, sort,
  playlist next/prev, resume, continue-watching. Dynamic archive.org
  discovery re-verifies license + MP4 + pre-1964 year per item before
  listing (modern mislabeled uploads are excluded).
- **Official YouTube episode embeds**: when AniList/Kitsu metadata lists a
  YouTube streaming-episode/external link, Watch flow is licensed provider
  → official YouTube episode embed (youtube-nocookie, in-app, with
  embed-blocked fallback link) → official trailer → legal external links.
  Availability badges distinguish playable / official embed / trailer /
  metadata only.
- **Playable-only filter** in search; discovery panel linking the hub.
- Ideas adopted (original implementation, UX concepts only): simulcast
  countdowns + badges (Crunchyroll/LiveChart concept), editor's picks &
  curated collections (Crunchyroll), user ratings/reviews + comments
  local (MyAnimeList/AniList/Anime Slayer), achievements/badges/streaks/
  level (AniList stats), match % (AnimeLab concept), random picker wheel,
  studios explore, legal offline classics downloads (Anime Witcher/Slayer
  offline concept, legal content only), Arabic-first premium dark UI
  (Witcher/Slayer audience expectation) with original ANIME X identity.
  No branding/assets/code copied; no pirate sources.
- Honest limit unchanged: modern licensed episodes/Arabic tracks in-app
  require an owner licensing agreement with an official provider.

## v4.0.0 — premium streaming platform upgrade
Original ANIME X design (not copied from any reference app). Backup of v3
source: `workspace/backups/animex-v3.0.0/`.
- Home: hero Watch Now/Details, Smart Continue Watching (one card/anime,
  exact episode+progress), Trending, **Top 10 ranked layout**, Most
  Popular, Recently Added, New Episodes, Currently Airing, Upcoming,
  Recommended, Because You Watched, Anime Movies, Manga/Manhwa.
  Below-fold rows **lazy-load** (IntersectionObserver); images lazy.
- **Arabic Dubbed/Subtitled:** shown as an honest availability panel —
  rows appear only when a licensed provider declares real Arabic audio/
  subtitle tracks (`audioLanguages`/`subtitleLanguages` in PROVIDERS).
  Metadata APIs do not prove Arabic tracks, so none are claimed.
- **Availability status per title** (cards + details): Full episode
  playable / Trailer only / Metadata only / Not available.
- Nav: 5-item bottom bar (Home/Discover/Anime/Library/Profile) +
  expandable drawer (Discover, Movies, Manga, Manhwa, Calendar, Library,
  History, Downloads-authorized-only, Notifications, Settings, Profile,
  Assistant, Diagnostics…).
- Details: age classification, duration, honest audio/subtitle/quality
  availability, WATCH NOW / ADD TO MY LIST / MARK AS WATCHED / VIEW
  EPISODES, episode cards with duration + watched/partial indicators,
  season switching remembered per anime.
- Player: Media Session, brightness/volume vertical gestures, horizontal
  swipe episode navigation with accidental-swipe protection (≥90px,
  mostly-horizontal, <700ms, edge-start rejected), autoplay countdown +
  cancel, season switching in episode drawer, watched/partial markers,
  subtitle **timing offset**, audio-language memory, error recovery with
  retry, HLS adaptive via hls.js CDN for authorized m3u8 sources,
  quality only from source-provided levels.
- **Profiles:** multiple local profiles with avatar, separate
  history/preferences/library, optional hashed PIN.
- Discovery: instant search suggestions, trending searches, studio/season
  filters (language/sub/dub filters honestly provider-dependent),
  Surprise Me, mood rows, short/long anime, recently released, most
  anticipated, **Discovery Assistant** quiz, Find Similar via
  recommendations.
- Personal calendar (followed titles), content-availability alerts,
  library sort/search/filter, **Network Diagnostics** page (per-source
  health + latency, plain language), privacy controls (history toggle,
  clear history/search), **export/import library backup (JSON)**.
**Repo:** https://github.com/hsabjdydtyk67-gif/arabic-ai-tools (folder `animex/`)

## What works automatically (no setup, no keys)
- **Metadata chain:** AniList GraphQL (primary) → **Kitsu** (verified live
  fallback) → Jikan. AniList's Cloudflare blocks some datacenter IPs
  (HTTP 403 from the build sandbox); the circuit breaker then serves real
  Kitsu data automatically. Caching (30 min), retry with backoff, clear
  error states, no fabricated content on failure.
- **Free Legal Classics:** 6 public-domain animations from Internet
  Archive (incl. 1917 early anime *Namakura Gatana*, Fleischer Superman,
  Popeye 1933, Betty Boop 1931), each verified: public-domain license in
  metadata, MP4 answers HTTP 206, thumbnail 200. Playable in the premium
  player with playlist next/prev and resume. Labeled as classics, never
  as modern anime episodes.
- **Official trailers:** YouTube-nocookie embeds from AniList/Kitsu
  trailer IDs on detail pages, labeled "Official Trailer".
- **Clear availability labels:** ▶ Playable in-app (classics / configured
  provider) vs ⚖️ External provider links only vs trailer.
- Guest mode, local email accounts (guest progress migrates on signup),
  library (Watching/Completed/Planned/Paused/Dropped/Favorites; manga
  Reading/…), collections/custom watchlists, continue watching/reading,
  recently viewed, history, favorite characters, statistics,
  recommendations, calendar, notifications (episodes/seasons/chapters
  from real data), advanced filters, search history, spoiler protection,
  parental controls (age-rating filter), data-saving mode (smaller
  covers), feedback & reporting (stored locally, mailto export),
  watch-together rooms (local demo until Supabase is configured),
  settings center, hamburger drawer (16 sections), AR RTL / EN / FR,
  offline PWA shell + cached data.
- **Admin owner setup checklist** (first local account): integration
  status — working automatically vs waiting for owner credential — with
  a live data-source probe.

## What needs owner configuration (honest, not faked)
1. **Google sign-in + cloud sync + real watch-together:** free Supabase
   project. Numbered, non-technical steps in **`SUPABASE-SETUP.md`**;
   then paste `SUPABASE_URL` + anon key into `config.js`. Sync code
   (lists/favorites/progress/collections, RLS schema in
   `supabase/schema.sql`) is implemented and activates on configuration.
   Until then the Google button shows a configuration-required message.
2. **Real anime episodes in-app:** requires a licensed provider
   agreement/API key. Architecture in `js/providers.js`, entries in
   `config.js` `PROVIDERS`. No pirate sources, no fake URLs; a provider
   counts as integrated only after real playback is tested.
3. **Real manga chapters in-app:** same licensing requirement; catalog,
   covers, authors and legal reading links are real, reader pages are
   clearly labeled original demo pages.

## Run locally / install
```bash
cd workspace/apps/animex && python3 -m http.server 8157
# open http://127.0.0.1:8157
```
Android: open the live URL in Chrome → ⋮ → **Install app**.

## Architecture (modular)
`index.html`, `css/styles.css`, `js/api.js` (AniList→Kitsu→Jikan chain),
`js/classics.js` (verified public-domain catalog), `js/store.js`,
`js/ui.js`, `js/providers.js`, `js/cloud.js` (Supabase auth/sync/
watch-together), `js/player.js`, `js/reader.js`, `js/i18n.js`,
`js/app.js`, `config.js` (pre-filled free integrations + owner slots),
`supabase/schema.sql`, `SUPABASE-SETUP.md`, `manifest.webmanifest`,
`sw.js` (v3 cache), `logo.svg`.

GitHub Pages is static hosting only — not a streaming server or backend.
Attribution: metadata/images AniList & Kitsu; classics Internet Archive;
trailers YouTube embeds.

## v4.2.0 — All features free (كل المميزات مجانية)
No paywall, no ads, no forced account. New `#/premium` page lists every
premium-style feature with a working entry point: ad-free use, offline
downloads of legal public-domain classics (Cache Storage download manager
with progress, storage usage, offline playback), background/lock-screen
playback (Media Session), PiP, multiple archive.org servers/qualities for
classics, subtitle customization, skip intro/outro, auto-next, exact
resume, library export/import, profiles/PIN, themes/accents,
notifications, parental controls, data saver, statistics/achievements,
collections/favorites, calendar, advanced search filters.
Licensed modern episodes still require an owner provider agreement.
