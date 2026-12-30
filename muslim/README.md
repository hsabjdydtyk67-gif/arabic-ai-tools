# MUSLIM | مُسْلِم — v2.0.0

**Live:** https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/muslim/

**Everything a Muslim needs, in one beautiful place.**

A mobile-first, installable Progressive Web App (PWA): Quran (114 surahs, verified text via AlQuran Cloud API), recitation audio, prayer times & Qibla (Aladhan API), adhkar & duas with sources and counters, Islamic library, learning paths, quizzes, universal search, daily checklist, local accounts, custom content admin, notifications, offline shell — Arabic RTL by default, with English/French UI labels, light/dark themes.

## Run it

```bash
cd workspace/apps/muslim
python3 -m http.server 8141
# open http://127.0.0.1:8141
```

Any static host works (GitHub Pages, Netlify, Cloudflare Pages). For install on Android: open the hosted URL in Chrome → menu → **Install app / Add to Home screen**. The service worker requires HTTPS (or localhost).

## Project structure

```
index.html            App shell: splash, onboarding, 9 pages, 5-tab bottom nav + More sheet
styles.css            Emerald/gold design system, dark mode, animations
app.js                All logic + local content (adhkar, articles, lessons, quizzes)
manifest.webmanifest  PWA manifest (installable)
sw.js                 Service worker: app shell + runtime cache (Quran/prayer/audio)
logo.svg              Original logo (crescent, open Quran, geometric pattern)
icons/                Generated 192/512/maskable PNG icons
config.js             Cloud config (empty by default; fill to enable Supabase sync)
config.example.js     Template for config.js
supabase/schema.sql   Database schema + Row Level Security + signup trigger
TESTING.md            Test results and honest limitations
```

## Data sources (verified, never AI-generated scripture)

- Quran text & translations: `https://api.alquran.cloud/v1/surah/{n}` (+ `en.asad`, `fr.hamidullah`)
- Recitation audio: `https://cdn.islamic.network/quran/audio-surah/128/{edition}/{n}.mp3` for editions that serve full-surah files, and per-ayah `.../quran/audio/128/{edition}/{ayah}.mp3` for the rest. Editions were probed on 2026-12-30; ones returning 403 (e.g. Sudais, Shuraim on this CDN) are omitted rather than shipped broken.
- Prayer times & Hijri date: `https://api.aladhan.com/v1/timingsByCity` / `timings` (15 calculation methods).
- Adhkar, articles, lessons, quizzes: local, concise, original educational text with sources. Not fatwas.

## Enable cloud accounts & sync (owner credentials required)

The app works fully in guest/local mode. To enable real cloud auth + cross-device sync:

1. Create a free project at https://supabase.com
2. SQL Editor → run `supabase/schema.sql`
3. Authentication → enable Email provider (and email confirmation if desired)
4. Edit `config.js` (template: `config.example.js`) and fill:
   - `SUPABASE_URL` — Settings → API → Project URL
   - `SUPABASE_ANON_KEY` — Settings → API → `anon` public key
5. Never put the `service_role` key in frontend code.

Until those two values are supplied, accounts are **local to the device** (SHA-256 hashed passwords in localStorage, session persistence, local reset code, delete account; first local account is local admin). Cloud sync, email verification and email password reset require the Supabase setup above — they are not claimed to work without it.

## Android APK

No Android SDK/Gradle was present in the build environment, so no APK was built or claimed. Options: install the PWA from Chrome (recommended, same codebase), or wrap with Capacitor/TWA (Bubblewrap) once hosted on HTTPS with a domain.

## Known web-platform limits

- Background audio and push notifications depend on the browser/OS; in-app reminders run while the app is open. True push needs a push server + VAPID keys.
- Qibla compass needs a device with orientation sensors and user permission; otherwise the computed bearing from your coordinates is shown.
- Offline: app shell always; Quran/prayer/audio responses are runtime-cached after first load.

## Publishing (GitHub Pages)

The published copy lives in the `muslim/` folder of the `hsabjdydtyk67-gif/arabic-ai-tools`
repository and is served at https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/muslim/ .
Note: the publishing tool used for this repo accepts UTF-8 text files only, so the published
copy uses `logo.svg` as its app icon instead of the PNG icons in `icons/` (the PNGs remain in
this source folder and are used when hosting the folder directly). The service-worker cache
version is bumped on each release so installed users receive updates automatically.

## First-run experience

Splash → 5-screen onboarding (language selectable) → home with live next-prayer countdown.
Prayer times default to Algiers, Algeria and can be changed from the hero card
("تغيير المدينة") or by geolocation. Content that needs internet on first load
(Quran text, recitation audio, prayer-time refresh) is badged 🌐 in the UI; after first
load it is cached for offline use. Adhkar, library, lessons and quizzes work fully offline.

## Language note

Arabic is the primary, fully-polished RTL interface. English/French translate the main
navigation and headings and flip the layout to LTR; religious content (adhkar, articles,
lessons) remains in Arabic, as is standard for such content.

## v3.0.0 — كل المميزات مجانية (أفكار مستوحاة من MuslyWave، تنفيذ أصلي)
بلا Pro وبلا إعلانات: تتبّع الصلوات الخمس مع السلسلة وعدّاد القضاء وسجل 14 يوماً،
حاسبة زكاة تعليمية (نصاب 85غ ذهب، 2.5%)، ورد قبل النوم موجّه، Daily Mix يومي
(8 سور بقرّاء مختلفين، قائمة تشغيل، سرعة وتنزيل مجاناً)، استماع جماعي Party
(رمز غرفة + مشاهد وأصوات محيطة مولّدة WebAudio؛ المزامنة بين الأجهزة تتفعل بعد
ربط Supabase)، دوري أسبوعي محلي ونقاط وشارات، ألعاب (2048، ذاكرة، أعلام، ثعبان)،
وتخصيص ملف مجاني (إطار، لون وخط الاسم، خلفية، تاج 👑).
