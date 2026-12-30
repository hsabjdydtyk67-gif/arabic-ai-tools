/* ANIME X — offline download manager for LEGAL content only
   (public-domain classics from Internet Archive). Files are stored in
   Cache Storage on the user's device; metadata in localStorage.
   No licensed episodes are downloaded — those require a provider. */
(function(){
const CACHE='animex-downloads-v1';
const KEY='animex_downloads_meta';
function meta(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function saveMeta(list){try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}}
function list(){return meta().sort((a,b)=>b.at-a.at)}
function has(id){return meta().some(d=>d.id===id)}
async function download(media,onProgress){
  if(!media||!media.classic)throw new Error('legal-only');
  if(!('caches'in window))throw new Error('no-cache');
  const src=media.classic.src;
  const res=await fetch(src);
  if(!res.ok)throw new Error('http '+res.status);
  const total=Number(res.headers.get('content-length')||0);
  let blob;
  if(res.body&&res.body.getReader){
    const reader=res.body.getReader();const chunks=[];let got=0;
    for(;;){
      const{done,value}=await reader.read();
      if(done)break;
      chunks.push(value);got+=value.length;
      if(onProgress)onProgress(total?Math.min(100,Math.round(got/total*100)):null,got,total);
    }
    blob=new Blob(chunks,{type:'video/mp4'});
  }else{
    blob=await res.blob();
    if(onProgress)onProgress(100,blob.size,blob.size);
  }
  const cache=await caches.open(CACHE);
  await cache.put(src,new Response(blob,{headers:{'Content-Type':'video/mp4'}}));
  const entry={id:media.id,title:(media.title&&(media.title.english||media.title.romaji))||media.id,
    cover:media.cover||'',src,size:blob.size,at:Date.now(),year:media.year||null};
  saveMeta([entry,...meta().filter(d=>d.id!==media.id)]);
  return entry;
}
async function remove(id){
  const entry=meta().find(d=>d.id===id);
  if(entry&&'caches'in window){
    const cache=await caches.open(CACHE);
    await cache.delete(entry.src);
  }
  saveMeta(meta().filter(d=>d.id!==id));
}
async function blobUrl(media){
  if(!media||!media.classic||!has(media.id)||!('caches'in window))return null;
  try{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(media.classic.src);
    if(!hit)return null;
    return URL.createObjectURL(await hit.blob());
  }catch(e){return null}
}
function usageBytes(){return meta().reduce((s,d)=>s+(d.size||0),0)}
window.Downloads={list,has,download,remove,blobUrl,usageBytes,CACHE};
})();
