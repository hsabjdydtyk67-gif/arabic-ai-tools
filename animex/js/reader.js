/* ANIME X reader — vertical/single/double, zoom, fullscreen, dark mode,
   chapter nav, position saving, bookmarks, history.
   Pages are ORIGINAL locally-generated demo panels (authorized test content),
   never copyrighted manga pages. Real reading via legal external links. */
(function(){
const DEMO_CHAPTERS=3,PAGES_PER_CHAPTER=6;
const LINES=[
 ['في مدينةٍ لا تنام…','بدأت الحكاية من جديد'],
 ['لن أستسلم أبداً!','هذا وعدي لنفسي'],
 ['ما هذا الضوء؟','إنه يقترب بسرعة!'],
 ['أصدقائي ينتظرونني','يجب أن أصل في الوقت'],
 ['القوة الحقيقية…','هي حماية من تحب'],
 ['غداً يومٌ جديد','وسنواصل الطريق معاً']];
function pageSVG(ch,pg){
  const hues=[[265,285],[350,20],[190,230],[150,110],[35,55],[300,330]];
  const[h1,h2]=hues[(pg-1)%hues.length];
  const[l1,l2]=LINES[(pg-1)%LINES.length];
  const stars=Array.from({length:26},(_,i)=>{
    const x=(i*97+ch*53)%760+20,y=(i*61+pg*37)%520+20;
    return `<circle cx="${x}" cy="${y}" r="${(i%3)+1.4}" fill="#fff" opacity="${.35+(i%5)*.13}"/>`;}).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1130">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="hsl(${h1},72%,16%)"/><stop offset="1" stop-color="hsl(${h2},78%,8%)"/></linearGradient></defs>
  <rect width="800" height="1130" fill="url(#g)"/>${stars}
  <circle cx="640" cy="190" r="86" fill="hsl(${h2},85%,72%)" opacity=".9"/>
  <circle cx="606" cy="168" r="74" fill="hsl(${h1},72%,16%)"/>
  <path d="M0 860 L210 620 L380 790 L540 590 L800 840 L800 1130 L0 1130 Z" fill="#0a0518" opacity=".92"/>
  <path d="M0 960 L260 760 L470 920 L640 770 L800 930 L800 1130 L0 1130 Z" fill="#05020d"/>
  <g><circle cx="400" cy="742" r="34" fill="#f4efff"/>
  <path d="M400 776 L372 900 L392 900 L400 830 L408 900 L428 900 Z" fill="#a855f7"/>
  <path d="M372 800 L318 862 M428 800 L482 862" stroke="#f4efff" stroke-width="15" stroke-linecap="round"/></g>
  <rect x="70" y="70" width="470" height="150" rx="26" fill="#ffffff"/>
  <path d="M470 220 L430 286 L520 214 Z" fill="#ffffff"/>
  <text x="305" y="132" text-anchor="middle" font-family="Cairo,Tajawal,sans-serif" font-size="42" font-weight="800" fill="#160a2e">${l1}</text>
  <text x="305" y="188" text-anchor="middle" font-family="Cairo,Tajawal,sans-serif" font-size="34" font-weight="700" fill="#4c1d95">${l2}</text>
  <text x="400" y="1078" text-anchor="middle" font-family="Cairo,sans-serif" font-size="27" fill="#c4b5fd">ANIME X — صفحة تجريبية أصلية · فصل ${ch} · صفحة ${pg}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function openReader(m,chapter){
  const saved=Store.state.readProgress[m.id];
  chapter=Math.min(Math.max(1,chapter||(saved?saved.chapter:1)),DEMO_CHAPTERS);
  let page=(saved&&saved.chapter===chapter)?(saved.page||1):1;
  const st=Store.state.settings;
  let zoom=100;
  function render(){
    const mode=st.readerMode;
    let pagesHtml='';
    if(mode==='vertical'||mode==='horizontal'){
      pagesHtml=Array.from({length:PAGES_PER_CHAPTER},(_,i)=>
        `<div class="page" data-page="${i+1}" style="width:min(${640*zoom/100}px,100%)"><img alt="demo page ${i+1}" src="${pageSVG(chapter,i+1)}" style="width:100%;display:block"></div>`).join('');
    }else if(mode==='single'){
      pagesHtml=`<div class="page" style="width:min(${640*zoom/100}px,100%)"><img alt="demo page ${page}" src="${pageSVG(chapter,page)}" style="width:100%;display:block"></div>`;
    }else{
      const p2=Math.min(page+1,PAGES_PER_CHAPTER);
      const order=st.readerDir==='rtl'?[p2,page]:[page,p2];
      pagesHtml=order.map(p=>`<div class="page"><img alt="demo page ${p}" src="${pageSVG(chapter,p)}" style="width:100%;display:block"></div>`).join('');
    }
    const bm=Store.state.bookmarks[m.id];
    UI.sheet(`<h2>📖 ${UI.esc(UI.title(m))} — ${I18N.t('chapter')} ${chapter}/${DEMO_CHAPTERS}</h2>
    <p class="card-sub">⚖️ ${I18N.t('demo_reader')}</p>
    <div class="tabs" role="tablist">
      ${['vertical','horizontal','single','double'].map(md=>`<button data-mode="${md}" class="${mode===md?'active':''}">${I18N.t(md)}</button>`).join('')}
      <button id="rd-dir">${st.readerDir==='rtl'?'⬅ '+I18N.t('rtl_dir'):'➡ '+I18N.t('ltr_dir')}</button>
      <button id="rd-dark" class="${st.readerDark?'active':''}">🌙 ${I18N.t('dark_read')}</button>
      <button id="rd-fs">⛶ ${I18N.t('fullscreen')}</button>
      <button id="rd-bm">${bm&&bm.chapter===chapter?'🔖✓':'🔖'} ${I18N.t('bookmark')}</button>
    </div>
    <div class="filters">
      <div class="field"><label>${I18N.t('zoom')} ${zoom}%</label>
        <input id="rd-zoom" type="range" min="60" max="160" step="10" value="${zoom}" style="width:100%"></div>
      <div class="field"><label>☀️ ${I18N.t('reader_brightness')} ${st.readerBrightness}%</label>
        <input id="rd-bright" type="range" min="30" max="130" value="${st.readerBrightness}" style="width:100%"></div>
    </div>
    <div class="reader ${mode} ${st.readerDark?'dark':''}" id="rd-box" dir="${st.readerDir}">
      <div class="pages" style="filter:brightness(${st.readerBrightness/100})">${pagesHtml}</div></div>
    <div class="btn-row" style="justify-content:space-between">
      <button class="btn" id="rd-prev" ${chapter<=1&&page<=1?'disabled':''}>${I18N.t('prev_ch')}</button>
      <span class="chip">${I18N.t('chapter')} ${chapter} · ${page}/${PAGES_PER_CHAPTER}</span>
      <button class="btn primary" id="rd-next" ${chapter>=DEMO_CHAPTERS&&page>=PAGES_PER_CHAPTER?'disabled':''}>${I18N.t('next_ch')}</button>
    </div>
    <div class="panel"><h3>${I18N.t('chapters')} (demo)</h3>
      <div class="ep-grid">${Array.from({length:DEMO_CHAPTERS},(_,i)=>i+1)
        .map(n=>`<button data-ch="${n}" class="${n===chapter?'current':''}">${n}</button>`).join('')}</div>
      ${(m.externalLinks||[]).length?`<h3 style="margin-top:16px">⚖️ ${I18N.t('legal_watch')}</h3>`+
        m.externalLinks.slice(0,8).map(l=>`<div class="provider"><strong>${UI.esc(l.site)}</strong>
        <a class="btn small primary" href="${UI.esc(l.url)}" target="_blank" rel="noopener noreferrer">${I18N.t('read')} ↗</a></div>`).join(''):''}
    </div>`);
    Store.saveRead(m,chapter,page);
    document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{st.readerMode=b.dataset.mode;Store.save();render();});
    document.getElementById('rd-dark').onclick=()=>{st.readerDark=!st.readerDark;Store.save();render();};
    document.getElementById('rd-dir').onclick=()=>{st.readerDir=st.readerDir==='rtl'?'ltr':'rtl';Store.save();render();};
    document.getElementById('rd-bright').oninput=e=>{st.readerBrightness=Number(e.target.value);Store.save();
      const pages=document.querySelector('#rd-box .pages');
      if(pages)pages.style.filter='brightness('+(st.readerBrightness/100)+')';};
    /* auto progress: track visible page in scroll modes */
    if((mode==='vertical'||mode==='horizontal')&&'IntersectionObserver'in window){
      const io=new IntersectionObserver(entries=>{
        for(const en of entries)if(en.isIntersecting){
          const pg=Number(en.target.dataset.page);
          if(pg&&pg!==page){page=pg;Store.saveRead(m,chapter,page);}
        }},{threshold:0.55});
      document.querySelectorAll('#rd-box .page[data-page]').forEach(el=>io.observe(el));
    }
    document.getElementById('rd-fs').onclick=()=>{const box=document.getElementById('rd-box');
      if(document.fullscreenElement)document.exitFullscreen();else if(box.requestFullscreen)box.requestFullscreen();};
    document.getElementById('rd-bm').onclick=()=>{
      Store.state.bookmarks[m.id]={chapter,page};Store.save();UI.toast('🔖');render();};
    document.getElementById('rd-zoom').oninput=e=>{zoom=Number(e.target.value);render();};
    document.getElementById('rd-next').onclick=()=>{
      if(!['vertical','horizontal'].includes(st.readerMode)&&page<PAGES_PER_CHAPTER)page+=st.readerMode==='double'?2:1;
      else if(chapter<DEMO_CHAPTERS){chapter++;page=1;}
      page=Math.min(page,PAGES_PER_CHAPTER);render();};
    document.getElementById('rd-prev').onclick=()=>{
      if(!['vertical','horizontal'].includes(st.readerMode)&&page>1)page-=st.readerMode==='double'?2:1;
      else if(chapter>1){chapter--;page=PAGES_PER_CHAPTER;}
      page=Math.max(page,1);render();};
    document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{chapter=Number(b.dataset.ch);page=1;render();});
  }
  render();
}
window.Reader={openReader,pageSVG,DEMO_CHAPTERS};
})();
