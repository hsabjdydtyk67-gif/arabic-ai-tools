# ANIME X | عالم الأنمي — v3.0.0

Premium Arabic-first anime & manga platform PWA. **Guests can use
everything immediately with zero setup.** Real metadata, official trailer
embeds, and free public-domain classics playable in-app are pre-configured;
only Google/cloud sync and licensed episode streaming need owner
credentials (simple steps in `SUPABASE-SETUP.md`).

**Live:** https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/animex/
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
