/* Video Provider Adapter — licensed streaming integration point.
   Configure in config.js: VIDEO_PROVIDER {name,type:'cloudflare-stream|mux|hls',endpoint}
   The endpoint must be YOUR backend that returns a short-lived signed playback
   session: {src, type:'hls|mp4', qualities:[], subtitles:[], audioTracks:[]}.
   Never put provider secret keys in frontend code. */
window.VideoProvider={
 configured(){const p=(window.CINEX_CONFIG||{}).VIDEO_PROVIDER||{};return !!(p.endpoint)},
 async resolve(item){
   if(item&&item.playable)return item.playable; // public-domain, legal in-app
   if(!this.configured())return null;
   const p=window.CINEX_CONFIG.VIDEO_PROVIDER;
   const r=await fetch(p.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({itemId:item.id,source:item.source})});
   if(!r.ok)throw new Error('provider '+r.status);
   const d=await r.json();return d&&d.src?d:null;
 }};
