window.Player=(()=>{
let cur=null,queue=[],qi=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function close(){const r=document.getElementById('player-root');const v=r.querySelector('video');
 if(v&&cur){saveProgress(v)}r.innerHTML='';cur=null;document.removeEventListener('keydown',keys)}
function saveProgress(v){if(!cur||!v.duration)return;Store.s.lib.progress[cur.id]={t:v.currentTime,d:v.duration,at:Date.now(),title:cur.title,poster:cur.poster};Store.save()}
function keys(e){const v=document.querySelector('#player-root video');if(!v)return;
 if(e.key===' '){e.preventDefault();v.paused?v.play():v.pause()}
 if(e.key==='ArrowRight')v.currentTime+=10;if(e.key==='ArrowLeft')v.currentTime-=10;
 if(e.key==='f')toggleFs();if(e.key==='Escape')close()}
function toggleFs(){const w=document.querySelector('.player-wrap');if(!w)return;
 if(document.fullscreenElement)document.exitFullscreen();else if(w.requestFullscreen)w.requestFullscreen().catch(()=>{})}
async function open(item,list){
 cur=item;queue=list&&list.length?list:[item];qi=Math.max(0,queue.findIndex(x=>x.id===item.id));
 const root=document.getElementById('player-root');
 let src=null;try{src=await VideoProvider.resolve(item)}catch(e){}
 if(!src){root.innerHTML='';window.App&&App.toast(Store.t('metadata'));return false}
 const prog=Store.s.lib.progress[item.id];
 root.innerHTML=`<div class="player-wrap" role="dialog" aria-label="CINEX PLAYER">
  <video id="cv" playsinline crossorigin="anonymous" poster="${esc(item.backdrop||item.poster)}"></video>
  <div class="p-controls">
   <div class="p-row"><strong>${esc(item.title)}</strong><span class="badge play">${esc(src.provider||'CINEX')}</span>
   <span style="margin-inline-start:auto"></span>
   <button class="btn btn-dark btn-sm" id="p-prev">⏮</button>
   <button class="btn btn-primary btn-sm" id="p-play">▶</button>
   <button class="btn btn-dark btn-sm" id="p-next">⏭</button>
   <input class="seek" id="p-seek" type="range" min="0" max="100" value="0" aria-label="seek">
   <span id="p-time">0:00</span>
   <input id="p-vol" type="range" min="0" max="1" step="0.05" value="1" style="width:70px" aria-label="volume">
   <input id="p-bright" type="range" min="0.4" max="1.4" step="0.05" value="1" style="width:70px" aria-label="brightness">
   <select id="p-speed" class="input" style="width:auto;min-height:40px;padding:6px"><option>0.5</option><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select>
   <select id="p-quality" class="input" style="width:auto;min-height:40px;padding:6px"><option value="auto">Auto</option>${(src.qualities||[]).map(q=>`<option value="${esc(q.src||q.label)}">${esc(q.label)}</option>`).join('')}</select>
   <button class="btn btn-dark btn-sm" id="p-pip">PiP</button>
   <button class="btn btn-dark btn-sm" id="p-fs">⛶</button>
   <button class="btn btn-dark btn-sm" id="p-close">✕</button></div>
   <div class="p-row muted" style="font-size:13px"><span>${Store.s.lang==='ar'?'الترجمة والصوت: حسب مسارات المصدر المتوفرة':'Subtitles/audio: per available source tracks'}</span><span id="p-err"></span></div>
  </div></div>`;
 const v=document.getElementById('cv');
 const fmt=s=>{s=Math.max(0,s|0);return (s/60|0)+':'+String(s%60).padStart(2,'0')};
 function setSrc(s){
   if(/\.m3u8($|\?)/.test(s)&&!v.canPlayType('application/vnd.apple.mpegurl')){
     const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
     sc.onload=()=>{const h=new Hls();h.loadSource(s);h.attachMedia(v)};document.head.appendChild(sc);
   }else v.src=s;
 }
 setSrc(src.src);
 v.addEventListener('loadedmetadata',()=>{if(prog&&prog.t>5&&prog.t<v.duration-10)v.currentTime=prog.t;v.play().catch(()=>{})});
 v.addEventListener('timeupdate',()=>{const sk=document.getElementById('p-seek');if(sk&&v.duration)sk.value=v.currentTime/v.duration*100;
   const tm=document.getElementById('p-time');if(tm)tm.textContent=fmt(v.currentTime)+' / '+fmt(v.duration);
   if((v.currentTime|0)%5===0)saveProgress(v)});
 v.addEventListener('ended',()=>{saveProgress(v);if(Store.s.settings.autoplay&&qi<queue.length-1)open(queue[qi+1],queue)});
 v.addEventListener('error',()=>{const e=document.getElementById('p-err');if(e)e.innerHTML=' <button class="btn btn-dark btn-sm" onclick="location.reload()">'+Store.t('retry')+'</button>'});
 const $=id=>document.getElementById(id);
 $('p-play').onclick=()=>{v.paused?v.play():v.pause();$('p-play').textContent=v.paused?'▶':'⏸'};
 v.addEventListener('play',()=>{const b=$('p-play');if(b)b.textContent='⏸'});v.addEventListener('pause',()=>{const b=$('p-play');if(b)b.textContent='▶'});
 $('p-seek').oninput=e=>{if(v.duration)v.currentTime=e.target.value/100*v.duration};
 $('p-vol').oninput=e=>v.volume=+e.target.value;
 $('p-bright').oninput=e=>v.style.filter='brightness('+e.target.value+')';
 $('p-speed').onchange=e=>v.playbackRate=+e.target.value;
 $('p-quality').onchange=e=>{if(e.target.value!=='auto'){const t=v.currentTime;setSrc(e.target.value);v.currentTime=t;v.play().catch(()=>{})}};
 $('p-fs').onclick=toggleFs;$('p-close').onclick=close;
 $('p-pip').onclick=()=>{if(document.pictureInPictureEnabled&&v.requestPictureInPicture)v.requestPictureInPicture().catch(()=>{})};
 $('p-next').onclick=()=>{if(qi<queue.length-1)open(queue[qi+1],queue)};
 $('p-prev').onclick=()=>{if(qi>0)open(queue[qi-1],queue)};
 if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:item.title,artist:'CINEX'})}
 document.addEventListener('keydown',keys);
 return true;
}
function trailer(item){
 const root=document.getElementById('player-root');
 root.innerHTML=`<div class="player-wrap"><div style="flex:1;display:grid;place-items:center;background:#000">
 <iframe width="100%" height="100%" style="border:0;aspect-ratio:16/9;max-height:100%" src="https://www.youtube-nocookie.com/embed/${esc(item.trailerYt)}?autoplay=1" allow="autoplay;fullscreen" allowfullscreen title="trailer"></iframe></div>
 <div class="p-controls"><div class="p-row"><strong>${esc(item.title)}</strong><span class="badge">${Store.t('trailer')}</span>
 <span style="margin-inline-start:auto"></span><button class="btn btn-dark btn-sm" onclick="Player.close()">✕</button></div></div></div>`;
}
return{open,close,trailer};
})();
