# ANIME X | عالم الأنمي

Premium Arabic-first anime & manga discovery/tracking PWA. Dark cinematic UI,
Arabic RTL (default), English and French. Real metadata from **AniList**
(GraphQL, no key) with Jikan/MyAnimeList fallback.

**Live:** https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/animex/
**Repo:** https://github.com/hsabjdydtyk67-gif/arabic-ai-tools (folder `animex/`)

## Run locally
```bash
cd workspace/apps/animex
python3 -m http.server 8157
# open http://127.0.0.1:8157
```

## Install on Android (PWA)
1. Open the live URL in Chrome on Android.
2. Menu (⋮) → **Install app** / **Add to Home screen**.
3. Launch ANIME X from the home screen; it works offline for the shell and
   previously loaded data.

## Architecture (modular, no giant file)
- `index.html` — shell, SEO/OG meta, splash
- `css/styles.css` — design system (deep black, purple gradients, neon, red accents)
- `js/api.js` — AniList GraphQL client + cache + Jikan fallback
- `js/store.js` — local state: auth, lists, progress, collections, settings, error log
- `js/ui.js` — cards/rails/sheet/toast components
- `js/player.js` — HTML5 player (legal sources only)
- `js/reader.js` — manga reader (original demo pages)
- `js/i18n.js` — AR/EN/FR UI strings
- `js/app.js` — router & pages
- `manifest.webmanifest`, `sw.js`, `logo.svg` — PWA + offline
- `config.js` / `config.example.js` — owner configuration
- `supabase/schema.sql` — cloud schema with Row Level Security

## Legal model (important)
- **No pirated streaming or manga.** Metadata (AniList) does not grant
  streaming/reading rights.
- "Watch" shows the title's **legal provider links** from AniList
  `externalLinks` (e.g. Crunchyroll) when available.
- The in-app player is proven with one clearly labeled licensed test stream
  (Sintel trailer, Blender Foundation, CC-BY, via media.w3.org) — never
  presented as an anime episode. No 4K claims; quality depends on provider.
- The reader uses **original locally generated demo pages**, clearly labeled;
  real reading happens via legal external links.
- Episode downloads require a licensed provider; the Downloads page manages
  demo content and offline-saved metadata only.

## Owner configuration required for cloud features
Accounts, lists, progress and collections currently work **locally on the
device** (labeled in the UI). To enable cloud sync across devices:
1. Create a Supabase project (supabase.com).
2. Run `supabase/schema.sql` in the SQL editor.
3. Enable **Email** auth in Authentication settings.
4. Copy `config.example.js` to `config.js` and set `SUPABASE_URL` and
   `SUPABASE_ANON_KEY` (anon key only — never the service-role key).
5. Redeploy. Until then, cloud sync is **not** claimed to work.

Licensed streaming/manga providers: add entries to `PROVIDERS` in `config.js`
only for services you hold agreements/API keys for, and implement their
playback endpoints in `js/player.js` / `js/reader.js`.

## Hosting note
GitHub Pages hosts the static frontend only — it is not a video streaming
server or backend. Auth/database/notifications backend = Supabase (above);
video delivery = the licensed provider's CDN.

## Data & attribution
Metadata, cover/banner images, ratings, schedules: **AniList**
(https://anilist.co), cached locally 30 min, `isAdult:false` filter applied.
Fallback: Jikan API (MyAnimeList data). Respect both APIs' terms/rate limits.
