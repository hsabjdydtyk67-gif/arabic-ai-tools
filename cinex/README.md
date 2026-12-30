# CINEX — Entertainment Without Limits

Premium cinematic streaming & entertainment PWA. Arabic RTL default, English/French.
Live: https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/cinex/

## Run locally
`cd workspace/apps/cinex && python3 -m http.server 8199` then open http://localhost:8199
Install on Android: Chrome menu → Install app / Add to Home screen.

## Architecture
- `index.html`, `css/styles.css` — shell + premium design (#08080D / #12121A / #7546FF / #9B78FF)
- `js/i18n.js` central translations · `js/store.js` local state · `js/api.js` data layer
- `js/player.js` CINEX PLAYER · `js/video-provider.js` licensed-provider adapter · `js/app.js` router/pages
- `sw.js` offline shell + data cache · `manifest.webmanifest` PWA · `logo.svg` original logo
- `supabase/schema.sql` full database schema + RLS · `config.js` owner configuration (no secrets)

## Data & legality
- Series/K-drama/docs/kids metadata: TVMaze API (no key, verified live).
- Anime metadata + official trailers: Kitsu API (verified live).
- Playable in-app: verified public-domain classics from Internet Archive (license + MP4 checked).
- Movies metadata beyond classics: TMDB adapter activates with owner API key.
- Licensed episodes require a provider agreement; `js/video-provider.js` accepts signed
  playback sessions from your backend (Cloudflare Stream / Mux / HLS). No pirated sources,
  no fake URLs, availability badges distinguish playable / trailer / metadata-only.

## Works now vs needs linking
Works: home/sections/details/search, classics player with resume, library, community (local),
CINEX AI local recommendations, calendar, notifications, kids mode + PIN, downloads (public-domain),
party (local demo), plans page, admin (local role), guest + local accounts, multi-profiles.
Needs owner linking: Supabase (Google sign-in, cloud sync, real community/party), TMDB key
(more movies), licensed video provider + payment gateway. See SETUP.md.
