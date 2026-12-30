const SHELL='muslim-shell-v1', RUNTIME='muslim-runtime-v1';
const ASSETS=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./logo.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>![SHELL,RUNTIME].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.hostname.includes('alquran.cloud')||u.hostname.includes('aladhan.com')||u.hostname.includes('islamic.network')){
    e.respondWith(caches.open(RUNTIME).then(async c=>{
      const hit=await c.match(e.request);
      const net=fetch(e.request).then(r=>{if(r.ok||r.status===206)c.put(e.request,r.clone());return r}).catch(()=>hit);
      return hit||net;
    }));return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const cp=r.clone();caches.open(SHELL).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match('./index.html'))));
});
