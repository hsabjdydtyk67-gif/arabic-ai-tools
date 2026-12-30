/* RECAP X STUDIO — scenes, editor, thumbnail, export, AI tools, settings */
(function(){
"use strict";
const {$,$$,esc,uid,fmtTime,fmtSize,icon,t,state,save,project,toast,modal,closeModal,confirmBox,download,pickFile}=RX;
const {needProject,projectBar,setTitle}=RX.ui;

/* ---------- Scene Studio + Auto Editor core ---------- */
function buildScenes(p){
  const paras=[];
  (p.script.sections||[]).forEach(s=>{
    RX.engine.splitSentences(s.text.replace(/\[[^\]]+\]/g," ")).forEach(sent=>paras.push({section:s.title,text:sent}));
  });
  const read=RX.engine.readingMinutes(RX.engine.scriptText(p.script),p.lang);
  const totalSec=p.voice.duration&&p.voice.duration>10?p.voice.duration:Math.max(20,read.minutes*60);
  const per=paras.length?totalSec/paras.length:5;
  const cameras=["zoom-in","pan","zoom-out","static"];
  const transitions=["fade","cut","fade","slide"];
  p.scenes=paras.map((para,i)=>({
    id:uid(),number:i+1,section:para.section,text:para.text,
    visual:para.text.slice(0,64),duration:Math.max(1.2,Math.round(per*10)/10),
    camera:cameras[i%cameras.length],transition:transitions[i%transitions.length],
    source:"بطاقة عنوان أصلية + غلاف الأنمي",assetId:null,approved:false,edited:false,template:p.editor.template
  }));
  buildSubtitles(p);
  return p.scenes;
}
function buildSubtitles(p){
  let acc=0;p.subtitles=(p.scenes||[]).map(s=>{
    const sub={id:uid(),start:Math.round(acc*10)/10,end:Math.round((acc+(s.duration||5))*10)/10,text:s.text};
    acc+=s.duration||5;return sub;
  });
}
async function viewScenes(){
  const p=needProject();if(!p)return;
  setTitle(t("scenes"),p.scenes.length+" مشهد • المدة الكلية "+fmtTime(RX.editor.totalDuration(p)));
  const assets=(await RX.idbAll(p.id)).filter(a=>a.type.startsWith("image")||a.type.startsWith("video"));
  $("#view").innerHTML=projectBar(p)+`
  <div class="card" style="margin-bottom:16px"><div class="row">
    <button class="btn primary" id="scAuto">${icon("wand")} AUTO EDIT — بناء المشاهد من النص</button>
    <button class="btn" id="scRebuild">REBUILD TIMELINE</button>
    <span class="muted small">كل فقرة من النص تصبح مشهداً بمدة متناسبة مع الصوت أو مدة القراءة، مع كاميرا وانتقال وترجمة تلقائية.</span>
  </div></div>
  <div id="sceneList">${p.scenes.length?`<div class="grid g2">${p.scenes.map((s,i)=>`
    <div class="scene-card">
      <div class="row"><span class="badge">مشهد ${s.number}</span><span class="badge grey">${esc(s.section||"")}</span>
      <span class="badge ${s.approved?"green":"orange"}">${s.approved?"معتمد":"بانتظار المراجعة"}</span><span class="grow"></span>
      <button class="btn sm ghost" data-sc-up="${i}" ${i===0?"disabled":""}>↑</button>
      <button class="btn sm ghost" data-sc-down="${i}" ${i===p.scenes.length-1?"disabled":""}>↓</button></div>
      <p class="small" style="line-height:1.9">${esc(s.text)}</p>
      <label class="f"><span>الوصف البصري (يظهر على الشاشة)</span><input type="text" data-sc-visual="${i}" value="${esc(s.visual)}"></label>
      <div class="grid g3">
        <label class="f"><span>المدة (ث)</span><input type="number" data-sc-dur="${i}" min="0.5" step="0.1" value="${s.duration}"></label>
        <label class="f"><span>الكاميرا</span><select data-sc-cam="${i}">
          ${[["zoom-in","تقريب"],["zoom-out","إبعاد"],["pan","تحريك"],["static","ثابتة"]].map(([v,l])=>`<option value="${v}" ${s.camera===v?"selected":""}>${l}</option>`).join("")}</select></label>
        <label class="f"><span>الانتقال</span><select data-sc-tr="${i}">
          ${[["fade","تلاشي"],["cut","قطع"],["slide","انزلاق"]].map(([v,l])=>`<option value="${v}" ${s.transition===v?"selected":""}>${l}</option>`).join("")}</select></label>
      </div>
      <label class="f"><span>مصدر المشهد</span><select data-sc-asset="${i}">
        <option value="">بطاقة عنوان أصلية + غلاف الأنمي</option>
        ${assets.map(a=>`<option value="${a.id}" ${s.assetId===a.id?"selected":""}>${esc(a.name)} (${esc(a.category)})</option>`).join("")}
      </select></label>
      <div class="row">
        <button class="btn sm" data-sc-upload="${i}">${icon("upload")} REPLACE CLIP — رفع بديل</button>
        <button class="btn sm ${s.approved?"green":""}" data-sc-approve="${i}">${s.approved?"✓ معتمد":"اعتماد المشهد"}</button>
        <button class="btn sm danger" data-sc-del="${i}">حذف</button>
      </div>
      <div class="muted small" style="margin-top:8px">المصدر: ${esc(s.source||"")} • حالة المونتاج: ${s.edited?"معدّل يدوياً":"تلقائي"}</div>
    </div>`).join("")}</div>`
  :'<div class="empty"><b>لا مشاهد بعد</b>ولّد النص أولاً ثم اضغط AUTO EDIT.</div>'}
  </div>
  ${p.scenes.length?`<div class="row" style="margin-top:16px">
    <button class="btn green" id="scDone">${icon("check")} اعتماد المشاهد والانتقال للمونتاج</button>
    <button class="btn" data-nav="editor">فتح محرر الفيديو</button></div>`:""}`;
  const rebuild=()=>{
    if(!p.script.sections.length){toast("ولّد النص أولاً من استوديو النص","err");return}
    buildScenes(p);p.updatedAt=Date.now();save(true);viewScenes();
    toast("تم بناء "+p.scenes.length+" مشهداً وترجمة متزامنة","ok");
  };
  $("#scAuto").onclick=rebuild;$("#scRebuild").onclick=rebuild;
  const bind=(sel,fn)=>$$(sel).forEach(el=>el.onchange=()=>fn(el));
  bind("[data-sc-visual]",el=>{p.scenes[+el.dataset.scVisual].visual=el.value;p.scenes[+el.dataset.scVisual].edited=true;save()});
  bind("[data-sc-dur]",el=>{p.scenes[+el.dataset.scDur].duration=Math.max(0.5,+el.value||5);buildSubtitles(p);save()});
  bind("[data-sc-cam]",el=>{p.scenes[+el.dataset.scCam].camera=el.value;save()});
  bind("[data-sc-tr]",el=>{p.scenes[+el.dataset.scTr].transition=el.value;save()});
  bind("[data-sc-asset]",el=>{const s=p.scenes[+el.dataset.scAsset];s.assetId=el.value||null;s._img=null;s._video=null;s.source=el.value?"ملف رفعه المستخدم (مرخص من قبله)":"بطاقة عنوان أصلية + غلاف الأنمي";save(true);toast("تم ربط مصدر المشهد","ok")});
  $$("[data-sc-approve]").forEach(b=>b.onclick=()=>{const s=p.scenes[+b.dataset.scApprove];s.approved=!s.approved;save(true);viewScenes()});
  $$("[data-sc-del]").forEach(b=>b.onclick=()=>{p.scenes.splice(+b.dataset.scDel,1);p.scenes.forEach((s,i)=>s.number=i+1);buildSubtitles(p);save(true);viewScenes()});
  $$("[data-sc-up]").forEach(b=>b.onclick=()=>{const i=+b.dataset.scUp;[p.scenes[i-1],p.scenes[i]]=[p.scenes[i],p.scenes[i-1]];p.scenes.forEach((s,j)=>s.number=j+1);buildSubtitles(p);save(true);viewScenes()});
  $$("[data-sc-down]").forEach(b=>b.onclick=()=>{const i=+b.dataset.scDown;[p.scenes[i+1],p.scenes[i]]=[p.scenes[i],p.scenes[i+1]];p.scenes.forEach((s,j)=>s.number=j+1);buildSubtitles(p);save(true);viewScenes()});
  $$("[data-sc-upload]").forEach(b=>b.onclick=async()=>{
    const f=await pickFile("video/*,image/*");if(!f)return;
    const rec=await RX.addAsset(p.id,f,f.type.startsWith("video")?"video":"image","رفعه المستخدم — مسؤول عن حقوقه");
    const s=p.scenes[+b.dataset.scUpload];s.assetId=rec.id;s._img=null;s._video=null;s.source="ملف رفعه المستخدم: "+f.name;s.edited=true;
    save(true);viewScenes();toast("تم استبدال المشهد","ok");
  });
  const done=$("#scDone");
  if(done)done.onclick=()=>{p.checklist.scenes=true;p.updatedAt=Date.now();save(true);RX.ui.go("editor")};
}

/* ---------- Video Editor ---------- */
let ed={playing:false,t:0,raf:null,sel:0,zoom:1,undo:[],redo:[],audio:null};
function edSnapshot(p){ed.undo.push(JSON.stringify(p.scenes));if(ed.undo.length>30)ed.undo.shift();ed.redo=[]}
async function viewEditor(){
  const p=needProject();if(!p)return;
  setTitle(t("editor"),"Preview • Timeline • ترجمة • مؤثرات — حفظ تلقائي");
  if(!p.scenes.length){
    $("#view").innerHTML=projectBar(p)+`<div class="empty"><b>لا مشاهد للمونتاج</b>ابنِ المشاهد من النص أولاً.
    <div style="margin-top:12px"><button class="btn primary" data-nav="scenes">استوديو المشاهد</button></div></div>`;return;
  }
  await RX.editor.prepareScenes(p);
  const total=RX.editor.totalDuration(p);
  $("#view").innerHTML=projectBar(p)+`
  <div class="monitor-wrap"><canvas id="mon" width="960" height="540"></canvas>
    <div class="transport">
      <button class="icon-btn" id="edPlay" aria-label="تشغيل">${icon("play")}</button>
      <button class="btn sm" id="edPrev">المشهد السابق</button>
      <button class="btn sm" id="edNext">المشهد التالي</button>
      <span class="badge grey" id="edClock">0:00 / ${fmtTime(total)}</span>
      <input type="range" id="edSeek" min="0" max="${total}" step="0.05" value="0" class="grow" style="min-width:140px">
      <label class="small">الصوت <input type="range" id="edVol" min="0" max="1" step="0.05" value="${p.editor.volume}" style="width:90px;vertical-align:middle"></label>
      <button class="btn sm" id="edUndo">تراجع</button><button class="btn sm" id="edRedo">إعادة</button>
      <button class="btn sm" id="edFull">ملء الشاشة</button>
    </div></div>
  <div class="row" style="margin:14px 0">
    <label class="small">القالب <select id="edTemplate" style="width:auto;display:inline-block">
      ${Object.keys(RX.editor.TEMPLATES).map(k=>`<option value="${k}" ${p.editor.template===k?"selected":""}>${k}</option>`).join("")}</select></label>
    <label class="small">الأبعاد <select id="edAspect" style="width:auto;display:inline-block">
      ${["16:9","9:16","1:1"].map(a=>`<option ${p.editor.aspect===a?"selected":""}>${a}</option>`).join("")}</select></label>
    <label class="small"><input type="checkbox" id="edFadeIn" ${p.editor.fadeIn?"checked":""}> Fade In</label>
    <label class="small"><input type="checkbox" id="edFadeOut" ${p.editor.fadeOut?"checked":""}> Fade Out</label>
    <label class="small">Zoom Timeline <input type="range" id="edZoom" min="1" max="3" step="0.25" value="${ed.zoom}" style="width:100px;vertical-align:middle"></label>
    <span class="grow"></span>
    <button class="btn sm" id="edAuto">${icon("wand")} AI AUTO EDIT</button>
    <button class="btn sm primary" data-nav="export">التصدير</button>
  </div>
  <div class="timeline" id="edTimeline"></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>المشهد المحدد</h3><div id="edSel"></div></div>
    <div class="card"><h3>الترجمة — Subtitle Studio</h3>
      <div class="row" style="margin-bottom:10px">
        <label class="small">الحجم <input type="range" id="subSize" min="0.03" max="0.07" step="0.005" value="${p.editor.subSize||0.042}" style="width:90px;vertical-align:middle"></label>
        <label class="small">اللون <input type="color" id="subColor" value="${p.editor.subColor||"#FFFFFF"}"></label>
        <label class="small">الخلفية <input type="range" id="subBg" min="0" max="1" step="0.1" value="${p.editor.subBg??0.62}" style="width:80px;vertical-align:middle"></label>
        <button class="btn sm" id="subSrt">${icon("download")} SRT</button>
        <button class="btn sm" id="subVtt">${icon("download")} VTT</button>
        <button class="btn sm" id="subImport">${icon("upload")} استيراد</button>
      </div>
      <div style="max-height:280px;overflow:auto;display:flex;flex-direction:column;gap:7px" id="subList">
      ${p.subtitles.map((s,i)=>`<div class="check"><span class="badge grey">${fmtTime(s.start)}</span>
        <input type="text" class="grow" data-sub-text="${i}" value="${esc(s.text)}" style="min-height:38px">
        <input type="number" data-sub-start="${i}" value="${s.start}" step="0.1" min="0" style="width:76px;min-height:38px" title="البداية">
        <input type="number" data-sub-end="${i}" value="${s.end}" step="0.1" min="0" style="width:76px;min-height:38px" title="النهاية"></div>`).join("")}
      </div></div>
  </div>
  <div class="card" style="margin-top:16px"><h3>المقدمة والنهاية</h3>
    <div class="grid g3">
      <label class="f"><span>اسم القناة (Intro)</span><input type="text" id="introCh" value="${esc(p.intro.channel||"")}" placeholder="قناتي لملخصات الأنمي"></label>
      <label class="f"><span>أسلوب المقدمة</span><select id="introStyle">${["cinematic","violet","ember","ocean","forest"].map(s=>`<option ${p.intro.style===s?"selected":""}>${s}</option>`).join("")}</select></label>
      <label class="f"><span>نص النهاية (Outro)</span><input type="text" id="outroText" value="${esc(p.outro.text||"")}" placeholder="اشترك وفعّل الجرس"></label>
    </div>
    <p class="muted small">تُدمج المقدمة والنهاية كبطاقتين بصريتين في بداية ونهاية التصدير عند تفعيلهما من مركز التصدير.</p>
  </div>`;
  const canvas=$("#mon"),ctx=canvas.getContext("2d");
  function dims(){return p.editor.aspect==="9:16"?[540,960]:p.editor.aspect==="1:1"?[720,720]:[960,540]}
  function draw(){
    const [W,H]=dims();if(canvas.width!==W){canvas.width=W;canvas.height=H}
    const at=RX.editor.sceneAt(p,ed.t);
    if(at)RX.editor.drawFrame(ctx,W,H,p,at.scene,at.progress,{subtitle:RX.editor.subtitleAt(p,ed.t),totalProgress:ed.t/total,
      subSize:p.editor.subSize,subColor:p.editor.subColor,subBg:p.editor.subBg});
    $("#edClock").textContent=fmtTime(ed.t)+" / "+fmtTime(total);
    const seek=$("#edSeek");if(document.activeElement!==seek)seek.value=ed.t;
    const ph=$("#playhead");if(ph)ph.style.insetInlineStart=(ed.t/total*100)+"%";
  }
  function renderTimeline(){
    const lane=(label,cls,items)=>`<div class="track"><span class="track-label">${label}</span>
      <div class="track-lane" style="min-width:${560*ed.zoom}px">${items}<span class="playhead" id="playhead" style="inset-inline-start:${ed.t/total*100}%"></span></div></div>`;
    let acc=0;const sceneClips=p.scenes.map((s,i)=>{const left=acc/total*100,w=(s.duration||5)/total*100;acc+=s.duration||5;
      return `<span class="clip ${ed.sel===i?"sel":""}" data-clip="${i}" style="inset-inline-start:${left}%;width:${w}%">${s.number}. ${esc((s.visual||"").slice(0,26))}</span>`}).join("");
    acc=0;const subClips=p.subtitles.map(s=>`<span class="clip sub" style="inset-inline-start:${s.start/total*100}%;width:${Math.max(1,(s.end-s.start)/total*100)}%">${esc(s.text.slice(0,20))}</span>`).join("");
    $("#edTimeline").innerHTML=
      lane("المشاهد","",sceneClips)+
      lane("الصوت","",`<span class="clip audio" style="inset-inline-start:0;width:100%">${p.voice.assetId?"سرد صوتي مرتبط — "+fmtTime(p.voice.duration||0):"لا صوت مرتبط — أضفه من استوديو الصوت"}</span>`)+
      lane("الترجمة","",subClips)+
      lane("المؤثرات","",p.scenes.map((s,i)=>{const left=p.scenes.slice(0,i).reduce((a,x)=>a+(x.duration||5),0)/total*100;
        return i?`<span class="clip fx" style="inset-inline-start:${left}%;width:2.2%">${esc(s.transition)}</span>`:""}).join(""));
    $$("[data-clip]").forEach(c=>c.onclick=()=>{ed.sel=+c.dataset.clip;ed.t=p.scenes.slice(0,ed.sel).reduce((a,x)=>a+(x.duration||5),0);renderTimeline();renderSel();draw()});
  }
  function renderSel(){
    const s=p.scenes[ed.sel];if(!s){$("#edSel").innerHTML="";return}
    $("#edSel").innerHTML=`
      <p class="small muted">مشهد ${s.number} • ${esc(s.section||"")}</p>
      <label class="f"><span>النص البصري</span><input type="text" id="selVisual" value="${esc(s.visual)}"></label>
      <div class="grid g2">
        <label class="f"><span>المدة (ث)</span><input type="number" id="selDur" min="0.5" step="0.1" value="${s.duration}"></label>
        <label class="f"><span>الكاميرا</span><select id="selCam">${[["zoom-in","تقريب"],["zoom-out","إبعاد"],["pan","تحريك"],["static","ثابتة"]].map(([v,l])=>`<option value="${v}" ${s.camera===v?"selected":""}>${l}</option>`).join("")}</select></label>
      </div>
      <div class="row">
        <button class="btn sm" id="selSplit">تقسيم المشهد</button>
        <button class="btn sm" id="selRebuild">REBUILD SCENE</button>
        <button class="btn sm" data-nav="scenes">REPLACE CLIP</button>
        <button class="btn sm danger" id="selDel">حذف</button>
      </div>`;
    $("#selVisual").oninput=e=>{s.visual=e.target.value;s.edited=true;save();draw()};
    $("#selDur").onchange=e=>{edSnapshot(p);s.duration=Math.max(0.5,+e.target.value||5);buildSubtitles(p);save(true);viewEditor()};
    $("#selCam").onchange=e=>{s.camera=e.target.value;save();draw()};
    $("#selSplit").onclick=()=>{edSnapshot(p);const half=Math.max(0.5,(s.duration||5)/2);
      const copy=Object.assign({},s,{id:uid(),duration:half});s.duration=half;
      p.scenes.splice(ed.sel+1,0,copy);p.scenes.forEach((x,i)=>x.number=i+1);buildSubtitles(p);save(true);viewEditor()};
    $("#selRebuild").onclick=()=>{s.visual=s.text.slice(0,64);s.camera="zoom-in";s.transition="fade";save(true);viewEditor();toast("أعيد بناء المشهد","ok")};
    $("#selDel").onclick=()=>{edSnapshot(p);p.scenes.splice(ed.sel,1);p.scenes.forEach((x,i)=>x.number=i+1);ed.sel=0;buildSubtitles(p);save(true);viewEditor()};
  }
  async function ensureAudio(){
    if(ed.audio||!p.voice.assetId)return ed.audio;
    const rec=await RX.idbGet(p.voice.assetId);
    if(rec&&rec.blob){ed.audio=new Audio(URL.createObjectURL(rec.blob));ed.audio.volume=p.editor.volume}
    return ed.audio;
  }
  let lastTs=null;
  function tick(ts){
    if(!ed.playing)return;
    if(lastTs!=null)ed.t+=(ts-lastTs)/1000;
    lastTs=ts;
    if(ed.t>=total){ed.t=total;pause();draw();return}
    draw();ed.raf=requestAnimationFrame(tick);
  }
  async function play(){
    ed.playing=true;lastTs=null;$("#edPlay").innerHTML=icon("pause");
    const a=await ensureAudio();
    if(a){a.currentTime=Math.min(ed.t,a.duration||ed.t);a.play().catch(()=>{})}
    p.scenes.forEach(s=>{if(s._video)s._video.play().catch(()=>{})});
    ed.raf=requestAnimationFrame(tick);
  }
  function pause(){
    ed.playing=false;cancelAnimationFrame(ed.raf);
    const b=$("#edPlay");if(b)b.innerHTML=icon("play");
    if(ed.audio)ed.audio.pause();
    p.scenes.forEach(s=>{if(s._video)s._video.pause()});
  }
  $("#edPlay").onclick=()=>ed.playing?pause():play();
  $("#edSeek").oninput=e=>{ed.t=+e.target.value;if(ed.audio)ed.audio.currentTime=ed.t;draw()};
  $("#edPrev").onclick=()=>{ed.sel=Math.max(0,ed.sel-1);ed.t=p.scenes.slice(0,ed.sel).reduce((a,x)=>a+(x.duration||5),0);renderTimeline();renderSel();draw()};
  $("#edNext").onclick=()=>{ed.sel=Math.min(p.scenes.length-1,ed.sel+1);ed.t=p.scenes.slice(0,ed.sel).reduce((a,x)=>a+(x.duration||5),0);renderTimeline();renderSel();draw()};
  $("#edVol").oninput=e=>{p.editor.volume=+e.target.value;if(ed.audio)ed.audio.volume=p.editor.volume;save()};
  $("#edUndo").onclick=()=>{if(!ed.undo.length)return;ed.redo.push(JSON.stringify(p.scenes));p.scenes=JSON.parse(ed.undo.pop());buildSubtitles(p);save(true);viewEditor()};
  $("#edRedo").onclick=()=>{if(!ed.redo.length)return;ed.undo.push(JSON.stringify(p.scenes));p.scenes=JSON.parse(ed.redo.pop());buildSubtitles(p);save(true);viewEditor()};
  $("#edFull").onclick=()=>{const w=canvas.closest(".monitor-wrap");if(w.requestFullscreen)w.requestFullscreen()};
  $("#edTemplate").onchange=e=>{p.editor.template=e.target.value;p.scenes.forEach(s=>s.template=e.target.value);save(true);draw()};
  $("#edAspect").onchange=e=>{p.editor.aspect=e.target.value;save(true);draw()};
  $("#edFadeIn").onchange=e=>{p.editor.fadeIn=e.target.checked;save()};
  $("#edFadeOut").onchange=e=>{p.editor.fadeOut=e.target.checked;save()};
  $("#edZoom").oninput=e=>{ed.zoom=+e.target.value;renderTimeline()};
  $("#edAuto").onclick=()=>{edSnapshot(p);buildScenes(p);p.checklist.editing=true;save(true);viewEditor();toast("اكتمل المونتاج التلقائي — راجع كل مشهد قبل التصدير","ok")};
  $("#subSize").oninput=e=>{p.editor.subSize=+e.target.value;save();draw()};
  $("#subColor").oninput=e=>{p.editor.subColor=e.target.value;save();draw()};
  $("#subBg").oninput=e=>{p.editor.subBg=+e.target.value;save();draw()};
  $$("[data-sub-text]").forEach(el=>el.oninput=()=>{p.subtitles[+el.dataset.subText].text=el.value;save();draw()});
  $$("[data-sub-start]").forEach(el=>el.onchange=()=>{p.subtitles[+el.dataset.subStart].start=+el.value||0;save(true)});
  $$("[data-sub-end]").forEach(el=>el.onchange=()=>{p.subtitles[+el.dataset.subEnd].end=+el.value||0;save(true)});
  const srtTime=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=Math.floor(s%60),ms=Math.round((s%1)*1000);
    return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0")};
  $("#subSrt").onclick=()=>download(new Blob([p.subtitles.map((s,i)=>(i+1)+"\n"+srtTime(s.start)+",000 --> "+srtTime(s.end)+",000\n"+s.text).join("\n\n")],{type:"text/plain;charset=utf-8"}),"subtitles.srt");
  $("#subVtt").onclick=()=>download(new Blob(["WEBVTT\n\n"+p.subtitles.map(s=>srtTime(s.start)+".000 --> "+srtTime(s.end)+".000\n"+s.text).join("\n\n")],{type:"text/vtt;charset=utf-8"}),"subtitles.vtt");
  $("#subImport").onclick=async()=>{const f=await pickFile(".srt,.vtt");if(!f)return;
    const cues=RX.engine.parseSubtitles(await f.text());
    if(cues.length){p.subtitles=cues.map(c=>({id:uid(),start:c.start||0,end:c.end||0,text:c.text}));save(true);viewEditor();toast("استُوردت "+cues.length+" ترجمة","ok")}
    else toast("لم أجد ترجمات صالحة في الملف","err")};
  $("#introCh").oninput=e=>{p.intro.channel=e.target.value;save()};
  $("#introStyle").onchange=e=>{p.intro.style=e.target.value;save()};
  $("#outroText").oninput=e=>{p.outro.text=e.target.value;save()};
  renderTimeline();renderSel();draw();
  p.checklist.editing=true;save();
}

/* ---------- Thumbnail ---------- */
async function viewThumb(){
  const p=needProject();if(!p)return;
  setTitle(t("thumb"),"1280×720 — قوالب أصلية ومعاينة YouTube");
  const th=p.thumbnail;
  $("#view").innerHTML=projectBar(p)+`
  <div class="grid g2">
    <div class="card"><h3>المحرر</h3>
      <label class="f"><span>العنوان الكبير</span><input type="text" id="thTitle" value="${esc(th.title||"")}" placeholder="${esc(p.anime.title)}"></label>
      <label class="f"><span>نص تشويقي</span><input type="text" id="thSub" value="${esc(th.subtitle||"")}" placeholder="ماذا حدث؟!"></label>
      <label class="f"><span>القالب</span><select id="thTpl">${Object.keys(RX.editor.TEMPLATES).map(k=>`<option value="${k}" ${th.template===k?"selected":""}>${k}</option>`).join("")}</select></label>
      <div class="row">
        <button class="btn" id="thBg">${icon("upload")} رفع خلفية</button>
        <button class="btn primary" id="thDownload">${icon("download")} تنزيل PNG 1280×720</button>
      </div>
      <p class="muted small">الخلفية الافتراضية غلاف الأنمي من Kitsu أو تدرّج أصلي. لا تستخدم صوراً محمية دون تصريح في قناتك.</p>
      <h3 style="margin-top:16px">أفكار مقترحة</h3>
      <ul class="muted small" style="line-height:2">${RX.engine.youtubePack(p).thumbIdeas.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>
    </div>
    <div>
      <canvas id="thCanvas" width="1280" height="720" style="width:100%;border-radius:16px;border:1px solid var(--border)"></canvas>
      <h3 style="margin:16px 0 8px">معاينة YouTube</h3>
      <div class="yt-preview"><img id="ytImg" alt="معاينة الصورة المصغرة">
        <div class="yt-t" id="ytTitle"></div>
        <div class="muted small">قناتك • قبل ساعة • معاينة فقط</div></div>
    </div>
  </div>`;
  const canvas=$("#thCanvas");
  async function redraw(){
    await RX.editor.drawThumbnail(canvas,p,th);
    $("#ytImg").src=canvas.toDataURL("image/png");
    $("#ytTitle").textContent=RX.engine.youtubePack(p).titles[0];
  }
  $("#thTitle").oninput=e=>{th.title=e.target.value;save();redraw()};
  $("#thSub").oninput=e=>{th.subtitle=e.target.value;save();redraw()};
  $("#thTpl").onchange=e=>{th.template=e.target.value;save(true);redraw()};
  $("#thBg").onclick=async()=>{const f=await pickFile("image/*");if(!f)return;
    const rec=await RX.addAsset(p.id,f,"thumbnail","رفعها المستخدم");th.bgAssetId=rec.id;save(true);redraw();toast("تم تعيين الخلفية","ok")};
  $("#thDownload").onclick=()=>canvas.toBlob(b=>download(b,"thumbnail-"+p.anime.title.replace(/\s+/g,"-")+"-ep"+p.episode+".png"),"image/png");
  redraw();
}

/* ---------- Export ---------- */
async function viewExport(){
  const p=needProject();if(!p)return;
  setTitle(t("export"),"تصدير حقيقي داخل المتصفح — ملف فيديو فعلي قابل للتنزيل");
  const total=RX.editor.totalDuration(p);
  const ex=state.settings.export;
  $("#view").innerHTML=projectBar(p)+`
  <div class="grid g2">
    <div class="card"><h3>إعدادات التصدير</h3>
      <div class="grid g2">
        <label class="f"><span>الأبعاد</span><select id="exRes">
          ${[["1920x1080","1920×1080 أفقي"],["1280x720","1280×720 أفقي"],["1080x1920","1080×1920 عمودي"],["1080x1080","1080×1080 مربع"]].map(([v,l])=>`<option value="${v}" ${ex.res===v?"selected":""}>${l}</option>`).join("")}</select></label>
        <label class="f"><span>الإطارات FPS</span><select id="exFps">${[24,30,60].map(f=>`<option ${ex.fps===f?"selected":""}>${f}</option>`).join("")}</select></label>
        <label class="f"><span>معدل البت Mbps</span><input type="number" id="exBit" min="1" max="40" value="${ex.bitrate}"></label>
        <label class="f"><span>اسم الملف</span><input type="text" id="exName" value="${esc(p.anime.title.replace(/\s+/g,"-"))}-ep${p.episode}-recap"></label>
      </div>
      <div class="row">
        <label class="small"><input type="checkbox" id="exSfx" checked> مؤثرات انتقال مولّدة</label>
        <span class="badge grey">المدة: ${fmtTime(total)}</span>
        <span class="badge grey">الحجم المتوقع: ~${fmtSize(total*(ex.bitrate*1000000+160000)/8)}</span>
      </div>
      <p class="muted small" style="line-height:1.9">التصدير يتم بزمن حقيقي داخل متصفحك (Canvas + WebAudio + MediaRecorder).
      الصيغة MP4/H.264 إن دعمها متصفحك، وإلا WebM — وستظهر الصيغة الفعلية بعد التصدير بصدق.
      للمشاريع الطويلة جداً يُنصح بخادم FFmpeg (انظر الإعدادات وSETUP).</p>
      <button class="btn green" id="exStart" ${p.scenes.length?"":"disabled"}>${icon("export")} بدء التصدير</button>
      <div id="exStatus" style="margin-top:16px"></div>
    </div>
    <div class="card"><h3>سجل التصدير</h3>
      <div id="exHistory">${p.exports.length?p.exports.map(e=>`
        <div class="check" style="margin-bottom:8px"><span class="grow"><strong>${esc(e.name)}</strong>
        <span class="muted small" style="display:block">${e.width}×${e.height} • ${esc(e.format)} • ${fmtSize(e.size)} • ${fmtTime(e.duration)} • ${new Date(e.at).toLocaleString("ar-EG")}</span></span>
        ${e.assetId?`<button class="btn sm" data-ex-dl="${e.assetId}">تنزيل</button>`:""}</div>`).join("")
      :'<p class="muted">لا تصديرات بعد لهذه الحلقة.</p>'}</div>
      <h3 style="margin-top:18px">مساعد النشر على YouTube</h3>
      <div id="ytPack"></div>
    </div>
  </div>`;
  const pack=RX.engine.youtubePack(p);
  $("#ytPack").innerHTML=`
    <label class="f"><span>عناوين مقترحة</span><select id="ytTitleSel">${pack.titles.map(x=>`<option>${esc(x)}</option>`).join("")}</select></label>
    <label class="f"><span>الوصف والفصول</span><textarea rows="7" id="ytDesc">${esc(pack.description)}</textarea></label>
    <label class="f"><span>الوسوم</span><input type="text" id="ytTags" value="${esc(pack.tags.join(", "))}"></label>
    <label class="f"><span>تعليق مثبت مقترح</span><input type="text" value="${esc(pack.pinned)}"></label>
    <div class="row"><button class="btn sm" id="ytCopy">نسخ الوصف</button>
    <span class="muted small">لا نشر تلقائياً — راجع وانسخ بنفسك، أو اربط YouTube API من الإعدادات.</span></div>`;
  $("#ytCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("#ytDesc").value);toast("نُسخ الوصف","ok")}catch(e){toast("انسخ يدوياً من الحقل","err")}};
  $$("[data-ex-dl]").forEach(b=>b.onclick=async()=>{const r=await RX.idbGet(b.dataset.exDl);if(r)download(r.blob,r.name)});
  $("#exStart").onclick=async()=>{
    const btn=$("#exStart"),status=$("#exStatus");
    ex.res=$("#exRes").value;ex.fps=+$("#exFps").value;ex.bitrate=+$("#exBit").value||8;save(true);
    btn.disabled=true;
    status.innerHTML=`<span class="badge orange">Rendering — جارٍ التصدير بزمن حقيقي…</span>
      <div class="progress" style="margin-top:12px"><i id="exBar" style="width:0%"></i></div>
      <p class="muted small" id="exClock">0:00 / ${fmtTime(total)} — لا تغلق الصفحة أثناء التصدير.</p>`;
    const t0=performance.now();
    try{
      const out=await RX.editor.exportVideo(p,{res:ex.res,fps:ex.fps,bitrate:ex.bitrate,sfx:$("#exSfx").checked},
        (prog,t,tot)=>{const bar=$("#exBar"),clk=$("#exClock");if(bar)bar.style.width=(prog*100)+"%";if(clk)clk.textContent=fmtTime(t)+" / "+fmtTime(tot)+" — لا تغلق الصفحة أثناء التصدير."});
      const name=($("#exName").value.trim()||"recap")+"."+(out.ext||"webm");
      const file=new File([out.blob],name,{type:out.blob.type});
      const rec=await RX.addAsset(p.id,file,"export","فيديو أنتجه المستخدم بـRECAP X STUDIO");
      p.exports.unshift({name,format:out.format,size:out.blob.size,duration:out.duration,width:out.width,height:out.height,at:Date.now(),assetId:rec.id});
      p.checklist.export=true;p.updatedAt=Date.now();
      state.stats.exports=(state.stats.exports||0)+1;
      state.stats.processingMs=(state.stats.processingMs||0)+(performance.now()-t0);
      save(true);
      status.innerHTML=`<span class="badge green">Completed — اكتمل التصدير</span>
        <p class="small" style="line-height:2">${esc(name)} • ${out.width}×${out.height} • ${out.format} • ${fmtSize(out.blob.size)} • ${fmtTime(out.duration)}</p>
        <div class="row"><button class="btn green" id="exDl">${icon("download")} تنزيل الفيديو</button>
        <button class="btn" data-nav="project">إنهاء الحلقة / التالية</button></div>`;
      $("#exDl").onclick=()=>download(out.blob,name);
      toast("اكتمل التصدير الحقيقي: "+name,"ok");
    }catch(e){
      status.innerHTML=`<span class="badge orange">Failed — فشل التصدير</span><p class="muted small">${esc(e.message)}</p>`;
      toast("فشل التصدير: "+e.message,"err");
    }
    btn.disabled=false;
  };
}

/* ---------- AI Tools ---------- */
function viewAI(){
  setTitle(t("ai"),"محلل أسلوب الملخصات • مساعد توصيات • مولد عناوين");
  const p=project();
  $("#view").innerHTML=`
  <div class="grid g2">
    <div class="card"><h3>Recap Style Analyzer</h3>
      <p class="muted small">الصق عناوين أو وصف فيديوهات ملخصات تدرسها (سطر لكل عنوان). نحلل الأنماط العامة فقط — لا ننسخ نصوص صنّاع آخرين.</p>
      <textarea id="stInput" rows="8" placeholder="ملخص الحلقة 5 | صدمة لم يتوقعها أحد!&#10;شرح نهاية الموسم..."></textarea>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="stRun">تحليل الأسلوب</button></div>
      <div id="stOut" style="margin-top:14px"></div>
    </div>
    <div class="card"><h3>مساعد التوصيات المحلي</h3>
      <p class="muted small">اكتب ما تبحث عنه، مثل: «أريد أنمي فيه بطل قوي وقصة انتقام». البحث في بيانات Kitsu الحقيقية مع شرح سبب الاقتراح.</p>
      <div class="row"><input type="text" id="aiQ" class="grow" placeholder="أريد أنمي فيه بطل قوي وقصة انتقام">
      <button class="btn primary" id="aiRun">اقترح</button></div>
      <div id="aiOut" style="margin-top:14px"></div>
      <h3 style="margin-top:20px">مولد عناوين وHooks</h3>
      <div class="row"><input type="text" id="hgTitle" class="grow" placeholder="اسم الأنمي" value="${p?esc(p.anime.title):""}">
      <input type="number" id="hgEp" value="${p?p.episode:1}" min="1" style="width:90px">
      <button class="btn" id="hgRun">توليد</button></div>
      <div id="hgOut" style="margin-top:12px"></div>
    </div>
  </div>`;
  $("#stRun").onclick=()=>{
    const r=RX.engine.analyzeStyle($("#stInput").value);
    if(!r.count){toast("الصق عناوين أولاً","err");return}
    $("#stOut").innerHTML=`<div class="grid g3">
      <div class="stat"><b>${r.count}</b><span>عنوان محلل</span></div>
      <div class="stat"><b>${r.avgLen}</b><span>متوسط طول العنوان</span></div>
      <div class="stat"><b>${r.avgSent||"—"}</b><span>متوسط كلمات الجملة</span></div></div>
      <p class="small" style="line-height:2;margin-top:12px">عناوين فيها أرقام: ${r.withNum} • أسئلة: ${r.withQ} • تعجب: ${r.withEx}<br>
      كلمات جذب متكررة: ${Object.entries(r.hookHits).map(([k,v])=>esc(k)+" ×"+v).join("، ")||"لا نمط واضح"}</p>
      <h3>توصيات أسلوب أصلي</h3><ul class="muted small" style="line-height:2">${r.recs.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul>`;
  };
  $("#aiRun").onclick=async()=>{
    const q=$("#aiQ").value.trim();if(!q){toast("اكتب طلبك أولاً","err");return}
    const out=$("#aiOut");out.innerHTML='<div class="skel"></div>';
    const map={"انتقام":"revenge","قوي":"strong","بطل":"hero","سحر":"magic","قتال":"battle","رومانسي":"romance","رعب":"horror","غموض":"mystery","فضاء":"space","مدرسة":"school","شياطين":"demon","تنانين":"dragon","زمن":"time","حرب":"war","صداقة":"friendship","مغامرة":"adventure"};
    const terms=Object.entries(map).filter(([ar])=>q.includes(ar)).map(([,en])=>en);
    const query=terms.length?terms.join(" "):q;
    try{
      let list=await RX.api.searchAnime(query,8);
      if(!list.length)list=await RX.api.trending(8);
      out.innerHTML=list.map(a=>`<div class="check" style="margin-bottom:8px">
        ${a.poster?`<img src="${esc(a.poster)}" style="width:40px;height:56px;object-fit:cover;border-radius:7px" onerror="this.remove()">`:""}
        <span class="grow"><strong>${esc(a.title)}</strong>
        <span class="muted small" style="display:block">سبب الاقتراح: يطابق «${esc(terms.join("، ")||q)}» ${a.rating?"• تقييمه "+a.rating:""} ${a.genres&&a.genres.length?"• "+esc(a.genres.slice(0,3).join("، ")):""}</span></span>
        <button class="btn sm primary" data-ai-start="${a.id}">مشروع</button></div>`).join("");
      $$("[data-ai-start]").forEach(b=>b.onclick=async()=>{
        const anime=await RX.api.animeDetails(b.dataset.aiStart);
        RX.newProject({anime,season:1,episode:1,lang:"fusha",style:"epic",targetMin:8,narrator:"ai"});
        toast("تم إنشاء مشروع "+anime.title,"ok");RX.ui.go("project");
      });
    }catch(e){out.innerHTML='<div class="empty"><b>تعذر الاتصال بـKitsu</b>'+esc(e.message)+"</div>"}
  };
  $("#hgRun").onclick=()=>{
    const title=$("#hgTitle").value.trim()||"الأنمي",ep=$("#hgEp").value||1;
    const fake={anime:{title},episode:+ep,scenes:[]};
    const pack=RX.engine.youtubePack(fake);
    $("#hgOut").innerHTML=pack.titles.map(x=>`<div class="check" style="margin-bottom:7px"><span class="grow small">${esc(x)}</span></div>`).join("")+
      `<p class="muted small">Hooks: «استعدوا، هذه الحلقة تقلب كل شيء!» • «سرٌّ لم يكن يجب أن يُكشف…» • «في آخر 30 ثانية حدث ما لم يتوقعه أحد»</p>`;
  };
}

/* ---------- Settings ---------- */
function viewSettings(){
  setTitle(t("settings"),"الخدمات الخارجية • التصدير • اللغة • الخصوصية");
  const k=state.settings.keys;
  const svc=(name,desc,field,link,extra="")=>`
    <div class="card" style="margin-bottom:14px">
      <div class="row"><h3 class="grow" style="margin:0">${name}</h3>
      <span class="badge ${k[field]?"green":"orange"}">${k[field]?"Connected — متصل بمفتاحك":"Configuration Required — يحتاج إعداداً"}</span></div>
      <p class="muted small" style="line-height:1.9">${desc} ${link?`<a href="${link}" target="_blank" rel="noopener">الحصول على المفتاح</a>`:""}</p>
      <div class="row"><input type="password" class="grow" data-key="${field}" value="${esc(k[field]||"")}" placeholder="الصق المفتاح هنا — يُحفظ في متصفحك فقط">
      <button class="btn sm" data-save-key="${field}">حفظ</button>
      ${k[field]?`<button class="btn sm danger" data-clear-key="${field}">حذف</button>`:""}</div>${extra}
    </div>`;
  $("#view").innerHTML=`
  <div class="card" style="margin-bottom:16px"><h3>حالة الخدمات</h3>
    <p class="small" style="line-height:2.1;margin:0">
    <span class="dot"></span>بيانات الأنمي Kitsu: <b>Connected</b> (بلا مفتاح)<br>
    <span class="dot"></span>محرك النص المحلي والمونتاج والتصدير: <b>Connected</b> (داخل المتصفح)<br>
    <span class="dot ${k.openai?"":"warn"}"></span>AI خارجي: <b>${k.openai?"Connected":"Not Connected — المحلي يعمل"}</b><br>
    <span class="dot ${k.elevenlabs?"":"warn"}"></span>صوت خارجي: <b>${k.elevenlabs?"Connected":"Not Connected — نطق الجهاز يعمل"}</b><br>
    <span class="dot warn"></span>خادم FFmpeg / Supabase / YouTube: <b>Configuration Required</b> عند الحاجة للتوسع</p>
    <p class="muted small">المفاتيح التي تدخلها هنا تُحفظ في localStorage على جهازك فقط ولا تُرسل إلا للمزوّد نفسه عند الاستخدام. لا تضع مفاتيح سرية في كود الموقع المنشور.</p>
  </div>
  ${svc("AI Provider — OpenAI","توليد نصوص بموديل خارجي بدل المحرك المحلي.","openai","https://platform.openai.com/api-keys",
    `<label class="f" style="margin-top:10px"><span>الموديل</span><input type="text" id="openaiModel" value="${esc(k.openaiModel||"gpt-4o-mini")}"></label>`)}
  ${svc("Voice Provider — ElevenLabs","صوت AI احترافي متعدد اللغات.","elevenlabs","https://elevenlabs.io/app/settings/api-keys",
    `<label class="f" style="margin-top:10px"><span>Voice ID</span><input type="text" id="elVoice" value="${esc(k.elevenlabsVoice||"")}" placeholder="اتركه فارغاً للصوت الافتراضي"></label>`)}
  ${svc("YouTube API","نشر وإدارة فيديوهاتك بعد موافقتك. المساعد المحلي يعمل بدونها.","youtube","https://console.cloud.google.com/apis/credentials")}
  ${svc("Supabase","حسابات ومزامنة سحابية وتخزين ملفات كبيرة. المخطط جاهز في supabase/schema.sql.","supabase","https://supabase.com/dashboard")}
  ${svc("FFmpeg Render Server","تصدير خادمي للمشاريع الطويلة بدل متصفح الهاتف.","ffmpeg","")}
  <div class="grid g2">
    <div class="card"><h3>اللغة والمظهر</h3>
      <div class="row"><button class="btn" id="setAr">العربية RTL</button><button class="btn" id="setEn">English LTR</button></div>
      <p class="muted small">الواجهة الأساسية عربية/إنجليزية؛ لغات السرد الست متاحة داخل كل مشروع.</p></div>
    <div class="card"><h3>الخصوصية والبيانات</h3>
      <p class="muted small" style="line-height:1.9">مشاريعك وملفاتك على جهازك. لا حساب إجباري ولا تتبع.</p>
      <div class="row"><button class="btn" id="wipeKeys">حذف كل المفاتيح</button>
      <button class="btn danger" id="wipeAll">حذف كل البيانات المحلية</button></div></div>
  </div>`;
  $$("[data-save-key]").forEach(b=>b.onclick=()=>{
    const f=b.dataset.saveKey;const inp=document.querySelector(`[data-key="${f}"]`);
    k[f]=inp.value.trim();
    if(f==="openai")k.openaiModel=$("#openaiModel").value.trim()||"gpt-4o-mini";
    if(f==="elevenlabs")k.elevenlabsVoice=$("#elVoice").value.trim();
    save(true);toast(k[f]?"تم حفظ المفتاح محلياً":"تم مسح المفتاح","ok");viewSettings();
  });
  $$("[data-clear-key]").forEach(b=>b.onclick=()=>{k[b.dataset.clearKey]="";save(true);viewSettings()});
  $("#setAr").onclick=()=>{RX.setLang("ar");RX.render()};
  $("#setEn").onclick=()=>{RX.setLang("en");RX.render()};
  $("#wipeKeys").onclick=()=>{state.settings.keys={};save(true);viewSettings();toast("حُذفت المفاتيح","ok")};
  $("#wipeAll").onclick=async()=>{
    if(await confirmBox("حذف كل البيانات؟","ستُحذف المشاريع والإعدادات من هذا الجهاز. صدّر مشاريعك أولاً إن أردت الاحتفاظ بها.","حذف الكل")){
      localStorage.removeItem("recapx-state-v1");location.reload();
    }
  };
}
RX.views.scenes=viewScenes;RX.views.editor=viewEditor;RX.views.thumb=viewThumb;
RX.views.export=viewExport;RX.views.ai=viewAI;RX.views.settings=viewSettings;
RX.studio.buildScenes=buildScenes;RX.studio.buildSubtitles=buildSubtitles;
})();
