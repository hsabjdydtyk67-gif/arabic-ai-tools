/* MUSLIM | مُسْلِم service worker v3.0.0 — offline shell + runtime cache.
   Shell (HTML/CSS/JS/logo) works offline after first visit.
   Quran text, prayer times and audio need internet on first load, then are runtime-cached. */
const SHELL = 'muslim-shell-v3', RUNTIME = 'muslim-runtime-v3';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './features.js', './config.js', './manifest.webmanifest', './logo.svg', './logo.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => ![SHELL, RUNTIME].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Verified content APIs: cache-first with background refresh (stale-while-revalidate)
  if (u.hostname.includes('alquran.cloud') || u.hostname.includes('aladhan.com') || u.hostname.includes('islamic.network')) {
    e.respondWith(caches.open(RUNTIME).then(async c => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then(r => {
        if (r.ok || r.status === 206) c.put(e.request, r.clone());
        return r;
      }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Google Fonts: cache-first
  if (u.hostname.includes('fonts.googleapis.com') || u.hostname.includes('fonts.gstatic.com')) {
    e.respondWith(caches.open(RUNTIME).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }));
    return;
  }
  // App shell: network-first so updates arrive, cache fallback offline
  if (u.origin === self.location.origin) {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(SHELL).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
  }
});
