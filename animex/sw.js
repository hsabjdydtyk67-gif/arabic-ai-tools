/* ANIME X service worker v4.2.0 — offline shell + runtime cache.
   Shell works offline after first visit. AniList data/images are cached
   stale-while-revalidate; fresh data needs internet. */
const SHELL='animex-shell-v4.2',RUNTIME='animex-runtime-v4.2';
const ASSETS=['./','./index.html','./css/styles.css','./js/i18n.js','./js/store.js','./js/api.js','./js/providers.js','./js/downloads.js','./js/classics.js','./js/cloud.js','./js/ui.js','./js/player.js','./js/reader.js','./js/app.js','./config.js','./manifest.webmanifest','./logo.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(
  keys.filter(k=>k!==SHELL&&k!==RUNTIME&&k!=='animex-downloads-v1').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'){
    // AniList GraphQL POSTs are cached in localStorage by js/api.js instead.
    return;
  }
  const isShell=url.origin===location.origin;
  const isRuntime=/anilist\.co|kitsu\.io|myanimelist\.net|googleapis\.com|gstatic\.com|archive\.org|ytimg\.com/.test(url.hostname);
  if(isShell){
    e.respondWith(fetch(e.request).then(r=>{
      const copy=r.clone();caches.open(SHELL).then(c=>c.put(e.request,copy));return r;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
  }else if(isRuntime){
    e.respondWith(caches.open(RUNTIME).then(async cache=>{
      const hit=await cache.match(e.request);
      const net=fetch(e.request).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r;}).catch(()=>hit);
      return hit||net;
    }));
  }
});
