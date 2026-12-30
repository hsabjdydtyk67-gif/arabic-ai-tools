# MUSLIM — Testing report

## v2.0.0 production polish (2026-12-30)

### Screenshot + functional QA (real Chromium via Playwright)
Tested at Android sizes **360×740, 320×640, 412×915** (mobile emulation, touch, ar-DZ locale),
screenshots inspected visually before and after the polish. External APIs were served to the
test browser as genuine recorded responses (fetched live via curl) because the sandbox
browser's external network is proxied; the same endpoints were verified live separately below.

**35/35 functional checks passed**, including: first-run onboarding flow; live prayer
countdown + 6-cell prayer grid; 5-tab bottom nav + More sheet; no horizontal overflow at
all three sizes; daily checklist progress; full quiz flow with saved score; 114 surahs,
surah search, reader with real ayahs, in-place bookmark; adhkar counter; prayer list +
Hijri calendar; audio source/download URL set; global search; learn paths + library;
local register/login + first-account admin; dark theme; EN/FR LTR and back to Arabic RTL;
offline badge; zero page errors.

### Bugs found by screenshot QA and fixed in v2.0.0
- 9-item bottom navigation clipped off-screen on phones → 5 tabs + "المزيد" sheet.
- Empty prayer hero on first run → default city (Algiers) auto-loads, place label +
  "تغيير المدينة" button, stale cached times now refresh daily.
- Toast intercepted taps on the bottom nav → `pointer-events:none`.
- Hijri date wrapped awkwardly; top bar crowded at 320px; brand overlapped language select.
- Bookmark/favorite re-fetched the whole surah and lost scroll position → updates in place.
- `config.js` 404 in console → shipped empty config with instructions.
- Touch targets below 44px (mini buttons, chips, icon buttons, checkboxes) → raised.
- Reader search controls stayed visible above the open surah → hidden while reading.

### Live endpoint verification (curl, 2026-12-30)
- `api.alquran.cloud/v1/surah/1` → 200; `.../v1/ayah/94:5` → 200.
- `api.aladhan.com/v1/timingsByCity?city=Algiers&country=Algeria&method=3` → 200
  (Fajr 06:27 … Isha 19:08, Hijri 21-07-1448).
- `cdn.islamic.network/quran/audio-surah/128/ar.alafasy/1.mp3` range GET → 206.
- Google Fonts CSS → 200.

### Offline behaviour
Service worker v2: network-first app shell (updates arrive, cache fallback offline),
stale-while-revalidate runtime cache for Quran/prayer/audio/fonts. Internet-required
content is badged 🌐 in the UI. Offline badge verified in QA.

## v1 checks (2026-12-30, earlier same day)
- `node --check app.js` OK; local server curl: all assets HTTP 200.
- Audio CDN probed per reciter edition; editions returning 403 (Sudais, Shuraim on this
  CDN) omitted rather than shipped broken; 7 verified reciters shipped.
- Node logic tests: 114 surahs; Qibla London 119.0° (known-correct), Algiers 105.4°;
  next-prayer and quiz scoring correct.

## Honest limitations (not claimed as working)
- **No APK**: no Android SDK/Gradle in the build environment. Installable PWA instead.
- **Cloud accounts/sync** need the owner's Supabase project (URL + anon key in
  `config.js`, schema in `supabase/schema.sql`). Until then accounts are local-only and
  labeled as such; email verification/reset and cross-device sync do not work yet.
- **Published icon** is `logo.svg` (publishing tool is text-only); PNG icons exist in
  source `icons/` for direct hosting.
- Background audio/push notifications are browser-dependent; reminders run while open.
- No real-device Android test — QA used Chromium mobile emulation at three sizes.
- Tafsir/word meanings and a bundled offline mushaf are not included; translations load
  via API. EN/FR translate navigation/headings; religious content stays Arabic.
- Admin content management is local-only until Supabase is connected.

## v3.0.0 QA (2026-12-30)
Chromium mobile emulation 360×740 + 412×915, recorded API fixtures:
46/46 passed — free banner, today page, tracker 5/5 + streak + qada +/done,
zakat (100,000 cash, gold 1,000/g → nisab 85,000 → due 2,500), sleep routine 3/9,
league points, Daily Mix 8 items, speed control, party room code + scene,
2048/memory/flags playable, profile banner/style saved + crown,
Quran/adhkar intact, no horizontal overflow, zero page errors.
Screenshots: screenshots/today-360.png, audio-mix-360.png, games-412.png.
