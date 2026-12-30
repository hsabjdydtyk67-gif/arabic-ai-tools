# MUSLIM — Testing report (2026-12-30)

## Environment
- No Android SDK / Gradle / adb found → **no APK built** (PWA install path documented in README).
- Node available; Python 3.12; ffmpeg present (not needed).

## Checks performed
- `node --check app.js` → OK (739 lines). `sw.js`, `config.example.js` are plain scripts.
- Local server (`python3 -m http.server`) + curl: `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `logo.svg`, `icons/icon-192.png`, `icons/icon-512.png`, `config.example.js`, `supabase/schema.sql` → all **HTTP 200** with expected sizes. Home markup contains all 9 pages.
- External APIs probed live:
  - `api.alquran.cloud/v1/surah/1` → 200; `.../surah/1/en.asad` → 200.
  - `api.aladhan.com/v1/timingsByCity?city=Algiers&country=Algeria&method=3` → 200 with timings + Hijri date.
  - Audio CDN (range GET): full-surah MP3 206 for `ar.alafasy`, `ar.abdulbasitmurattal`; per-ayah MP3 206 for `ar.mahermuaiqly-2`, `ar.husary-2`, `ar.minshawi-2`, `ar.shaatree`, `ar.hudhaify-2`. **403** for `ar.husary`, `ar.minshawi`, `ar.mahermuaiqly`, `ar.abdurrahmaansudais`, `ar.saoodshuraym` etc. on this CDN → those editions are omitted / replaced with working `-2` editions; player supports both full-surah and ayah-by-ayah modes.
- Node logic tests (DOM/localStorage stubbed): 114 surahs; Qibla bearing London 119.0° (known-correct), Algiers 105.4°; next-prayer at 13:00 with sample times → Asr; quiz scoring works; 12 adhkar categories, 13 quiz questions, 7 verified reciters.
- RTL: `<html lang="ar" dir="rtl">`, language switch flips `dir` for EN/FR; Quran text rendered from API response only (never generated locally).

## Not verified / honest limitations
- No real-device Android test, no browser screenshot QA in this environment (no headless browser installed); layout is responsive CSS with mobile-first breakpoints and `prefers-reduced-motion` support.
- Cloud auth/sync, email verification and email reset require the owner's Supabase URL + anon key (see README + `supabase/schema.sql`); local accounts work today and are labeled local.
- Background playback/push notifications are browser-dependent on the web; reminders fire while the app is open.
- Tafsir/word-by-word meanings and downloadable full-mushaf offline pack are not bundled; translations (EN/FR) load from the API. Audio download links point to the CDN MP3.
- Admin dashboard is local-only until Supabase is connected (RLS admin policies are in the schema).
