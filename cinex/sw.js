const CACHE='cinex-shell-v1';
const ASSETS=['./','./index.html','./css/styles.css','./js/i18n.js','./js/store.js','./js/api.js','./js/video-provider.js','./js/player.js','./js/app.js','./config.js','./manifest.webmanifest','./logo.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))}
 else if(/api\.tvmaze\.com|kitsu\.io|archive\.org/.test(u.hostname)){
  e.respondWith(caches.open(CACHE+'-data').then(async c=>{const hit=await c.match(e.request);
   const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
   return hit||net}))}
});
