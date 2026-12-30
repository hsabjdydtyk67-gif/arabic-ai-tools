/* ANIME X UI helpers — cards, rails, states, sheet, toast */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function title(m){return (m.title&&(m.title.english||m.title.romaji||m.title.native))||'—';}
/* Data-saver setting swaps extraLarge covers for AniList medium covers. */
function cover(m){
  if(!m)return '';
  if(window.Store&&Store.state.settings.dataSaver&&m.coverMedium)return m.coverMedium;
  return m.cover||m.coverMedium||'';
}
function statusLabel(s){
  const map={RELEASING:{ar:'يُعرض الآن',en:'Releasing',fr:'En cours'},FINISHED:{ar:'مكتمل',en:'Finished',fr:'Terminé'},
  NOT_YET_RELEASED:{ar:'قادم',en:'Upcoming',fr:'À venir'},CANCELLED:{ar:'ملغي',en:'Cancelled',fr:'Annulé'},HIATUS:{ar:'متوقف',en:'Hiatus',fr:'En pause'}};
  const e=map[s];return e?(e[I18N.lang]||e.en):(s||'');
}
function card(m,extra){
  const t=title(m);
  const meta=[m.year||'',(m.genres||[]).slice(0,2).join(' • '),
    m.type==='MANGA'?(m.chapters?m.chapters+' '+I18N.t('chapters'):''):(m.episodes?m.episodes+' '+I18N.t('episodes'):'')]
    .filter(Boolean).join(' · ');
  return `<a class="card" href="#/title/${encodeURIComponent(m.id)}" aria-label="${esc(t)}">
    <div class="cover">${cover(m)?`<img loading="lazy" decoding="async" src="${esc(cover(m))}" alt="${esc(t)}" onerror="this.style.display='none'">`:''}
    ${m.score?`<span class="score">★ ${(m.score/10).toFixed(1)}</span>`:''}
    ${availBadge(m)}
    ${m.status?`<span class="status">${esc(statusLabel(m.status))}</span>`:''}</div>
    <div class="card-body"><div class="card-title">${esc(t)}</div>
    <div class="card-sub">${esc(meta)}</div>${extra||''}</div></a>`;
}
function availBadge(m){
  if(!window.Providers||!Providers.availability)return '';
  const a=Providers.availability(m);
  const map={full:['▶','avail_full','full'],embed:['▶','avail_embed','full'],trailer:['🎬','avail_trailer','trailer'],
             metadata:['ℹ️','avail_metadata','meta'],none:['—','avail_none','none']};
  const e=map[a];if(!e)return '';
  return `<span class="avail-badge ${e[2]}" title="${esc(I18N.t(e[1]))}">${e[0]} ${esc(I18N.t(e[1]))}</span>`;
}
/* Top 10: ranked layout with big outlined numbers (original design). */
function top10(titleText,items){
  if(!items||!items.length)return '';
  return `<section class="section"><div class="section-head"><h2>${esc(titleText)}</h2></div>
  <div class="rail top10-rail">${items.slice(0,10).map((m,i)=>`
    <div class="top10-item"><span class="top10-num" aria-hidden="true">${i+1}</span>${card(m)}</div>`).join('')}</div></section>`;
}
/* Lazy rail: skeleton placeholder filled by IntersectionObserver in app.js,
   so posters/sections below the fold are not fetched/rendered at once. */
function lazyRail(id,titleText){
  return `<section class="section lazy-rail" data-lazy="${esc(id)}">
    <div class="section-head"><h2>${esc(titleText)}</h2></div>
    <div class="rail">${'<div class="skeleton sk-card"></div>'.repeat(6)}</div></section>`;
}
function rail(titleText,items,extraFn){
  if(!items||!items.length)return '';
  return `<section class="section"><div class="section-head"><h2>${esc(titleText)}</h2></div>
  <div class="rail">${items.map(m=>card(m,extraFn?extraFn(m):'')).join('')}</div></section>`;
}
function grid(items){return `<div class="grid">${items.map(m=>card(m)).join('')}</div>`;}
function loading(n){return `<div class="grid">${'<div class="skeleton"></div>'.repeat(n||8)}</div>`;}
function skeletonRail(titleText){
  return `<section class="section"><div class="section-head"><h2>${esc(titleText)}</h2></div>
  <div class="rail">${'<div class="skeleton sk-card"></div>'.repeat(6)}</div></section>`;
}
function emptyPanel(icon,head,body,btnHtml){
  return `<section class="section"><div class="empty-panel"><div class="big">${icon}</div>
  <h3>${esc(head)}</h3><p>${esc(body||'')}</p>${btnHtml||''}</div></section>`;
}
function state(icon,head,body,btn){
  return `<div class="state"><div class="big">${icon}</div><h3>${esc(head)}</h3><p>${esc(body||'')}</p>${btn||''}</div>`;
}
function errorState(){return state('📡',I18N.t('error'),I18N.t('api_error'),
  `<button class="btn primary" onclick="location.reload()">${I18N.t('retry')}</button>`);}
let toastTimer;
function toast(msg){
  const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);
}
function sheet(html){
  const root=document.getElementById('sheet-root');
  root.innerHTML=`<div class="sheet-back" role="dialog" aria-modal="true"><div class="sheet">
    <button class="icon-btn close-x" aria-label="${I18N.t('close')}" data-close>✕</button>${html}</div></div>`;
  root.querySelector('[data-close]').onclick=closeSheet;
  root.querySelector('.sheet-back').addEventListener('click',e=>{if(e.target.classList.contains('sheet-back'))closeSheet();});
  const f=root.querySelector('input,select,textarea,button:not([data-close])');if(f)f.focus();
}
function closeSheet(){document.dispatchEvent(new CustomEvent('animex:sheetclose'));document.getElementById('sheet-root').innerHTML='';}
function share(m){
  const url=location.origin+location.pathname+'#/title/'+encodeURIComponent(m.id);
  const text=title(m)+' — ANIME X';
  if(navigator.share)navigator.share({title:text,text,url}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>toast('🔗 '+url));
  else toast(url);
}
window.UI={esc,title,cover,statusLabel,card,rail,grid,loading,skeletonRail,emptyPanel,state,errorState,toast,sheet,closeSheet,share,availBadge,top10,lazyRail};
})();
