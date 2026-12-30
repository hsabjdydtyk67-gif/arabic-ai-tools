'use strict';
/* MUSLIM v3.0.0 — MuslyWave-inspired ideas, original implementation, ALL FREE (no Pro, no ads).
   Prayer tracker + qada, zakat calculator, before-sleep routine, Daily Mix queue,
   Listen Together party (local demo until Supabase configured), weekly league (local),
   mini-games, free profile customization. */
(function(){
const todayKey=()=>new Date().toISOString().slice(0,10);
const PRAYERS=[['Fajr','الفجر'],['Dhuhr','الظهر'],['Asr','العصر'],['Maghrib','المغرب'],['Isha','العشاء']];

/* Register pages + labels */
Object.assign(I18N.ar,{today:'عبادتي',games:'الألعاب'});
Object.assign(I18N.en,{today:'My Worship',games:'Games'});
Object.assign(I18N.fr,{today:'Mon culte',games:'Jeux'});
PAGES.push(['today','🌙'],['games','🎮']);

/* ---------- Listening minutes / points ---------- */
let lastT=0;
function listenMinutes(){return Math.floor(store.get('listenSec',0)/60)}
function points(){
  const tr=store.get('prayerTracker',{});
  let ticks=0;Object.values(tr).forEach(d=>ticks+=Object.values(d).filter(Boolean).length);
  const gs=store.get('gameScores',{});
  const gamePts=Object.values(gs).reduce((s,v)=>s+(+v||0),0);
  return listenMinutes()+ticks*10+Math.min(gamePts,500);
}
function hookPlayer(){
  const p=$('player');if(!p||p._v3)return;p._v3=1;
  p.addEventListener('timeupdate',()=>{
    if(p.currentTime>lastT&&p.currentTime-lastT<2){
      store.set('listenSec',store.get('listenSec',0)+(p.currentTime-lastT));
    }
    lastT=p.currentTime;
  });
  p.addEventListener('ended',()=>{
    if(mix.active&&mix.idx<mix.queue.length-1){mix.idx++;playMixItem()}
    else if(mix.active){mix.active=false;renderMix();toast('انتهى Daily Mix 🌿')}
  });
}

/* ---------- Prayer tracker + qada + streak ---------- */
function trackerData(){return store.get('prayerTracker',{})}
function streak(){
  const tr=trackerData();let s=0;const d=new Date();
  const full=k=>tr[k]&&PRAYERS.every(([p])=>tr[k][p]);
  if(!full(todayKey()))d.setDate(d.getDate()-1);
  while(full(d.toISOString().slice(0,10))){s++;d.setDate(d.getDate()-1)}
  return s;
}
function renderTracker(){
  const el=$('trackerBox');if(!el)return;
  const tr=trackerData(),t=tr[todayKey()]||{},qada=store.get('qada',{});
  const done=PRAYERS.filter(([p])=>t[p]).length;
  let hist='';
  for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.toISOString().slice(0,10);
    const c=tr[k]?PRAYERS.filter(([p])=>tr[k][p]).length:0;
    hist+=`<div class="hist-cell ${c===5?'full':c>0?'part':''}" title="${k}: ${c}/5"><span>${d.getDate()}</span><small>${c}/5</small></div>`}
  el.innerHTML=`
   <div class="row wrap"><strong class="grow">صلوات اليوم: ${done}/5</strong>
   <span class="badge-gold">🔥 سلسلة ${streak()} يوم</span></div>
   <div class="progress"><div style="width:${done*20}%"></div></div>
   ${PRAYERS.map(([p,ar])=>`<div class="item row">
     <button class="tick ${t[p]?'on':''}" data-prayer="${p}" aria-label="${ar}">${t[p]?'✓':'○'}</button>
     <span class="grow"><strong>${ar}</strong>${t[p]?'':' <span class="muted">لم تُسجّل بعد</span>'}</span>
     <span class="muted">قضاء: ${qada[p]||0}</span>
     <button class="mini-btn" data-qada-plus="${p}" title="أضف صلاة فائتة">+ فائتة</button>
     <button class="mini-btn" data-qada-done="${p}" title="قضيت واحدة">قضيتها ✓</button>
   </div>`).join('')}
   <h4>آخر 14 يوماً</h4><div class="hist-grid">${hist}</div>`;
  el.querySelectorAll('[data-prayer]').forEach(b=>b.onclick=()=>{
    const all=trackerData();const k=todayKey();all[k]=all[k]||{};
    all[k][b.dataset.prayer]=!all[k][b.dataset.prayer];
    store.set('prayerTracker',all);renderTracker();renderLeague();
    if(PRAYERS.every(([p])=>all[k][p]))toast('أتممت الصلوات الخمس اليوم، تقبل الله 🌙');
  });
  el.querySelectorAll('[data-qada-plus]').forEach(b=>b.onclick=()=>{
    const q=store.get('qada',{});q[b.dataset.qadaPlus]=(q[b.dataset.qadaPlus]||0)+1;store.set('qada',q);renderTracker()});
  el.querySelectorAll('[data-qada-done]').forEach(b=>b.onclick=()=>{
    const q=store.get('qada',{});const p=b.dataset.qadaDone;
    if(q[p]>0){q[p]--;store.set('qada',q);renderTracker();toast('تقبل الله قضاءك ✓')}else toast('لا قضاء مسجل لهذه الصلاة')});
}

/* ---------- Zakat calculator ---------- */
function calcZakat(){
  const v=id=>Math.max(0,parseFloat(($(id)||{}).value)||0);
  const cash=v('zkCash'),goldG=v('zkGoldG'),goldP=v('zkGoldP'),silverG=v('zkSilverG'),silverP=v('zkSilverP'),trade=v('zkTrade'),debts=v('zkDebts');
  const total=cash+goldG*goldP+silverG*silverP+trade-debts;
  const nisab=goldP>0?85*goldP:0;
  const due=nisab>0&&total>=nisab?total*0.025:0;
  const fmt=n=>n.toLocaleString('ar',{maximumFractionDigits:2});
  $('zakatResult').innerHTML=nisab===0
    ?'أدخل سعر غرام الذهب اليوم لحساب النصاب (85 غراماً).'
    :`مجموع مالك الزكوي: <strong>${fmt(total)}</strong><br>النصاب (85غ ذهب): <strong>${fmt(nisab)}</strong><br>`+
     (due>0?`✅ بلغ مالك النصاب — زكاتك (2.5%): <strong class="gold-text">${fmt(due)}</strong>`
           :'لم يبلغ مالك النصاب، فلا زكاة واجبة في هذا المال حالياً.');
  return {total,nisab,due};
}

/* ---------- Before-sleep routine ---------- */
const SLEEP_STEPS=[
 ['wudu','الوضوء قبل النوم',null],
 ['kursi','قراءة آية الكرسي (البقرة 255)',2],
 ['ikhlas','سورة الإخلاص ×3',112],
 ['falaq','سورة الفلق ×3',113],
 ['nas','سورة الناس ×3',114],
 ['mulk','سورة الملك (المنجية)',67],
 ['adhkar','أذكار النوم من قسم الأذكار','adhkar'],
 ['dua','دعاء: باسمك اللهم أموت وأحيا',null],
 ['forgive','مسامحة الناس والنوم بقلب سليم',null]
];
function renderSleep(){
  const el=$('sleepBox');if(!el)return;
  const all=store.get('sleepRoutine',{});const t=all[todayKey()]||{};
  const done=SLEEP_STEPS.filter(([id])=>t[id]).length;
  el.innerHTML=`<div class="progress"><div style="width:${done/SLEEP_STEPS.length*100}%"></div></div>
   <p class="muted">أنجزت ${done} من ${SLEEP_STEPS.length} — ورد ليلة ${todayKey()}</p>`+
   SLEEP_STEPS.map(([id,label,link])=>`<div class="item row">
     <button class="tick ${t[id]?'on':''}" data-sleep="${id}">${t[id]?'✓':'○'}</button>
     <span class="grow">${label}</span>
     ${typeof link==='number'?`<button class="mini-btn" data-open-surah="${link}">اقرأ</button>`:''}
     ${link==='adhkar'?`<button class="mini-btn" data-go-adhkar="1">افتح</button>`:''}
   </div>`).join('')+
   (done===SLEEP_STEPS.length?'<p class="center">🌙 أحسنت، نوماً هانئاً وحفظاً من الله</p>':'');
  el.querySelectorAll('[data-sleep]').forEach(b=>b.onclick=()=>{
    const a=store.get('sleepRoutine',{});const k=todayKey();a[k]=a[k]||{};
    a[k][b.dataset.sleep]=!a[k][b.dataset.sleep];store.set('sleepRoutine',a);renderSleep()});
  el.querySelectorAll('[data-open-surah]').forEach(b=>b.onclick=()=>{go('quran');openSurah(+b.dataset.openSurah)});
  el.querySelectorAll('[data-go-adhkar]').forEach(b=>b.onclick=()=>go('adhkar'));
}

/* ---------- Weekly league (local) ---------- */
function renderLeague(){
  const el=$('leagueBox');if(!el)return;
  const pts=points(),mins=listenMinutes();
  const level=pts>=1000?'ذهبي 🏆':pts>=500?'فضي 🥈':pts>=200?'برونزي 🥉':pts>=50?'صاعد 🌱':'مبتدئ 🌿';
  const demo=[['أم يوسف',1240],['بلال',980],['خديجة',760],['عمر',540],['مريم',320],['ياسين',180]];
  const user=currentUser();
  const rows=[...demo,[((user&&user.name)||'أنت')+' (أنت)',pts]].sort((a,b)=>b[1]-a[1]);
  const rank=rows.findIndex(r=>r[0].includes('(أنت)'))+1;
  const badges=[];
  if(streak()>=3)badges.push('🔥 مواظب 3 أيام');
  if(mins>=60)badges.push('🎧 مستمع ساعة');
  if(pts>=500)badges.push('⭐ 500 نقطة');
  el.innerHTML=`<div class="row wrap"><span class="badge-gold">مستواك: ${level}</span>
    <span class="badge-gold">⭐ ${pts} نقطة</span><span class="badge-gold">🎧 ${mins} دقيقة استماع</span>
    <span class="badge-gold">ترتيبك المحلي: ${rank}</span></div>
   ${badges.length?`<p>${badges.map(b=>`<span class="badge-gold">${b}</span>`).join(' ')}</p>`:''}
   <div class="list">${rows.map((r,i)=>`<div class="item row ${r[0].includes('(أنت)')?'me':''}">
     <strong>${i+1}</strong><span class="grow">${esc(r[0])}</span><span>${r[1]} نقطة</span></div>`).join('')}</div>
   <p class="muted">دوري محلي على جهازك (أسماء تجريبية للتحفيز) — الدوري العالمي يتفعل عند ربط الحساب السحابي. النقاط: دقيقة استماع = نقطة، صلاة مسجلة = 10 نقاط.</p>`;
}

/* ---------- Daily Mix ---------- */
const mix={active:false,queue:[],idx:0};
function seededPick(seed,n,max){
  const out=[];let s=seed;
  while(out.length<n){s=(s*1103515245+12345)%2147483648;const v=(s%max)+1;if(!out.includes(v))out.push(v)}
  return out;
}
function buildMix(){
  const d=new Date();const seed=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  const surahs=seededPick(seed,8,114);
  const recs=RECITERS.filter(r=>r.mode==='surah');
  mix.queue=surahs.map((n,i)=>({surah:n,reciter:recs[i%recs.length].id}));
  mix.idx=0;
  return mix.queue;
}
function playMixItem(){
  const item=mix.queue[mix.idx];if(!item)return;
  $('reciterSel').value=item.reciter;store.set('reciter',item.reciter);
  $('audioSurahSel').value=item.surah;
  $('repeatChk').checked=false;
  loadAudio(item.surah,true);renderMix();
}
function renderMix(){
  const el=$('mixBox');if(!el)return;
  if(!mix.queue.length)buildMix();
  el.innerHTML=`<p class="muted">قائمة اليوم المتجددة: 8 سور بقرّاء مختلفين + أذكار. كل المميزات مجانية — بلا إعلانات وبلا Pro، وسرعة التشغيل والتنزيل مجاناً.</p>
   <div class="row wrap"><button class="btn primary" id="mixPlay">${mix.active?'⏸ إيقاف الميكس':'▶ تشغيل Daily Mix'}</button>
   <button class="btn ghost" id="mixShuffle">🔀 ميكس جديد</button>
   <button class="btn ghost" id="mixAdhkar">🤲 أذكار اليوم</button></div>
   <div class="list">${mix.queue.map((q,i)=>`<div class="item row ${mix.active&&i===mix.idx?'me':''}">
     <span>${i+1}</span><span class="grow">سورة ${esc(SURAHS[q.surah-1][1])} — ${esc((RECITERS.find(r=>r.id===q.reciter)||{}).name||'')}</span>
     <button class="mini-btn" data-mix="${i}">تشغيل</button></div>`).join('')}</div>`;
  $('mixPlay').onclick=()=>{
    if(mix.active){mix.active=false;$('player').pause();renderMix()}
    else{mix.active=true;playMixItem()}
  };
  $('mixShuffle').onclick=()=>{mix.queue=[];buildMix();mix.active=false;renderMix();toast('ميكس جديد جاهز 🎧')};
  $('mixAdhkar').onclick=()=>go('adhkar');
  el.querySelectorAll('[data-mix]').forEach(b=>b.onclick=()=>{mix.active=true;mix.idx=+b.dataset.mix;playMixItem()});
}

/* ---------- Listen Together Party (local demo) ---------- */
let party={code:null,scene:'sunset',audioCtx:null,noise:null};
const SCENES={sunset:'linear-gradient(160deg,#F59E0B,#7C2D12)',rain:'linear-gradient(160deg,#334155,#0F172A)',
 forest:'linear-gradient(160deg,#14532D,#052E16)',night:'linear-gradient(160deg,#1E1B4B,#020617)'};
function ambient(kind){
  stopAmbient();
  if(kind==='none')return;
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)();party.audioCtx=ctx;
    const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0);
    let last=0;
    for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;ch[i]=kind==='rain'?w*0.12:last*3.2}
    const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
    const f=ctx.createBiquadFilter();f.type=kind==='rain'?'highpass':'lowpass';f.frequency.value=kind==='rain'?900:420;
    const g=ctx.createGain();g.gain.value=0.5;
    if(kind==='waves'){const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=0.12;lg.gain.value=0.3;lfo.connect(lg);lg.connect(g.gain);lfo.start()}
    src.connect(f);f.connect(g);g.connect(ctx.destination);src.start();party.noise=src;
  }catch(e){}
}
function stopAmbient(){try{party.noise&&party.noise.stop()}catch(e){} try{party.audioCtx&&party.audioCtx.close()}catch(e){} party.noise=null;party.audioCtx=null}
function renderParty(){
  const el=$('partyBox');if(!el)return;
  const cfg=window.MUSLIM_CONFIG||{};
  const cloud=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY);
  el.innerHTML=`
   <div class="party-scene" id="partyScene" style="background:${SCENES[party.scene]}">
     <div class="party-emoji">🎧🤝</div>
     <p>${party.code?'غرفة الاستماع: <strong dir="ltr">'+esc(party.code)+'</strong>':'أنشئ غرفة واستمع مع أصدقائك في نفس اللحظة'}</p>
     <p class="party-note">${cloud?'المزامنة السحابية مهيأة عبر Supabase.':'وضع تجريبي محلي: المزامنة الحقيقية بين الأجهزة تتفعل بعد ربط Supabase (مجاني) — المشاهد والأصوات المحيطة تعمل الآن.'}</p>
   </div>
   <div class="row wrap">
     <button class="btn primary" id="partyCreate">إنشاء غرفة</button>
     <input id="partyJoinCode" class="grow" placeholder="رمز الغرفة" dir="ltr">
     <button class="btn ghost" id="partyJoin">انضمام</button>
     ${party.code?'<button class="btn ghost" id="partyLeave">مغادرة</button>':''}
   </div>
   <div class="row wrap" role="group" aria-label="المشهد">
     ${Object.keys(SCENES).map(s=>`<button class="chip ${party.scene===s?'on':''}" data-scene="${s}">${{sunset:'🌅 غروب',rain:'🌧 مطر',forest:'🌲 غابة',night:'🌌 ليل'}[s]}</button>`).join('')}
   </div>
   <div class="row wrap">
     <button class="mini-btn" data-amb="rain">🌧 صوت مطر</button>
     <button class="mini-btn" data-amb="wind">🍃 صوت رياح</button>
     <button class="mini-btn" data-amb="waves">🌊 صوت أمواج</button>
     <button class="mini-btn" data-amb="none">🔇 إيقاف المحيط</button>
   </div>
   <p class="muted">الأصوات المحيطة مولّدة داخل جهازك (WebAudio) — بلا ملفات محمية. شغّل أي سورة من الأعلى وشارك الرمز مع أصدقائك.</p>`;
  $('partyCreate').onclick=()=>{party.code='MUSLIM-'+Math.random().toString(36).slice(2,7).toUpperCase();renderParty();toast('أُنشئت الغرفة '+party.code)};
  $('partyJoin').onclick=()=>{const c=$('partyJoinCode').value.trim();if(!c){toast('اكتب رمز الغرفة');return}party.code=c.toUpperCase();renderParty();toast('انضممت إلى '+party.code)};
  const lv=$('partyLeave');if(lv)lv.onclick=()=>{party.code=null;stopAmbient();renderParty()};
  el.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{party.scene=b.dataset.scene;renderParty()});
  el.querySelectorAll('[data-amb]').forEach(b=>b.onclick=()=>ambient(b.dataset.amb));
}

