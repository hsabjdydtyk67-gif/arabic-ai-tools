/* RECAP X STUDIO — project overview, analyzer, memory, assets, script & voice studios */
(function(){
"use strict";
const {$,$$,esc,uid,fmtTime,fmtSize,icon,t,state,save,project,toast,modal,closeModal,confirmBox,download,pickFile}=RX;
const {needProject,projectBar,setTitle}=RX.ui;
const CHECKS=[["research","البحث"],["script","النص"],["voice","الصوت"],["scenes","المشاهد"],["editing","المونتاج"],["export","التصدير"]];
function checklistHtml(p){
  return `<div class="grid g2">${CHECKS.map(([k,label])=>`<div class="check ${p.checklist[k]?"done":""}"><span class="box">${p.checklist[k]?"✓":""}</span><span class="grow">${label}</span><span class="badge ${p.checklist[k]?"green":"grey"}">${p.checklist[k]?"مكتمل":"قيد العمل"}</span></div>`).join("")}</div>`;
}
async function viewProject(){
  const p=needProject();if(!p)return;
  setTitle("نظرة عامة على المشروع",(p.anime?p.anime.title:"")+" — الحلقة "+p.episode);
  const assets=await RX.idbAll(p.id);
  const allDone=Object.values(p.checklist).every(Boolean);
  $("#view").innerHTML=projectBar(p)+`
  ${allDone?`<div class="card" style="border-color:var(--green);margin-bottom:16px"><h3 class="green-t">EPISODE ${p.episode} COMPLETED</h3>
    <p class="muted">النص والصوت والمونتاج والتصدير مكتملة. ذاكرة القصة وإعدادات الصوت والأسلوب ستنتقل للحلقة التالية.</p>
    <button class="btn green" id="nextEp">START NEXT EPISODE — الحلقة ${p.episode+1}</button></div>`:""}
  <div class="grid g2">
    <div class="card"><h3>مراحل الإنتاج</h3>${checklistHtml(p)}
      <div class="row" style="margin-top:14px">
        <button class="btn sm" data-nav="script">النص</button><button class="btn sm" data-nav="voice">الصوت</button>
        <button class="btn sm" data-nav="scenes">المشاهد</button><button class="btn sm" data-nav="editor">المونتاج</button>
        <button class="btn sm primary" data-nav="export">التصدير</button></div></div>
    <div class="card"><h3>بيانات الأنمي</h3>
      <p class="muted" style="line-height:2;margin:0">السنة: ${esc(p.anime.year||"—")} • التقييم: ${p.anime.rating||"—"} • الحلقات: ${p.anime.episodesCount||"—"}<br>
      الاستوديو: ${esc((p.anime.studios||[]).join("، ")||"غير مذكور")} • التصنيفات: ${esc((p.anime.genres||[]).join("، ")||"—")}</p>
      <p class="muted small" style="line-height:1.9">${esc((p.anime.synopsis||"").slice(0,420))}</p>
      ${p.episodesDone.length?`<p class="small"><span class="badge green">حلقات منجزة: ${p.episodesDone.map(e=>e.episode).join("، ")}</span></p>`:""}</div>
  </div>

  <div class="section-head"><h2>محلل الحلقة — Episode Analyzer</h2><span class="badge orange">من مصدرك فقط</span></div>
  <div class="card">
    <p class="muted small">الصق نص الحلقة أو ملف ترجمة تملك حق استخدامه (.srt / .vtt / .txt) أو وصفاً موثوقاً للأحداث. المحلل يستخرج الأحداث من مصدرك فقط ولا يخترع أحداثاً.</p>
    <textarea id="anText" rows="7" placeholder="الصق الترجمة أو النص هنا…">${esc(p.analysis.sourceText||"")}</textarea>
    <div class="row" style="margin-top:12px">
      <button class="btn" id="anUpload">${icon("upload")} رفع ملف ترجمة/نص</button>
      <button class="btn primary" id="anRun">${icon("wand")} تحليل الحلقة</button>
      <button class="btn ghost" id="anSynopsis">استخدام وصف الأنمي كمصدر</button>
      <span class="muted small" id="anInfo">${p.analysis.events.length?p.analysis.events.length+" حدث مستخرج":""}</span>
    </div>
    <div id="anEvents" style="margin-top:16px">${eventsHtml(p)}</div>
  </div>

  <div class="section-head"><h2>ذاكرة القصة والشخصيات</h2></div>
  <div class="card">
    <div class="grid g2" id="memChars">${p.memory.characters.map(c=>`
      <div class="check"><span class="grow"><strong>${esc(c.name)}</strong>
      <span class="muted small" style="display:block">${esc([c.pronunciation&&("نطق: "+c.pronunciation),c.relations,c.abilities,c.notes].filter(Boolean).join(" • "))}</span></span>
      <button class="btn sm danger" data-del-char="${c.id}">حذف</button></div>`).join("")||'<p class="muted">لا شخصيات بعد.</p>'}</div>
    <div class="grid g3" style="margin-top:14px">
      <input type="text" id="chName" placeholder="اسم الشخصية">
      <input type="text" id="chPron" placeholder="طريقة النطق">
      <input type="text" id="chNotes" placeholder="علاقات / قدرات / ملاحظات">
    </div>
    <div class="row" style="margin-top:12px"><button class="btn" id="chAdd">${icon("plus")} إضافة شخصية</button></div>
    <label class="f" style="margin-top:16px"><span>أحداث سابقة ومصطلحات متكررة (تنتقل للحلقات التالية)</span>
    <textarea id="memEvents" rows="3" placeholder="مثال: البطل فقد ذاكرته في الحلقة 1 — مصطلح: البوابة = مدخل العالم الآخر">${esc(p.memory.eventsText||"")}</textarea></label>
    <button class="btn sm" id="memSave">حفظ الذاكرة</button>
  </div>

  <div class="section-head"><h2>مدير الأصول — Asset Manager</h2>
  <button class="btn sm primary" id="assetUpload">${icon("upload")} رفع ملف</button></div>
  <div class="card">
    <div class="row" style="margin-bottom:12px">
      <select id="assetCat" style="max-width:190px"><option value="video">فيديو مرخص</option><option value="audio">صوت</option><option value="image">صورة</option><option value="subtitle">ترجمة</option><option value="music">موسيقى</option><option value="sfx">مؤثرات</option><option value="font">خط</option><option value="thumbnail">صورة مصغرة</option></select>
      <input type="text" id="assetRights" class="grow" placeholder="مصدر الملف وحقوق استخدامه (مثال: تصويري الخاص / مرخص من…)">
      <input type="text" id="assetSearch" placeholder="بحث في الأصول…" style="max-width:220px">
    </div>
    <div id="assetList">${assetsHtml(assets)}</div>
    <p class="muted small">الملفات تُحفظ على جهازك (IndexedDB). لا يتم تنزيل حلقات محمية من أي موقع.</p>
  </div>`;
  const next=$("#nextEp");
  if(next)next.onclick=()=>{
    p.episodesDone.push({episode:p.episode,finishedAt:Date.now(),exports:p.exports.length});
    p.history.push({episode:p.episode,checklist:Object.assign({},p.checklist),at:Date.now()});
    const keep={memory:p.memory,lang:p.lang,style:p.style,targetMin:p.targetMin,narrator:p.narrator,editor:p.editor,intro:p.intro,outro:p.outro};
    Object.assign(p,RX.blankWorkspace(),keep);
    p.episode++;p.checklist.research=true;p.updatedAt=Date.now();save(true);
    toast("بدأت الحلقة "+p.episode+" مع الحفاظ على ذاكرة القصة","ok");viewProject();
  };
  $("#anUpload").onclick=async()=>{const f=await pickFile(".srt,.vtt,.txt,text/plain");if(!f)return;$("#anText").value=await f.text();p.analysis.sourceName=f.name;toast("تم تحميل "+f.name,"ok")};
  $("#anSynopsis").onclick=()=>{$("#anText").value=p.anime.synopsis||"";p.analysis.sourceName="وصف Kitsu"};
  $("#anRun").onclick=()=>{
    const text=$("#anText").value;
    if(text.trim().length<30){toast("أدخل نصاً أو ترجمة أطول للتحليل","err");return}
    const res=RX.engine.analyzeEpisode(text,p.memory.characters);
    p.analysis={events:res.events,source:res.source,sourceText:text,sourceName:p.analysis.sourceName||"نص ملصوق"};
    p.updatedAt=Date.now();save(true);
    $("#anEvents").innerHTML=eventsHtml(p);
    $("#anInfo").textContent=res.events.length+" حدث مستخرج"+(res.cues?" من "+res.cues+" سطر ترجمة":"");
    bindEvents(p);toast("اكتمل التحليل: "+res.events.length+" حدث","ok");
  };
  bindEvents(p);
  $("#chAdd").onclick=()=>{const name=$("#chName").value.trim();if(!name){toast("اكتب اسم الشخصية","err");return}
    p.memory.characters.push({id:uid(),name,pronunciation:$("#chPron").value.trim(),relations:"",abilities:"",notes:$("#chNotes").value.trim()});
    save(true);viewProject()};
  $$("[data-del-char]").forEach(b=>b.onclick=()=>{p.memory.characters=p.memory.characters.filter(c=>c.id!==b.dataset.delChar);save(true);viewProject()});
  $("#memSave").onclick=()=>{p.memory.eventsText=$("#memEvents").value;save(true);toast("تم حفظ ذاكرة القصة","ok")};
  $("#assetUpload").onclick=async()=>{
    const f=await pickFile("video/*,audio/*,image/*,.srt,.vtt,.ttf,.otf");
    if(!f)return;
    const rec=await RX.addAsset(p.id,f,$("#assetCat").value,$("#assetRights").value.trim()||undefined);
    toast("تم رفع "+rec.name+" ("+fmtSize(rec.size)+")","ok");viewProject();
  };
  $("#assetSearch").oninput=async e=>{
    const q=e.target.value.trim().toLowerCase();
    const all=await RX.idbAll(p.id);
    $("#assetList").innerHTML=assetsHtml(all.filter(a=>a.name.toLowerCase().includes(q)||a.category.includes(q)));
    bindAssets(p);
  };
  bindAssets(p);
}
function eventsHtml(p){
  if(!p.analysis.events.length)return '<div class="empty"><b>لا أحداث بعد</b>حلّل مصدر الحلقة لاستخراج خط الأحداث.</div>';
  return `<div class="grid g2">${p.analysis.events.map(ev=>`
   <div class="scene-card"><div class="row"><span class="badge">${ev.order}</span>
   ${ev.start!=null?`<span class="badge grey">${fmtTime(ev.start)}</span>`:""}
   <span class="badge ${ev.importance>=4?"orange":"grey"}">أهمية ${ev.importance}/5</span>
   ${ev.character?`<span class="badge">${esc(ev.character)}</span>`:""}
   <span class="grow"></span><button class="btn sm danger" data-del-ev="${ev.id}">حذف</button></div>
   <input type="text" data-ev-title="${ev.id}" value="${esc(ev.title)}" style="margin:10px 0 8px;font-weight:800">
   <textarea rows="3" data-ev-desc="${ev.id}">${esc(ev.desc)}</textarea>
   <div class="muted small" style="margin-top:6px">المصدر: ${esc(ev.source)}</div></div>`).join("")}</div>
   <div class="row" style="margin-top:12px"><button class="btn sm" id="evAdd">${icon("plus")} حدث يدوي</button>
   <button class="btn sm primary" id="evSave">حفظ التعديلات</button></div>`;
}
function bindEvents(p){
  $$("[data-del-ev]").forEach(b=>b.onclick=()=>{p.analysis.events=p.analysis.events.filter(e=>e.id!==b.dataset.delEv);p.analysis.events.forEach((e,i)=>e.order=i+1);save(true);$("#anEvents").innerHTML=eventsHtml(p);bindEvents(p)});
  const add=$("#evAdd"),sv=$("#evSave");
  if(add)add.onclick=()=>{p.analysis.events.push({id:uid(),order:p.analysis.events.length+1,start:null,end:null,title:"حدث جديد",desc:"",character:"",importance:3,source:"أدخله المستخدم يدوياً"});save(true);$("#anEvents").innerHTML=eventsHtml(p);bindEvents(p)};
  if(sv)sv.onclick=()=>{p.analysis.events.forEach(ev=>{
    const ti=document.querySelector(`[data-ev-title="${ev.id}"]`),de=document.querySelector(`[data-ev-desc="${ev.id}"]`);
    if(ti)ev.title=ti.value;if(de)ev.desc=de.value;});
    save(true);toast("تم حفظ الأحداث","ok")};
}
function assetsHtml(assets){
  if(!assets.length)return '<div class="empty"><b>لا أصول بعد</b>ارفع فيديو مرخصاً أو صوراً أو موسيقى لمشروعك.</div>';
  return `<table class="tbl"><thead><tr><th>الملف</th><th>النوع</th><th>الحجم</th><th>المدة</th><th>الحقوق</th><th></th></tr></thead><tbody>
  ${assets.map(a=>`<tr><td><strong>${esc(a.name)}</strong><div class="muted small">${esc(a.type)}</div></td>
   <td><span class="badge grey">${esc(a.category)}</span></td><td>${fmtSize(a.size)}</td><td>${a.duration?fmtTime(a.duration):"—"}</td>
   <td class="small muted">${esc(a.rights||"")}</td>
   <td><div class="row"><button class="btn sm" data-asset-dl="${a.id}">تنزيل</button>
   <button class="btn sm" data-asset-ren="${a.id}">تسمية</button>
   <button class="btn sm danger" data-asset-del="${a.id}">حذف</button></div></td></tr>`).join("")}</tbody></table>`;
}
function bindAssets(p){
  $$("[data-asset-dl]").forEach(b=>b.onclick=async()=>{const r=await RX.idbGet(b.dataset.assetDl);if(r)download(r.blob,r.name)});
  $$("[data-asset-del]").forEach(b=>b.onclick=async()=>{if(await confirmBox("حذف الملف؟","سيُحذف من جهازك نهائياً.")){await RX.idbDel(b.dataset.assetDel);viewProject()}});
  $$("[data-asset-ren]").forEach(b=>b.onclick=async()=>{const r=await RX.idbGet(b.dataset.assetRen);if(!r)return;
    const m=modal(`<h3>إعادة تسمية</h3><input type="text" id="arVal" value="${esc(r.name)}"><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" id="arOk">حفظ</button></div>`);
    m.querySelector("#arOk").onclick=async()=>{r.name=m.querySelector("#arVal").value.trim()||r.name;await RX.idbPut(r);closeModal();viewProject()}});
}

/* ---------------- Script Studio ---------------- */
function viewScript(){
  const p=needProject();if(!p)return;
  setTitle(t("script"),"بنية Hook ← Teaser • "+RX.ui.langName(p.lang)+" • "+RX.ui.styleName(p.style));
  const script=p.script;const text=RX.engine.scriptText(script);
  const read=RX.engine.readingMinutes(text,p.lang);
  $("#view").innerHTML=projectBar(p)+`
  <div class="card" style="margin-bottom:16px">
    <div class="row">
      <button class="btn primary" id="scGen">${icon("wand")} توليد النص من التحليل</button>
      <button class="btn" id="scGenAI" ${state.settings.keys.openai?"":"disabled title='يحتاج مفتاح OpenAI في الإعدادات'"}>توليد بمزوّد AI الخارجي</button>
      <span class="badge ${Math.abs(read.minutes-p.targetMin)<=2?"green":"orange"}">مدة القراءة التقديرية: ${read.minutes.toFixed(1)} دقيقة / الهدف ${p.targetMin}</span>
      <span class="badge grey">${read.words} كلمة</span>
      <span class="grow"></span>
      <button class="btn sm" id="scVersion">حفظ نسخة</button>
      <button class="btn sm" id="scVersions">النسخ (${script.versions.length})</button>
    </div>
    <p class="muted small">المحرك المحلي يبني النص من أحداث مصدرك وبيانات الأنمي فقط. التوليد الخارجي يعمل فقط بمفتاحك الخاص في الإعدادات.</p>
    <div class="row" id="tagRow">${["[Excited]","[Whispering]","[Dramatic]","[Serious]","[Fast]","[Pause]","[Emotional]"].map(tag=>`<button class="tab" data-tag="${tag}">${tag}</button>`).join("")}
    <span class="muted small">وسوم أداء صوتي — اضغط لإدراجها في آخر فقرة محررة</span></div>
  </div>
  <div id="scSections">${script.sections.length?script.sections.map((s,i)=>`
    <div class="card" style="margin-bottom:14px">
      <div class="row"><h3 class="grow" style="margin:0">${esc(s.title)}</h3>
      <span class="badge grey">${RX.engine.readingMinutes(s.text,p.lang).words} كلمة</span></div>
      <textarea rows="${Math.max(3,Math.ceil(s.text.length/95))}" data-sec="${i}" style="margin-top:10px">${esc(s.text)}</textarea>
      <div class="row" style="margin-top:10px">
        ${[["rewrite","إعادة صياغة"],["shorten","تقصير"],["expand","توسيع"],["suspense","تشويق أكثر"],["natural","طبيعي أكثر"],["correct","تصحيح"],["dialect","ضبط اللهجة"]].map(([k,label])=>`<button class="btn sm" data-tr="${k}" data-i="${i}">${label}</button>`).join("")}
        <button class="btn sm ghost" data-speak-sec="${i}">${icon("play")} سماع</button>
      </div>
    </div>`).join(""):'<div class="empty"><b>لا نص بعد</b>حلّل الحلقة أولاً ثم اضغط «توليد النص من التحليل».</div>'}
  </div>
  ${script.sections.length?`<div class="row"><button class="btn green" id="scDone">${icon("check")} اعتماد النص والانتقال للصوت</button>
  <button class="btn" id="scDownload">${icon("download")} تنزيل النص .txt</button></div>`:""}`;
  let lastFocus=null;
  $$("textarea[data-sec]").forEach(ta=>{
    ta.onfocus=()=>lastFocus=ta;
    ta.oninput=()=>{script.sections[+ta.dataset.sec].text=ta.value;p.updatedAt=Date.now();save()};
  });
  $$("[data-tag]").forEach(b=>b.onclick=()=>{
    const ta=lastFocus||document.querySelector("textarea[data-sec]");
    if(!ta){toast("ولّد النص أولاً","err");return}
    const pos=ta.selectionStart||ta.value.length;
    ta.value=ta.value.slice(0,pos)+" "+b.dataset.tag+" "+ta.value.slice(pos);
    ta.dispatchEvent(new Event("input"));ta.focus();
  });
  $$("[data-tr]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i;const ta=document.querySelector(`textarea[data-sec="${i}"]`);
    ta.value=RX.engine.transform(ta.value,b.dataset.tr,p.lang);
    script.sections[i].text=ta.value;save(true);toast("تم التحويل — راجع النص قبل الاعتماد","ok");
  });
  $$("[data-speak-sec]").forEach(b=>b.onclick=()=>{
    try{RX.voice.speak(script.sections[+b.dataset.speakSec].text,{lang:p.lang,speed:state.settings.voice.speed,pitch:state.settings.voice.pitch})}
    catch(e){toast(e.message,"err")}
  });
  $("#scGen").onclick=()=>{
    if(!p.analysis.events.length&&!p.anime.synopsis){toast("حلّل الحلقة أولاً من صفحة المشروع","err");return}
    script.sections=RX.engine.generateScript(p);p.updatedAt=Date.now();save(true);viewScript();
    toast("تم توليد النص من مصدرك","ok");
  };
  const aiBtn=$("#scGenAI");
  if(aiBtn)aiBtn.onclick=async()=>{
    aiBtn.disabled=true;aiBtn.textContent="جارٍ التوليد…";
    try{
      const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",
        headers:{"Content-Type":"application/json",Authorization:"Bearer "+state.settings.keys.openai},
        body:JSON.stringify({model:state.settings.keys.openaiModel||"gpt-4o-mini",messages:[
          {role:"system",content:"أنت كاتب ملخصات أنمي عربي محترف. اكتب فقط من الأحداث المقدمة، لا تخترع أحداثاً."},
          {role:"user",content:"الأنمي: "+p.anime.title+" الحلقة "+p.episode+" اللغة: "+RX.ui.langName(p.lang)+" الأسلوب: "+RX.ui.styleName(p.style)+" الهدف "+p.targetMin+" دقائق.\nالأحداث:\n"+p.analysis.events.map(e=>e.order+". "+e.desc).join("\n")+"\nاكتب نصاً ببنية: HOOK, INTRODUCTION, MAIN STORY, CHARACTER DEVELOPMENT, IMPORTANT MOMENTS, CLIMAX, ENDING, NEXT EPISODE TEASER مع عناوين الأقسام."}]})});
      if(!r.ok)throw new Error("OpenAI HTTP "+r.status);
      const j=await r.json();const txt=j.choices[0].message.content;
      script.sections=[{key:"ai",title:"نص مولّد بمزوّد AI الخارجي",text:txt}];
      save(true);viewScript();toast("تم التوليد بالمزوّد الخارجي","ok");
    }catch(e){toast("فشل المزوّد الخارجي: "+e.message,"err");aiBtn.disabled=false;aiBtn.textContent="توليد بمزوّد AI الخارجي"}
  };
  $("#scVersion").onclick=()=>{
    script.versions.unshift({id:uid(),at:Date.now(),sections:JSON.parse(JSON.stringify(script.sections))});
    save(true);toast("حُفظت نسخة ("+script.versions.length+")","ok");viewScript();
  };
  $("#scVersions").onclick=()=>{
    const m=modal(`<h3>نسخ النص</h3>${script.versions.length?script.versions.map((v,i)=>`
      <div class="check" style="margin-bottom:8px"><span class="grow">نسخة ${script.versions.length-i} — ${new Date(v.at).toLocaleString("ar-EG")}
      <span class="muted small" style="display:block">${RX.engine.readingMinutes(RX.engine.scriptText(v),p.lang).words} كلمة</span></span>
      <button class="btn sm" data-restore="${v.id}">استعادة</button></div>`).join(""):'<p class="muted">لا نسخ محفوظة بعد.</p>'}
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" onclick="RX.closeModal()">إغلاق</button></div>`);
    m.querySelectorAll("[data-restore]").forEach(b=>b.onclick=()=>{
      const v=script.versions.find(x=>x.id===b.dataset.restore);
      script.sections=JSON.parse(JSON.stringify(v.sections));save(true);closeModal();viewScript();toast("تمت الاستعادة","ok");
    });
  };
  const done=$("#scDone");
  if(done)done.onclick=()=>{p.checklist.script=true;p.updatedAt=Date.now();save(true);RX.ui.go("voice")};
  const dl=$("#scDownload");
  if(dl)dl.onclick=()=>download(new Blob([text],{type:"text/plain;charset=utf-8"}),p.anime.title+"-ep"+p.episode+"-script.txt");
}

