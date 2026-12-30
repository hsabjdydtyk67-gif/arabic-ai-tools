/* RECAP X STUDIO — core store, i18n, IndexedDB assets, utilities */
window.RX = window.RX || {};
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtTime=s=>{s=Math.max(0,Math.round(s||0));const m=Math.floor(s/60),h=Math.floor(m/60);return (h?h+":":"")+String(m%60).padStart(h?2:1,"0")+":"+String(s%60).padStart(2,"0")};
const fmtSize=b=>{if(!b)return"0 B";const u=["B","KB","MB","GB"];let i=0;while(b>=1024&&i<3){b/=1024;i++}return b.toFixed(b<10&&i?1:0)+" "+u[i]};
const fmtDate=t=>new Date(t).toLocaleDateString(document.documentElement.lang==="en"?"en-GB":"ar-EG",{day:"numeric",month:"short",year:"numeric"});

/* ---------- icons (original inline SVG, no emoji) ---------- */
const P={
 home:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
 plus:'<path d="M12 5v14M5 12h14" stroke-width="2.4"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 library:'<path d="M5 4v16M10 4v16M14 5l4-1 4 15-4 1z"/>',
 script:'<path d="M6 3h9l4 4v14H6zM9 9h7M9 13h7M9 17h4"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 scene:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M8 5v14M16 5v14"/>',
 editor:'<path d="M4 5h16M4 12h10M4 19h16"/><circle cx="17" cy="12" r="2.4"/>',
 thumb:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',
 export:'<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
 ai:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z"/>',
 settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16" stroke-width="2.2"/>',
 play:'<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor" stroke="none"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21" stroke-width="2.2"/>',
 check:'<path d="M4 12.5l5 5L20 6.5" stroke-width="2.6"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 download:'<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
 upload:'<path d="M12 15V4M7 9l5-5 5 5M4 20h16"/>',
 wand:'<path d="M5 19L15 9M15 4l.7 1.8L17.5 6.5l-1.8.7L15 9l-.7-1.8L12.5 6.5l1.8-.7zM20 11l.5 1.3 1.3.5-1.3.5L20 15l-.5-1.7-1.3-.5 1.3-.5z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/>'
};
const icon=(n,cls="")=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.home}</svg>`;

/* ---------- i18n ---------- */
const I18N={
 ar:{home:"الرئيسية",new:"مشروع جديد",projects:"مشاريعي",library:"مكتبة الأنمي",script:"استوديو النص",voice:"استوديو الصوت",scenes:"استوديو المشاهد",editor:"محرر الفيديو",thumb:"الصور المصغرة",export:"مركز التصدير",ai:"أدوات AI",settings:"الإعدادات",saved:"تم الحفظ",newProject:"مشروع جديد",dashboard:"لوحة الإنتاج",dashboardSub:"من الأنمي إلى التحفة — خط إنتاج ملخصاتك",selectProject:"اختر مشروعاً أولاً أو أنشئ مشروعاً جديداً.",create:"إنشاء",cancel:"إلغاء",save:"حفظ",delete:"حذف",edit:"تعديل",search:"بحث",loading:"جارٍ التحميل…",error:"حدث خطأ",retry:"إعادة المحاولة"},
 en:{home:"Home",new:"New Project",projects:"My Projects",library:"Anime Library",script:"Script Studio",voice:"Voice Studio",scenes:"Scene Studio",editor:"Video Editor",thumb:"Thumbnail Studio",export:"Export Center",ai:"AI Tools",settings:"Settings",saved:"Saved",newProject:"New Project",dashboard:"Production Dashboard",dashboardSub:"From anime to masterpiece — your recap pipeline",selectProject:"Select a project first or create a new one.",create:"Create",cancel:"Cancel",save:"Save",delete:"Delete",edit:"Edit",search:"Search",loading:"Loading…",error:"Something went wrong",retry:"Retry"}
};
let lang=localStorage.getItem("recapx-lang")||"ar";
const t=k=>(I18N[lang]&&I18N[lang][k])||I18N.ar[k]||k;
function setLang(l){lang=l;localStorage.setItem("recapx-lang",l);document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr";}

/* ---------- state ---------- */
const LS="recapx-state-v1";
let state;
try{state=JSON.parse(localStorage.getItem(LS))||null}catch(e){state=null}
if(!state||typeof state!=="object")state={projects:[],currentId:null,settings:{keys:{},voice:{speed:1,pitch:1},export:{res:"1280x720",fps:30,bitrate:8},appearance:{accent:"#7955FF"}},stats:{exports:0,processingMs:0}};
state.settings=state.settings||{keys:{}};state.settings.keys=state.settings.keys||{};
state.settings.voice=state.settings.voice||{speed:1,pitch:1};
state.settings.export=state.settings.export||{res:"1280x720",fps:30,bitrate:8};
state.stats=state.stats||{exports:0,processingMs:0};
let saveTimer=null;
function save(immediate){
  const write=()=>{try{localStorage.setItem(LS,JSON.stringify(state));const el=$("#saveState");if(el){el.textContent="✓ "+t("saved");setTimeout(()=>{if(el)el.textContent=""},1600)}}catch(e){toast("مساحة التخزين المحلية ممتلئة — صدّر مشروعك واحذف ملفات قديمة.","err")}};
  if(immediate){write();return}
  clearTimeout(saveTimer);saveTimer=setTimeout(write,350);
}
const project=()=>state.projects.find(p=>p.id===state.currentId)||null;
function blankWorkspace(){return{analysis:{events:[],source:"",sourceName:""},script:{sections:[],versions:[]},voice:{assetId:null,duration:0,type:"",markers:[]},scenes:[],subtitles:[],thumbnail:{title:"",subtitle:"",template:"violet",bgAssetId:null},checklist:{research:false,script:false,voice:false,scenes:false,editing:false,export:false},exports:[]};}
function newProject(data){
  const p=Object.assign({id:uid(),createdAt:Date.now(),updatedAt:Date.now(),archived:false,season:1,episode:1,
    memory:{characters:[],terms:[],events:[]},history:[],episodesDone:[],intro:{channel:"",style:"cinematic"},outro:{text:""},editor:{aspect:"16:9",template:"cinematic",volume:1,fadeIn:true,fadeOut:true}},data,blankWorkspace());
  p.checklist.research=true;
  state.projects.unshift(p);state.currentId=p.id;save(true);return p;
}

/* ---------- IndexedDB assets ---------- */
let dbP=null;
function db(){if(dbP)return dbP;dbP=new Promise((res,rej)=>{const r=indexedDB.open("recapx-assets",1);
  r.onupgradeneeded=()=>{r.result.createObjectStore("files",{keyPath:"id"})};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbP}
async function idbPut(rec){const d=await db();return new Promise((res,rej)=>{const tx=d.transaction("files","readwrite");tx.objectStore("files").put(rec);tx.oncomplete=()=>res(rec);tx.onerror=()=>rej(tx.error)})}
async function idbGet(id){if(!id)return null;const d=await db();return new Promise((res,rej)=>{const q=d.transaction("files").objectStore("files").get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)})}
async function idbAll(projectId){const d=await db();return new Promise((res,rej)=>{const q=d.transaction("files").objectStore("files").getAll();q.onsuccess=()=>res((q.result||[]).filter(f=>!projectId||f.projectId===projectId).sort((a,b)=>b.createdAt-a.createdAt));q.onerror=()=>rej(q.error)})}
async function idbDel(id){const d=await db();return new Promise((res,rej)=>{const tx=d.transaction("files","readwrite");tx.objectStore("files").delete(id);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
async function storageUsed(){try{const all=await idbAll(null);return all.reduce((s,f)=>s+(f.size||0),0)}catch(e){return 0}}

/* ---------- ui helpers ---------- */
function toast(msg,kind=""){const box=$("#toasts");const el=document.createElement("div");el.className="toast "+kind;el.textContent=msg;box.appendChild(el);setTimeout(()=>{el.style.opacity="0";setTimeout(()=>el.remove(),350)},3600)}
function modal(html){const root=$("#modalRoot");root.innerHTML=`<div class="modal-bg" data-close="1"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  root.querySelector(".modal-bg").addEventListener("click",e=>{if(e.target.dataset.close)closeModal()});return root.querySelector(".modal")}
function closeModal(){$("#modalRoot").innerHTML=""}
function confirmBox(title,body,okLabel){return new Promise(res=>{const m=modal(`<h3>${esc(title)}</h3><p class="muted">${esc(body)}</p><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" id="cfNo">${t("cancel")}</button><button class="btn danger" id="cfYes">${esc(okLabel||t("delete"))}</button></div>`);
  m.querySelector("#cfNo").onclick=()=>{closeModal();res(false)};m.querySelector("#cfYes").onclick=()=>{closeModal();res(true)}})}
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}
function pickFile(accept){return new Promise(res=>{const inp=$("#globalFile");inp.accept=accept||"";inp.value="";inp.onchange=()=>res(inp.files[0]||null);inp.click()})}
async function mediaDuration(file){return new Promise(res=>{const url=URL.createObjectURL(file);const el=document.createElement(file.type.startsWith("video")?"video":"audio");el.preload="metadata";el.onloadedmetadata=()=>{res(isFinite(el.duration)?el.duration:0);URL.revokeObjectURL(url)};el.onerror=()=>{res(0);URL.revokeObjectURL(url)};el.src=url})}
async function addAsset(projectId,file,category,rights){
  const dur=(file.type.startsWith("audio")||file.type.startsWith("video"))?await mediaDuration(file):0;
  const rec={id:uid(),projectId,name:file.name,type:file.type||"application/octet-stream",category:category||"other",size:file.size,duration:dur,rights:rights||"ملف رفعه المستخدم — يتحمل مسؤولية حقوقه",blob:file,createdAt:Date.now()};
  await idbPut(rec);return rec;
}

Object.assign(RX,{$,$$,esc,uid,clamp,fmtTime,fmtSize,fmtDate,icon,t,setLang,getLang:()=>lang,state,save,project,blankWorkspace,newProject,idbPut,idbGet,idbAll,idbDel,storageUsed,toast,modal,closeModal,confirmBox,download,pickFile,mediaDuration,addAsset});
})();
