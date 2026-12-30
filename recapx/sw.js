/* RECAP X STUDIO service worker v1.0.1 — offline shell only.
   Cross-origin API calls (Kitsu etc.) go directly to the network. */
const CACHE='recapx-shell-v2';
const ASSETS=['./','./index.html','./css/styles.css','./js/store.js','./js/api.js','./js/engine.js','./js/voice.js','./js/editor.js','./js/app.js','./js/studio.js','./js/studio2.js','./config.js','./manifest.webmanifest','./logo.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==location.origin)return; /* APIs: direct network, never intercepted */
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});