/* ---------- Profile customization (free) ---------- */
function renderProfileStyle(){
  const el=$('profileStyleBox');if(!el)return;
  const st=store.get('profileStyle',{frame:'gold',color:'#D4AF37',banner:'emerald',crown:true,font:'Cairo'});
  const user=currentUser();const name=(user&&user.name)||'ضيف مُسْلِم';
  const banners={emerald:'linear-gradient(135deg,#064E3B,#022C22)',gold:'linear-gradient(135deg,#D4AF37,#92600A)',
    night:'linear-gradient(135deg,#1E1B4B,#020617)',rose:'linear-gradient(135deg,#9D174D,#500724)'};
  const frames={gold:'#D4AF37',emerald:'#0A6B50',silver:'#C0C7CE',rose:'#EC4899'};
  el.innerHTML=`
   <div class="profile-banner" style="background:${banners[st.banner]}">
     <div class="profile-avatar" style="border-color:${frames[st.frame]}">🌙</div>
     <div class="profile-name" style="color:${st.color};font-family:${st.font},Cairo,sans-serif">${st.crown?'👑 ':''}${esc(name)}</div>
     <small>كل التخصيص مجاني — بلا Pro</small>
   </div>
   <label class="fld">إطار الصورة <select id="psFrame">${Object.keys(frames).map(f=>`<option value="${f}" ${st.frame===f?'selected':''}>${{gold:'ذهبي',emerald:'زمردي',silver:'فضي',rose:'وردي'}[f]}</option>`).join('')}</select></label>
   <label class="fld">لون الاسم <input type="color" id="psColor" value="${st.color}"></label>
   <label class="fld">خلفية الملف <select id="psBanner">${Object.keys(banners).map(b=>`<option value="${b}" ${st.banner===b?'selected':''}>${{emerald:'زمردي',gold:'ذهبي',night:'ليلي',rose:'وردي'}[b]}</option>`).join('')}</select></label>
   <label class="fld">خط الاسم <select id="psFont">${['Cairo','Tajawal','Amiri Quran'].map(f=>`<option ${st.font===f?'selected':''}>${f}</option>`).join('')}</select></label>
   <label class="check"><input type="checkbox" id="psCrown" ${st.crown?'checked':''}> 👑 التاج بجانب الاسم (مجاني)</label>`;
  const save=()=>{store.set('profileStyle',{frame:$('psFrame').value,color:$('psColor').value,
    banner:$('psBanner').value,font:$('psFont').value,crown:$('psCrown').checked});renderProfileStyle();applyCrown()};
  ['psFrame','psColor','psBanner','psFont','psCrown'].forEach(id=>$(id).onchange=save);
}
function applyCrown(){
  const st=store.get('profileStyle',{crown:true});
  const g=$('greeting');if(g&&st.crown&&!g.textContent.includes('👑'))g.textContent+=' 👑';
}

