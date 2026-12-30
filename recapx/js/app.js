/* RECAP X STUDIO — shell, routing, dashboard, wizard, projects, library, settings, AI tools */
(function(){
"use strict";
const {$,$$,esc,uid,fmtTime,fmtSize,fmtDate,icon,t,state,save,project,toast,modal,closeModal,confirmBox,download,pickFile}=RX;
const NAV=[
 ["dashboard","home"],["new","plus"],["projects","folder"],["library","library"],
 ["script","script"],["voice","mic"],["scenes","scene"],["editor","editor"],
 ["thumb","thumb"],["export","export"],["ai","ai"],["settings","settings"]
];
let route="dashboard",wizard=null,libraryCache=null;
function navLabel(r){return t(r==="dashboard"?"home":r)}
function renderNav(){
  $("#sideNav").innerHTML=NAV.map(([r,ic])=>`<button type="button" class="nav-item ${route===r?"active":""}" data-nav="${r}">${icon(ic)}<span>${esc(navLabel(r))}</span></button>`).join("");
  const bottom=[["dashboard","home"],["new","plus"],["projects","folder"],["editor","editor"],["settings","settings"]];
  $("#bottomNav").innerHTML=bottom.map(([r,ic])=>`<button type="button" class="${route===r?"active":""}" data-nav="${r}">${icon(ic)}<span>${esc(navLabel(r))}</span></button>`).join("");
  $("#newProjectBtn").innerHTML=icon("plus")+" "+esc(t("newProject"));
  $("#menuBtn").innerHTML=icon("menu");
  updateEngineStatus();
}
async function updateEngineStatus(){
  const el=$("#engineStatus");if(!el)return;
  const hasAI=!!(state.settings.keys.openai||state.settings.keys.elevenlabs);
  el.innerHTML=`<div><span class="dot"></span>محرك المونتاج: جاهز (المتصفح)</div>
  <div><span class="dot ${hasAI?"":"warn"}"></span>خدمات AI الخارجية: ${hasAI?"متصلة بمفتاحك":"محلي — بلا مفتاح"}</div>
  <div><span class="dot" id="apiDot"></span>بيانات الأنمي Kitsu: <span id="apiState">فحص…</span></div>`;
  const h=await RX.api.health();
  const d=$("#apiDot"),s=$("#apiState");
  if(d)d.className="dot "+(h.ok?"":"off");
  if(s)s.textContent=h.ok?("متصل ("+h.ms+"ms)"):"غير متاح حالياً";
}
function go(r){route=r;location.hash="#/"+r;render()}
function setTitle(title,sub){$("#pageTitle").textContent=title;$("#pageSub").textContent=sub||""}
function needProject(){
  const p=project();
  if(p)return p;
  $("#view").innerHTML=`<div class="empty"><b>${esc(t("selectProject"))}</b>
  <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" data-nav="new">${icon("plus")} ${esc(t("newProject"))}</button>
  <button class="btn" data-nav="projects">${esc(t("projects"))}</button></div></div>`;
  return null;
}
function projectBar(p){
  const done=Object.values(p.checklist).filter(Boolean).length;
  return `<div class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
    ${p.anime&&p.anime.poster?`<img src="${esc(p.anime.poster)}" alt="" style="width:52px;height:72px;object-fit:cover;border-radius:9px" onerror="this.remove()">`:""}
    <div class="grow"><strong style="font-size:17px">${esc(p.anime?p.anime.title:"مشروع")}</strong>
    <div class="muted small">الموسم ${p.season} • الحلقة ${p.episode} • ${esc(langName(p.lang))} • ${esc(styleName(p.style))} • هدف ${p.targetMin} دقيقة</div>
    <div class="progress" style="margin-top:8px;max-width:340px"><i style="width:${done/6*100}%"></i></div></div>
    <span class="badge ${done===6?"green":""}">${done}/6 مراحل</span>
    <button class="btn sm" data-nav="project">نظرة عامة</button></div>`;
}
const LANGS={fusha:"العربية الفصحى",egyptian:"العربية المصرية",algerian:"العربية الجزائرية",gulf:"العربية الخليجية",en:"English",fr:"Français"};
const STYLES={epic:"حماسي",dramatic:"درامي",mysterious:"غامض",documentary:"وثائقي",fast:"سريع",story:"قصصي",cinematic:"سينمائي"};
const langName=k=>LANGS[k]||k, styleName=k=>STYLES[k]||k;

/* ---------------- Dashboard ---------------- */
async function viewDashboard(){
  setTitle(t("dashboard"),t("dashboardSub"));
  const ps=state.projects.filter(p=>!p.archived);
  const inProd=ps.filter(p=>Object.values(p.checklist).some(v=>!v)).length;
  const completed=ps.reduce((s,p)=>s+(p.episodesDone?p.episodesDone.length:0)+(Object.values(p.checklist).every(Boolean)?1:0),0);
  const used=await RX.storageUsed();
  const recent=ps.slice(0,4);
  $("#view").innerHTML=`
  <div class="hero" style="margin-bottom:18px"><div class="hero-in">
    <span class="badge">RECAP X STUDIO</span>
    <h2>حوّل أي حلقة أنمي إلى فيديو ملخص احترافي</h2>
    <p class="muted" style="max-width:640px">تحليل الحلقة من مصدرك، كتابة سرد، صوت، مشاهد، مونتاج تلقائي، ترجمة، صورة مصغرة وتصدير حقيقي — كل ذلك داخل متصفحك.</p>
    <div class="row"><button class="btn primary" data-nav="new">${icon("plus")} ${esc(t("newProject"))}</button>
    <button class="btn" data-nav="library">${icon("library")} ${esc(t("library"))}</button></div>
  </div></div>
  <div class="grid g4">
    <div class="stat"><b>${ps.length}</b><span>المشاريع</span></div>
    <div class="stat"><b>${inProd}</b><span>قيد الإنتاج</span></div>
    <div class="stat"><b>${completed}</b><span>حلقات مكتملة</span></div>
    <div class="stat"><b>${state.stats.exports||0}</b><span>فيديوهات مُصدّرة</span></div>
    <div class="stat"><b>${fmtTime((state.stats.processingMs||0)/1000)}</b><span>وقت المعالجة</span></div>
    <div class="stat"><b>${fmtSize(used)}</b><span>مساحة الملفات</span></div>
    <div class="stat"><b>${state.settings.keys.openai?"AI خارجي":"محلي"}</b><span>محرك النص</span></div>
    <div class="stat"><b>جاهز</b><span>محرك المونتاج والتصدير</span></div>
  </div>
  <div class="section-head"><h2>المشاريع الأخيرة</h2><button class="btn sm ghost" data-nav="projects">الكل</button></div>
  ${recent.length?`<div class="grid g2">${recent.map(projectCard).join("")}</div>`:`<div class="empty"><b>لا توجد مشاريع بعد</b>أنشئ أول مشروع ملخص وابدأ الإنتاج.<div style="margin-top:14px"><button class="btn primary" data-nav="new">${esc(t("newProject"))}</button></div></div>`}
  <div class="section-head"><h2>خط الإنتاج</h2></div>
  <div class="grid g3">
    ${[["library","بحث وتحليل","بيانات حقيقية من Kitsu وتحليل مصدر الحلقة"],["script","نص وسرد","بنية Hook حتى Teaser بلهجتك"],["voice","صوت","صوتك أو نطق المتصفح أو مزوّد بمفتاحك"],["scenes","مشاهد","بطاقات مشاهد مرتبطة بكل فقرة"],["editor","مونتاج تلقائي","Timeline ومزامنة وترجمة"],["export","تصدير حقيقي","ملف فيديو فعلي قابل للتنزيل"]].map(([r,ti,d])=>`<button class="card" data-nav="${r}" style="text-align:start;cursor:pointer"><h3>${ti}</h3><p class="muted small" style="margin:0">${d}</p></button>`).join("")}
  </div>`;
}
function projectCard(p){
  const done=Object.values(p.checklist).filter(Boolean).length;
  return `<button class="proj-card" data-open-project="${p.id}">
    ${p.anime&&p.anime.poster?`<img src="${esc(p.anime.poster)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:`<img alt="">`}
    <span class="grow"><h3>${esc(p.anime?p.anime.title:"مشروع")}</h3>
    <span class="muted small">الموسم ${p.season} • الحلقة ${p.episode} • ${esc(langName(p.lang))} • ${fmtDate(p.updatedAt)}</span>
    <span class="progress" style="display:block;margin-top:9px"><i style="width:${done/6*100}%"></i></span>
    <span class="small muted">${done}/6 مراحل ${p.archived?"• مؤرشف":""}</span></span>
    <span class="badge ${done===6?"green":""}">${done===6?"مكتمل":"قيد الإنتاج"}</span></button>`;
}

/* ---------------- Wizard ---------------- */
function viewNew(){
  setTitle(t("new"),"معالج إنشاء مشروع ملخص في 7 خطوات");
  if(!wizard)wizard={step:1,anime:null,query:"",results:[],season:1,episode:1,episodes:1,lang:"fusha",style:"epic",targetMin:8,narrator:"ai",searching:false};
  const w=wizard;
  const steps=["الأنمي","الموسم","الحلقة","اللغة","الأسلوب","الطول","الراوي"];
  let body="";
  if(w.step===1){
    body=`<label class="f"><span>اسم الأنمي (بحث حي في Kitsu)</span>
      <div class="row"><input type="text" id="wzQuery" class="grow" placeholder="مثال: Solo Leveling / ناروتو / Attack on Titan" value="${esc(w.query)}">
      <button class="btn primary" id="wzSearch">${icon("search")} بحث</button></div></label>
      <div id="wzResults">${w.searching?'<div class="skel"></div>':w.results.length?`<div class="grid g3">${w.results.map(a=>`
        <button class="anime-card" data-pick-anime="${a.id}"><img src="${esc(a.poster)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
        <span class="ac-body" style="display:block"><h3>${esc(a.title)}</h3>
        <span class="muted small">${esc(a.year||"")} ${a.rating?"• ★ "+a.rating:""} ${a.episodesCount?"• "+a.episodesCount+" حلقة":""}</span><br>
        <span class="small muted">${esc((a.genres||[]).slice(0,3).join("، "))}</span></span></button>`).join("")}</div>`
      :'<div class="empty"><b>ابحث عن الأنمي</b>ستظهر النتائج بصور ومعلومات حقيقية من Kitsu.</div>'}</div>
      ${w.anime?`<div class="card" style="margin-top:14px"><span class="badge green">تم الاختيار</span> <strong>${esc(w.anime.title)}</strong> <span class="muted small">${esc(w.anime.year||"")}</span></div>`:""}`;
  }else if(w.step===2){
    body=`<h3>اختر الموسم</h3><div class="choice-grid">${[1,2,3,4,5,6].map(n=>`<button class="choice ${w.season===n?"sel":""}" data-wz="season" data-v="${n}">الموسم ${n}</button>`).join("")}</div>
    <p class="muted small">ملحوظة: Kitsu يعامل كل موسم كعمل منفصل غالباً — إذا كان الموسم عملاً مستقلاً في البحث، اختره من الخطوة الأولى.</p>`;
  }else if(w.step===3){
    body=`<h3>الحلقة</h3><div class="grid g2">
      <label class="f"><span>رقم الحلقة</span><input type="number" id="wzEp" min="1" max="2000" value="${w.episode}"></label>
      <label class="f"><span>عدد الحلقات في هذا المشروع</span><input type="number" id="wzEps" min="1" max="50" value="${w.episodes}"></label></div>
      ${w.anime&&w.anime.episodesCount?`<p class="muted small">عدد حلقات العمل في Kitsu: ${w.anime.episodesCount}</p>`:""}`;
  }else if(w.step===4){
    body=`<h3>لغة السرد</h3><div class="choice-grid">${Object.entries(LANGS).map(([k,v])=>`<button class="choice ${w.lang===k?"sel":""}" data-wz="lang" data-v="${k}">${v}</button>`).join("")}</div>`;
  }else if(w.step===5){
    body=`<h3>نوع السرد</h3><div class="choice-grid">${Object.entries(STYLES).map(([k,v])=>`<button class="choice ${w.style===k?"sel":""}" data-wz="style" data-v="${k}">${v}</button>`).join("")}</div>`;
  }else if(w.step===6){
    body=`<h3>طول الفيديو المستهدف</h3><div class="choice-grid">${[5,8,10,15,20].map(n=>`<button class="choice ${w.targetMin===n?"sel":""}" data-wz="targetMin" data-v="${n}">${n} دقائق</button>`).join("")}</div>
    <label class="f" style="margin-top:14px"><span>مدة مخصصة (دقائق)</span><input type="number" id="wzCustom" min="1" max="60" value="${w.targetMin}"></label>`;
  }else{
    body=`<h3>الراوي</h3><div class="choice-grid">
      <button class="choice ${w.narrator==="user"?"sel":""}" data-wz="narrator" data-v="user">صوتي أنا<small>تسجيل بالميكروفون</small></button>
      <button class="choice ${w.narrator==="ai"?"sel":""}" data-wz="narrator" data-v="ai">صوت AI<small>نطق المتصفح أو مزوّد بمفتاحك</small></button>
      <button class="choice ${w.narrator==="upload"?"sel":""}" data-wz="narrator" data-v="upload">رفع تسجيل جاهز<small>MP3 / WAV / M4A</small></button></div>
      <div class="card" style="margin-top:16px"><h3>ملخص المشروع</h3>
      <p class="muted" style="line-height:2;margin:0">${esc(w.anime?w.anime.title:"—")} • موسم ${w.season} • حلقة ${w.episode} • ${esc(langName(w.lang))} • ${esc(styleName(w.style))} • ${w.targetMin} دقائق</p></div>`;
  }
  $("#view").innerHTML=`<div class="card">
    <div class="steps">${steps.map((s,i)=>`<div class="step-dot ${w.step===i+1?"on":w.step>i+1?"done":""}"><i></i>${s}</div>`).join("")}</div>
    ${body}
    <div class="row" style="justify-content:space-between;margin-top:22px">
      <button class="btn ghost" id="wzBack" ${w.step===1?"disabled":""}>السابق</button>
      ${w.step<7?`<button class="btn primary" id="wzNext">التالي</button>`:`<button class="btn green" id="wzCreate">${icon("check")} إنشاء المشروع وبدء الإنتاج</button>`}
    </div></div>`;
  const q=$("#wzQuery");
  const doSearch=async()=>{
    const query=q.value.trim();if(!query){toast("اكتب اسم الأنمي أولاً","err");return}
    w.query=query;w.searching=true;viewNew();
    try{w.results=await RX.api.searchAnime(query,12);if(!w.results.length)toast("لا نتائج — جرّب الاسم بالإنجليزية أو اليابانية","err")}
    catch(e){toast("تعذر الاتصال بـKitsu: "+e.message,"err");w.results=[]}
    w.searching=false;viewNew();
  };
  if(q){$("#wzSearch").onclick=doSearch;q.onkeydown=e=>{if(e.key==="Enter")doSearch()}}
  $$("[data-pick-anime]").forEach(b=>b.onclick=async()=>{
    b.disabled=true;
    try{w.anime=await RX.api.animeDetails(b.dataset.pickAnime)}catch(e){w.anime=w.results.find(a=>a.id===b.dataset.pickAnime)}
    toast("تم اختيار: "+w.anime.title,"ok");viewNew();
  });
  $$("[data-wz]").forEach(b=>b.onclick=()=>{const k=b.dataset.wz;w[k]=["season","targetMin"].includes(k)?+b.dataset.v:b.dataset.v;viewNew()});
  $("#wzBack").onclick=()=>{w.step--;viewNew()};
  const next=$("#wzNext");
  if(next)next.onclick=()=>{
    if(w.step===1&&!w.anime){toast("اختر الأنمي من نتائج البحث أولاً","err");return}
    if(w.step===3){w.episode=Math.max(1,+$("#wzEp").value||1);w.episodes=Math.max(1,+$("#wzEps").value||1)}
    if(w.step===6){w.targetMin=Math.max(1,+$("#wzCustom").value||w.targetMin)}
    w.step++;viewNew();
  };
  const create=$("#wzCreate");
  if(create)create.onclick=()=>{
    const p=RX.newProject({anime:w.anime,season:w.season,episode:w.episode,episodeCount:w.episodes,lang:w.lang,style:w.style,targetMin:w.targetMin,narrator:w.narrator});
    (w.anime.characters||[]).forEach(c=>p.memory.characters.push({id:uid(),name:c.name,pronunciation:"",relations:"",abilities:"",notes:"من بيانات Kitsu"}));
    save(true);wizard=null;toast("تم إنشاء المشروع — ابدأ بتحليل الحلقة","ok");go("project");
  };
}

/* ---------------- Projects ---------------- */
function viewProjects(){
  setTitle(t("projects"),state.projects.length+" مشروع");
  $("#view").innerHTML=state.projects.length?`<div class="grid g2">${state.projects.map(p=>`
    <div>${projectCard(p)}
    <div class="row" style="margin-top:8px">
      <button class="btn sm" data-dup="${p.id}">تكرار</button>
      <button class="btn sm" data-rename="${p.id}">إعادة تسمية</button>
      <button class="btn sm" data-archive="${p.id}">${p.archived?"إلغاء الأرشفة":"أرشفة"}</button>
      <button class="btn sm" data-export-proj="${p.id}">تصدير JSON</button>
      <button class="btn sm danger" data-del-proj="${p.id}">${icon("trash")} حذف</button>
    </div></div>`).join("")}</div>
    <div class="row" style="margin-top:18px"><button class="btn" id="importProj">${icon("upload")} استيراد مشروع JSON</button></div>`
  :`<div class="empty"><b>لا توجد مشاريع</b><div style="margin-top:12px"><button class="btn primary" data-nav="new">${esc(t("newProject"))}</button></div></div>`;
  const byId=id=>state.projects.find(p=>p.id===id);
  $$("[data-dup]").forEach(b=>b.onclick=()=>{const p=byId(b.dataset.dup);const copy=JSON.parse(JSON.stringify(p));copy.id=uid();copy.createdAt=copy.updatedAt=Date.now();copy.anime=Object.assign({},copy.anime,{title:(copy.anime.title||"مشروع")+" (نسخة)"});state.projects.unshift(copy);save(true);viewProjects();toast("تم التكرار","ok")});
  $$("[data-rename]").forEach(b=>b.onclick=()=>{const p=byId(b.dataset.rename);const m=modal(`<h3>إعادة تسمية</h3><input type="text" id="rnVal" value="${esc(p.anime.title)}"><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" id="rnOk">${t("save")}</button></div>`);
    m.querySelector("#rnOk").onclick=()=>{p.anime.title=m.querySelector("#rnVal").value.trim()||p.anime.title;p.updatedAt=Date.now();save(true);closeModal();viewProjects()}});
  $$("[data-archive]").forEach(b=>b.onclick=()=>{const p=byId(b.dataset.archive);p.archived=!p.archived;save(true);viewProjects()});
  $$("[data-export-proj]").forEach(b=>b.onclick=()=>{const p=byId(b.dataset.exportProj);download(new Blob([JSON.stringify(p,null,2)],{type:"application/json"}),"recapx-project-"+p.id+".json")});
  $$("[data-del-proj]").forEach(b=>b.onclick=async()=>{if(await confirmBox("حذف المشروع؟","سيُحذف المشروع وبياناته من هذا الجهاز. الملفات المرفوعة في مكتبة الأصول تبقى حتى تحذفها من هناك.")){state.projects=state.projects.filter(p=>p.id!==b.dataset.delProj);if(state.currentId===b.dataset.delProj)state.currentId=state.projects[0]?state.projects[0].id:null;save(true);viewProjects()}});
  const imp=$("#importProj");
  if(imp)imp.onclick=async()=>{const f=await pickFile(".json,application/json");if(!f)return;
    try{const p=JSON.parse(await f.text());if(!p.anime)throw new Error("ملف غير صالح");p.id=uid();state.projects.unshift(p);state.currentId=p.id;save(true);viewProjects();toast("تم الاستيراد","ok")}catch(e){toast("فشل الاستيراد: "+e.message,"err")}};
}