/* ---------------- Voice Studio ---------------- */
let micRec=null,voicePeaks=null;
async function viewVoice(){
  const p=needProject();if(!p)return;
  setTitle(t("voice"),"صوتك أو AI — معالجة ومزامنة داخل المتصفح");
  const text=RX.engine.scriptText(p.script);
  const sentences=RX.engine.splitSentences(text.replace(/\[[^\]]+\]/g," "));
  $("#view").innerHTML=projectBar(p)+`
  <div class="grid g2">
    <div class="card"><h3>تسجيلك الصوتي</h3>
      <p class="muted small">ارفع MP3/WAV/M4A أو سجّل بالميكروفون. المعالجة تتم على جهازك.</p>
      <div class="row">
        <button class="btn primary" id="vUpload">${icon("upload")} رفع تسجيل</button>
        <button class="btn" id="vRecord">${icon("mic")} تسجيل بالميكروفون</button>
        <button class="btn danger" id="vStopRec" disabled>إيقاف التسجيل</button>
      </div>
      <div id="vInfo" style="margin-top:14px">${p.voice.assetId?`<span class="badge green">يوجد تسجيل مرتبط</span> <span class="muted small">المدة ${fmtTime(p.voice.duration||0)} • ${esc(p.voice.type||"")}</span>`:'<span class="muted small">لا تسجيل مرتبط بعد.</span>'}</div>
      <div class="wave" id="vWave" style="margin-top:12px">${(voicePeaks||Array(72).fill(0.08)).map(v=>`<i style="height:${Math.round(v*100)}%"></i>`).join("")}</div>
      <audio id="vAudio" controls style="width:100%;margin-top:12px"></audio>
      <div class="grid g2" style="margin-top:14px">
        <label class="f"><span>قص البداية (ثانية)</span><input type="number" id="vTrimS" min="0" step="0.1" value="0"></label>
        <label class="f"><span>قص النهاية عند (ثانية، 0 = للنهاية)</span><input type="number" id="vTrimE" min="0" step="0.1" value="0"></label>
      </div>
      <div class="row">
        <label class="small"><input type="checkbox" id="vSilence" checked> إزالة الصمت الطويل من الطرفين</label>
        <label class="small"><input type="checkbox" id="vNorm" checked> توحيد مستوى الصوت</label>
        <label class="small"><input type="checkbox" id="vDenoise"> تقليل ضوضاء أساسي</label>
      </div>
      <div class="row" style="margin-top:12px">
        <button class="btn" id="vProcess">معالجة وحفظ كنسخة نهائية</button>
        <button class="btn ghost" id="vAnalyze">اكتشاف الصمت والأخطاء</button>
      </div>
      <div id="vReport" class="muted small" style="margin-top:10px;line-height:1.9"></div>
    </div>
    <div class="card"><h3>صوت AI</h3>
      <p class="muted small">المعاينة الفورية بنطق جهازك (الجودة حسب أصوات الجهاز). الإنتاج الاحترافي عبر مزوّد مثل ElevenLabs بمفتاحك في الإعدادات.</p>
      <div class="grid g2">
        <label class="f"><span>السرعة <b id="vSpeedVal">${state.settings.voice.speed}</b></span>
        <input type="range" id="vSpeed" min="0.5" max="1.8" step="0.05" value="${state.settings.voice.speed}" style="width:100%"></label>
        <label class="f"><span>النبرة <b id="vPitchVal">${state.settings.voice.pitch}</b></span>
        <input type="range" id="vPitch" min="0.5" max="1.6" step="0.05" value="${state.settings.voice.pitch}" style="width:100%"></label>
      </div>
      <div class="row">
        <button class="btn primary" id="vSpeakAll">${icon("play")} معاينة النص كاملاً</button>
        <button class="btn" id="vSpeakStop">إيقاف</button>
        <button class="btn" id="vProvider" ${state.settings.keys.elevenlabs?"":"disabled title='يحتاج مفتاح ElevenLabs في الإعدادات'"}>توليد بمزوّد خارجي وتنزيل</button>
      </div>
      <h3 style="margin-top:20px">فقرات النص (${sentences.length} جملة)</h3>
      <div style="max-height:300px;overflow:auto;display:flex;flex-direction:column;gap:7px">
      ${sentences.slice(0,60).map((s,i)=>`<div class="check"><span class="badge grey">${i+1}</span><span class="grow small">${esc(s.slice(0,110))}</span>
        <button class="btn sm ghost" data-speak-i="${i}">${icon("play")}</button></div>`).join("")||'<p class="muted small">لا نص بعد — ولّد النص أولاً.</p>'}
      </div>
      <div class="row" style="margin-top:16px"><button class="btn green" id="vDone">${icon("check")} اعتماد الصوت والانتقال للمشاهد</button></div>
      <p class="muted small">لا نستنسخ أصوات أشخاص حقيقيين دون موافقة. صوتك يبقى على جهازك.</p>
    </div>
  </div>`;
  const audio=$("#vAudio");
  async function attachAudio(){
    if(!p.voice.assetId)return;
    const rec=await RX.idbGet(p.voice.assetId);
    if(rec&&rec.blob){audio.src=URL.createObjectURL(rec.blob);
      try{const buf=await RX.voice.decode(rec.blob);voicePeaks=RX.voice.waveformPeaks(buf);
        $("#vWave").innerHTML=voicePeaks.map(v=>`<i style="height:${Math.round(v*100)}%"></i>`).join("");
      }catch(e){}
    }
  }
  attachAudio();
  async function setVoice(blob,name,type){
    const file=blob instanceof File?blob:new File([blob],name,{type:blob.type||"audio/wav"});
    const rec=await RX.addAsset(p.id,file,"audio","تسجيل المستخدم");
    p.voice={assetId:rec.id,duration:rec.duration,type:type||file.type,markers:p.voice.markers||[]};
    p.updatedAt=Date.now();save(true);toast("تم ربط التسجيل ("+fmtTime(rec.duration)+")","ok");viewVoice();
  }
  $("#vUpload").onclick=async()=>{const f=await pickFile("audio/*,.mp3,.wav,.m4a");if(f)setVoice(f,f.name,"رفع")};
  $("#vRecord").onclick=async()=>{
    try{micRec=await RX.voice.recordMic();micRec.start();
      $("#vRecord").disabled=true;$("#vStopRec").disabled=false;toast("جارٍ التسجيل… تحدث الآن");
    }catch(e){toast("تعذر الوصول للميكروفون: "+e.message,"err")}
  };
  $("#vStopRec").onclick=async()=>{if(!micRec)return;const blob=await micRec.stop();micRec=null;setVoice(blob,"recording.webm","ميكروفون")};
  $("#vAnalyze").onclick=async()=>{
    if(!p.voice.assetId){toast("ارفع أو سجّل صوتاً أولاً","err");return}
    const rec=await RX.idbGet(p.voice.assetId);const buf=await RX.voice.decode(rec.blob);
    const sil=RX.voice.silenceRanges(buf);
    let peak=0;const ch=buf.getChannelData(0);for(let i=0;i<ch.length;i+=30)peak=Math.max(peak,Math.abs(ch[i]));
    $("#vReport").innerHTML=`المدة ${fmtTime(buf.duration)} • أعلى مستوى ${(peak*100).toFixed(0)}% ${peak>0.98?'<span class="orange-t">(تشويش محتمل — الصوت مرتفع جداً)</span>':peak<0.25?'<span class="orange-t">(الصوت منخفض — فعّل توحيد المستوى)</span>':'<span class="green-t">(مستوى جيد)</span>'}<br>
    فترات صمت طويلة: ${sil.length?sil.map(s=>fmtTime(s.start)+"–"+fmtTime(s.end)).join("، "):"لا توجد"}`;
  };
  $("#vProcess").onclick=async()=>{
    if(!p.voice.assetId){toast("ارفع أو سجّل صوتاً أولاً","err");return}
    const btn=$("#vProcess");btn.disabled=true;btn.textContent="جارٍ المعالجة…";
    try{
      const rec=await RX.idbGet(p.voice.assetId);
      const out=await RX.voice.renderProcessed(rec.blob,{
        trimStart:+$("#vTrimS").value||0,trimEnd:+$("#vTrimE").value||0,
        removeSilence:$("#vSilence").checked,normalize:$("#vNorm").checked,denoise:$("#vDenoise").checked});
      await setVoice(out.wav,"voice-processed.wav","معالَج");
    }catch(e){toast("فشلت المعالجة: "+e.message,"err");btn.disabled=false;btn.textContent="معالجة وحفظ كنسخة نهائية"}
  };
  $("#vSpeed").oninput=e=>{state.settings.voice.speed=+e.target.value;$("#vSpeedVal").textContent=e.target.value;save()};
  $("#vPitch").oninput=e=>{state.settings.voice.pitch=+e.target.value;$("#vPitchVal").textContent=e.target.value;save()};
  $("#vSpeakAll").onclick=()=>{try{RX.voice.speak(text,{lang:p.lang,speed:state.settings.voice.speed,pitch:state.settings.voice.pitch});toast("جارٍ النطق بنطق الجهاز")}catch(e){toast(e.message,"err")}};
  $("#vSpeakStop").onclick=()=>RX.voice.stopSpeak();
  $$("[data-speak-i]").forEach(b=>b.onclick=()=>{try{RX.voice.speak(sentences[+b.dataset.speakI],{lang:p.lang,speed:state.settings.voice.speed,pitch:state.settings.voice.pitch})}catch(e){toast(e.message,"err")}});
  const prov=$("#vProvider");
  if(prov)prov.onclick=async()=>{
    prov.disabled=true;prov.textContent="جارٍ التوليد…";
    try{
      const blob=await RX.voice.providerTTS(text.slice(0,2400),state.settings.keys.elevenlabs,state.settings.keys.elevenlabsVoice);
      await setVoice(blob,"ai-voice.mp3","مزوّد خارجي");
    }catch(e){toast("فشل المزوّد: "+e.message,"err");prov.disabled=false;prov.textContent="توليد بمزوّد خارجي وتنزيل"}
  };
  $("#vDone").onclick=()=>{p.checklist.voice=true;p.updatedAt=Date.now();save(true);RX.ui.go("scenes")};
}
RX.views.project=viewProject;RX.views.script=viewScript;RX.views.voice=viewVoice;
RX.studio={checklistHtml};
})();