/* ---------- Games ---------- */
function saveScore(game,score){
  const gs=store.get('gameScores',{});gs[game]=Math.max(gs[game]||0,score);store.set('gameScores',gs);renderLeague();
}
function renderGames(){
  const el=$('gamesBox');if(!el)return;
  const gs=store.get('gameScores',{});
  el.innerHTML=`<div class="quick-grid">
    ${[['g2048','🔢','2048'],['memory','🃏','ذاكرة'],['flags','🚩','أعلام'],['snake','🐍','الثعبان']]
      .map(([id,ic,label])=>`<button class="quick" data-game="${id}"><span>${ic}</span>${label}<br><small>أفضل: ${gs[id]||0}</small></button>`).join('')}
   </div><div id="gameStage"></div>
   <p class="muted">ألعاب خفيفة أصلية داخل التطبيق، ونقاطها تضاف إلى دوريك الأسبوعي.</p>`;
  el.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>({g2048:game2048,memory:gameMemory,flags:gameFlags,snake:gameSnake}[b.dataset.game])());
}
function game2048(){
  const st=$('gameStage');let grid=Array(16).fill(0),score=0;
  const add=()=>{const empty=grid.map((v,i)=>v?null:i).filter(v=>v!==null);
    if(empty.length)grid[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<0.9?2:4};
  const draw=()=>{st.innerHTML=`<h3>🔢 2048 — النقاط: ${score}</h3>
    <div class="g2048">${grid.map(v=>`<div class="tile t${v}">${v||''}</div>`).join('')}</div>
    <div class="row wrap center" style="justify-content:center">
      <button class="btn ghost" data-dir="up">⬆</button></div>
    <div class="row wrap" style="justify-content:center">
      <button class="btn ghost" data-dir="right">➡</button>
      <button class="btn ghost" data-dir="down">⬇</button>
      <button class="btn ghost" data-dir="left">⬅</button>
      <button class="btn primary" id="g2048New">لعبة جديدة</button></div>`;
    st.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(b.dataset.dir));
    $('g2048New').onclick=game2048;};
  const slide=row=>{let r=row.filter(v=>v);for(let i=0;i<r.length-1;i++)if(r[i]===r[i+1]){r[i]*=2;score+=r[i];r.splice(i+1,1)}
    while(r.length<4)r.push(0);return r};
  function move(dir){
    const before=grid.join(',');
    for(let i=0;i<4;i++){
      let idx=dir==='left'?[0,1,2,3].map(j=>i*4+j):dir==='right'?[3,2,1,0].map(j=>i*4+j)
        :dir==='up'?[0,1,2,3].map(j=>j*4+i):[3,2,1,0].map(j=>j*4+i);
      const row=slide(idx.map(k=>grid[k]));idx.forEach((k,j)=>grid[k]=row[j]);
    }
    if(grid.join(',')!==before){add();saveScore('g2048',score)}
    draw();
    if(!grid.includes(0))toast('انتهت اللعبة! نقاطك '+score);
  }
  add();add();draw();
}
function gameMemory(){
  const st=$('gameStage');
  const icons=['🌙','🕌','📖','🤲','⭐','🕋'];
  let cards=[...icons,...icons].sort(()=>Math.random()-0.5);
  let open=[],matched=0,moves=0,lock=false;
  const draw=()=>{st.innerHTML=`<h3>🃏 لعبة الذاكرة — محاولات: ${moves}</h3>
    <div class="memory-grid">${cards.map((c,i)=>`<button class="mem ${open.includes(i)||c===null?'open':''}" data-i="${i}">${open.includes(i)||c===null?c||'✓':'؟'}</button>`).join('')}</div>
    <button class="btn primary" id="memNew">لعبة جديدة</button>`;
    $('memNew').onclick=gameMemory;
    st.querySelectorAll('.mem').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i;if(lock||open.includes(i)||cards[i]===null)return;
      open.push(i);draw();
      if(open.length===2){moves++;lock=true;
        setTimeout(()=>{if(cards[open[0]]===cards[open[1]]){cards[open[0]]=cards[open[1]]=null;matched++;
            if(matched===icons.length){const s=Math.max(10,120-moves*5);saveScore('memory',s);toast('أحسنت! فزت بنقاط '+s)}}
          open=[];lock=false;draw()},650)}
    })};
  draw();
}
function gameFlags(){
  const st=$('gameStage');
  const FLAGS=[['🇩🇿','الجزائر'],['🇸🇦','السعودية'],['🇪🇬','مصر'],['🇲🇦','المغرب'],['🇹🇳','تونس'],['🇵🇸','فلسطين'],
   ['🇹🇷','تركيا'],['🇮🇩','إندونيسيا'],['🇲🇾','ماليزيا'],['🇯🇴','الأردن'],['🇮🇶','العراق'],['🇸🇾','سوريا']];
  let round=0,score=0;
  const next=()=>{
    if(round>=8){saveScore('flags',score*20);st.innerHTML=`<h3>🚩 انتهت اللعبة — نتيجتك ${score}/8</h3>
      <button class="btn primary" id="flagNew">العب مجدداً</button>`;$('flagNew').onclick=gameFlags;return}
    const pool=[...FLAGS].sort(()=>Math.random()-0.5);const ans=pool[0];
    const opts=[ans,...pool.slice(1,4)].sort(()=>Math.random()-0.5);
    st.innerHTML=`<h3>🚩 علم أي دولة؟ (${round+1}/8) — نقاط: ${score}</h3>
      <div class="flag-big">${ans[0]}</div>
      ${opts.map(o=>`<button class="quiz-opt" data-name="${o[1]}">${o[1]}</button>`).join('')}`;
    st.querySelectorAll('.quiz-opt').forEach(b=>b.onclick=()=>{
      if(b.dataset.name===ans[1]){score++;b.classList.add('correct')}else b.classList.add('wrong');
      round++;setTimeout(next,700)});
  };
  next();
}
function gameSnake(){
  const st=$('gameStage');
  st.innerHTML=`<h3>🐍 الثعبان — النقاط: <span id="snakeScore">0</span></h3>
   <canvas id="snakeCv" width="300" height="300" class="snake-cv"></canvas>
   <div class="row wrap" style="justify-content:center"><button class="btn ghost" data-sd="0,-1">⬆</button></div>
   <div class="row wrap" style="justify-content:center">
     <button class="btn ghost" data-sd="1,0">➡</button><button class="btn ghost" data-sd="0,1">⬇</button>
     <button class="btn ghost" data-sd="-1,0">⬅</button>
     <button class="btn primary" id="snakeNew">لعبة جديدة</button></div>`;
  const cv=$('snakeCv'),ctx=cv.getContext('2d'),N=15,cell=20;
  let snake=[{x:7,y:7}],dir={x:1,y:0},food={x:11,y:7},score=0,alive=true;
  const place=()=>{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}};
  const draw=()=>{ctx.fillStyle='#071C17';ctx.fillRect(0,0,300,300);
    ctx.fillStyle='#D4AF37';ctx.fillRect(food.x*cell+2,food.y*cell+2,cell-4,cell-4);
    snake.forEach((s,i)=>{ctx.fillStyle=i?'#0A6B50':'#27B866';ctx.fillRect(s.x*cell+1,s.y*cell+1,cell-2,cell-2)})};
  const step=()=>{
    if(!alive||!document.body.contains(cv))return;
    const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(head.x<0||head.y<0||head.x>=N||head.y>=N||snake.some(s=>s.x===head.x&&s.y===head.y)){
      alive=false;saveScore('snake',score);toast('انتهت اللعبة! نقاطك '+score);return}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){score+=10;$('snakeScore').textContent=score;place()}else snake.pop();
    draw();setTimeout(step,160);
  };
  st.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.sd.split(',').map(Number);
    if(dir.x!==-x||dir.y!==-y)dir={x,y}});
  $('snakeNew').onclick=gameSnake;
  draw();setTimeout(step,160);
}

/* ---------- Init features ---------- */
function initFeatures(){
  hookPlayer();
  const zk=$('zakatBtn');if(zk)zk.onclick=calcZakat;
  ['zkCash','zkGoldG','zkGoldP','zkSilverG','zkSilverP','zkTrade','zkDebts'].forEach(id=>{
    const el=$(id);if(el)el.addEventListener('input',calcZakat)});
  renderTracker();renderSleep();renderLeague();renderMix();renderParty();renderGames();renderProfileStyle();
  const origGo=window.go;
  window.go=function(page){origGo(page);
    if(page==='today'){renderTracker();renderSleep();renderLeague()}
    if(page==='games')renderGames();
    if(page==='audio'){renderMix();renderParty()}
    if(page==='profile')renderProfileStyle();
  };
  renderNav();renderQuick();
  const v=$('appVersion');if(v)v.textContent='3.0.0';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(initFeatures,0));
else setTimeout(initFeatures,0);
window.MUSLIM_V3={calcZakat,streak,points,buildMix,seededPick};
})();