/* ---------------- Library ---------------- */
async function viewLibrary(){
  setTitle(t("library"),"بيانات حقيقية من Kitsu — ابحث وابدأ مشروعاً");
  $("#view").innerHTML=`<div class="row" style="margin-bottom:16px"><input type="text" id="libQ" class="grow" placeholder="ابحث بالعربية أو الإنجليزية أو اليابانية…">
    <button class="btn primary" id="libSearch">${icon("search")} بحث</button></div>
    <div id="libGrid"><div class="grid g3">${'<div class="skel"></div>'.repeat(6)}</div></div>`;
  const renderList=list=>{
    $("#libGrid").innerHTML=list.length?`<div class="grid g3">${list.map(a=>`
      <div class="anime-card"><img src="${esc(a.poster)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
      <div class="ac-body"><h3>${esc(a.title)}</h3>
      <div class="muted small">${esc(a.year||"")} ${a.rating?"• ★ "+a.rating:""} ${a.episodesCount?"• "+a.episodesCount+" حلقة":""} • ${esc(a.status||"")}</div>
      <p class="muted small" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(a.synopsis||"")}</p>
      <div class="row"><button class="btn sm primary" data-lib-start="${a.id}">بدء مشروع</button>
      <button class="btn sm" data-lib-details="${a.id}">التفاصيل</button></div></div></div>`).join("")}</div>`
    :'<div class="empty"><b>لا نتائج</b>جرّب اسماً آخر.</div>';
    $$("[data-lib-start]").forEach(b=>b.onclick=async()=>{
      b.disabled=true;
      try{const anime=await RX.api.animeDetails(b.dataset.libStart);
        wizard={step:2,anime,query:"",results:[],season:1,episode:1,episodes:1,lang:"fusha",style:"epic",targetMin:8,narrator:"ai",searching:false};
        go("new");
      }catch(e){toast(e.message,"err");b.disabled=false}
    });
    $$("[data-lib-details]").forEach(b=>b.onclick=async()=>{
      const m=modal('<h3>جارٍ التحميل…</h3>');
      try{const a=await RX.api.animeDetails(b.dataset.libDetails);const eps=await RX.api.episodes(a.id,24);
        m.innerHTML=`<h3>${esc(a.title)}</h3>
        ${a.cover?`<img src="${esc(a.cover)}" style="width:100%;border-radius:12px;max-height:200px;object-fit:cover" onerror="this.remove()">`:""}
        <p class="muted" style="line-height:1.9">${esc(a.synopsis||"لا وصف متاح.")}</p>
        <p class="small"><b>السنة:</b> ${esc(a.year||"—")} • <b>التقييم:</b> ${a.rating||"—"} • <b>الحلقات:</b> ${a.episodesCount||"—"} • <b>الاستوديو:</b> ${esc((a.studios||[]).join("، ")||"غير مذكور في المصدر")}</p>
        <p class="small"><b>التصنيفات:</b> ${esc((a.genres||[]).join("، ")||"—")}</p>
        <p class="small"><b>الشخصيات:</b> ${esc((a.characters||[]).map(c=>c.name).slice(0,12).join("، ")||"—")}</p>
        ${eps.length?`<h3 style="margin-top:14px">الحلقات</h3><div style="max-height:220px;overflow:auto">${eps.map(e=>`<div class="check" style="margin-bottom:6px"><span class="badge">${e.number}</span><span class="grow small">${esc(e.title||"حلقة "+e.number)} ${e.airdate?"• "+esc(e.airdate):""}</span></div>`).join("")}</div>`:""}
        <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" onclick="RX.closeModal()">إغلاق</button></div>`;
      }catch(e){m.innerHTML="<h3>خطأ</h3><p class='muted'>"+esc(e.message)+"</p>"}
    });
  };
  const doSearch=async()=>{
    const q=$("#libQ").value.trim();
    $("#libGrid").innerHTML='<div class="grid g3">'+'<div class="skel"></div>'.repeat(6)+"</div>";
    try{renderList(q?await RX.api.searchAnime(q,18):await RX.api.trending(18))}
    catch(e){$("#libGrid").innerHTML=`<div class="empty"><b>تعذر الاتصال بـKitsu</b>${esc(e.message)}<div style="margin-top:12px"><button class="btn" id="libRetry">${t("retry")}</button></div></div>`;$("#libRetry").onclick=doSearch}
  };
  $("#libSearch").onclick=doSearch;
  $("#libQ").onkeydown=e=>{if(e.key==="Enter")doSearch()};
  if(!libraryCache){try{libraryCache=await RX.api.trending(18)}catch(e){libraryCache=[]}}
  if(route==="library")renderList(libraryCache);
}
RX.ui={go,renderNav,needProject,projectBar,langName,styleName,LANGS,STYLES,setTitle,projectCard,getRoute:()=>route};
RX.views=RX.views||{};
Object.assign(RX.views,{dashboard:viewDashboard,new:viewNew,projects:viewProjects,library:viewLibrary});
function render(){
  renderNav();
  const v=RX.views[route]||viewDashboard;
  Promise.resolve(v()).catch(e=>{console.error(e);toast(e.message,"err")});
  $("#view").focus({preventScroll:true});window.scrollTo(0,0);
}
RX.render=render;
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-nav]");
  if(nav){$("#sidebar").classList.remove("open");$("#scrim").hidden=true;go(nav.dataset.nav);return}
  const open=e.target.closest("[data-open-project]");
  if(open){state.currentId=open.dataset.openProject;save(true);go("project")}
});
window.addEventListener("hashchange",()=>{
  const r=(location.hash.replace("#/","")||"dashboard");
  if(r!==route){route=r;render()}
});
document.addEventListener("DOMContentLoaded",()=>{
  RX.setLang(RX.getLang());
  route=(location.hash.replace("#/","")||"dashboard");
  if(!NAV.some(([r])=>r===route)&&route!=="project")route="dashboard";
  $("#menuBtn").onclick=()=>{$("#sidebar").classList.add("open");$("#scrim").hidden=false};
  $("#scrim").onclick=()=>{$("#sidebar").classList.remove("open");$("#scrim").hidden=true};
  $("#langBtn").onclick=()=>{RX.setLang(RX.getLang()==="ar"?"en":"ar");render()};
  setTimeout(()=>{$("#splash").classList.add("gone");$("#app").hidden=false;render();
    setTimeout(()=>$("#splash").remove(),600)},900);
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
});
})();
