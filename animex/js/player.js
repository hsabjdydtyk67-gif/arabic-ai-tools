/* ANIME X player — professional HTML5 player UI.
   LEGAL ONLY: no pirate sources, no fake episode URLs. Titles without an
   authorized in-app source show legal provider links. One clearly labeled
   licensed test stream proves the player (Google sample bucket / Blender). */
(function(){
const TEST_STREAM='https://media.w3.org/2010/05/sintel/trailer.mp4';
function vtt(lines){
  return 'data:text/vtt;charset=utf-8,'+encodeURIComponent('WEBVTT\n\n'+lines.map((l,i)=>{
    const s=i*6;const f=t=>'00:'+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+'.000';
    return `${i+1}\n${f(s)} --> ${f(s+5)}\n${l}\n`;}).join('\n'));
}
const SUBS={
  ar:vtt(['هذه ترجمة تجريبية لاختبار المشغّل','محتوى اختبار مرخّص فقط','يمكنك تغيير حجم الترجمة ولونها وموضعها','ANIME X — عالم الأنمي']),
  en:vtt(['Demo subtitles to test the player','Licensed test content only','Change subtitle size, color and position','ANIME X']),
  fr:vtt(['Sous-titres de démonstration','Contenu de test licencié uniquement','ANIME X'])
};
function legalProviders(m){
  const links=(m.externalLinks||[]).filter(l=>l.url);
  const streaming=links.filter(l=>l.type==='STREAMING');
  const other=links.filter(l=>l.type!=='STREAMING');
  const row=l=>`<div class="provider"><strong>${UI.esc(l.site)}</strong>
    <a class="btn small primary" href="${UI.esc(l.url)}" target="_blank" rel="noopener noreferrer">${I18N.t('watch')} ↗</a></div>`;
  return `<div class="panel"><h3>⚖️ ${I18N.t('legal_watch')}</h3>
    <p class="synopsis">${I18N.t('no_source')}</p>
    ${streaming.length?streaming.map(row).join(''):''}
    ${other.length?other.slice(0,8).map(row).join(''):''}
    ${!links.length?'<p class="card-sub">AniList</p>':''}
    <div class="btn-row"><button class="btn" id="btn-test-stream">${I18N.t('test_stream')}</button></div>
    <p class="card-sub">${I18N.t('test_note')}</p></div>`;
}
function openPlayer(m,episode){
  const total=m.episodes||12;
  episode=Math.min(Math.max(1,episode||1),total);
  const saved=Store.state.watchProgress[m.id];
  const resume=(saved&&saved.episode===episode)?saved.position:0;
  const st=Store.state.settings;
  const eps=Array.from({length:Math.min(total,200)},(_,i)=>i+1);
  UI.sheet(`<h2>▶ ${UI.esc(UI.title(m))} — ${I18N.t('episode')} ${episode}</h2>
  <p class="card-sub">⚖️ ${I18N.t('test_note')}</p>
  <div class="player-wrap">
    <video id="ax-video" controls playsinline preload="metadata" poster="${UI.esc(m.banner||m.cover||'')}">
      <source src="${TEST_STREAM}" type="video/mp4">
      <track kind="subtitles" srclang="ar" label="العربية (تجريبي)" src="${SUBS.ar}">
      <track kind="subtitles" srclang="en" label="English (demo)" src="${SUBS.en}">
      <track kind="subtitles" srclang="fr" label="Français (démo)" src="${SUBS.fr}">
    </video>
    <div class="player-controls">
      <button class="btn small" id="pv-play">▶/⏸</button>
      <button class="btn small" id="pv-prev" ${episode<=1?'disabled':''}>${I18N.t('prev_ep')}</button>
      <button class="btn small" id="pv-next" ${episode>=total?'disabled':''}>${I18N.t('next_ep')}</button>
      <span class="spacer"></span>
      <label>${I18N.t('speed')} <select id="pv-speed" class="input" style="width:auto;min-height:44px">
        ${[0.5,0.75,1,1.25,1.5,2].map(s=>`<option ${s===1?'selected':''}>${s}</option>`).join('')}</select></label>
      <label>${I18N.t('quality')} <select class="input" style="width:auto;min-height:44px" disabled title="source">
        <option>Auto (source)</option></select></label>
      <button class="btn small" id="pv-fs">⛶ ${I18N.t('fullscreen')}</button>
    </div>
  </div>
  <div class="panel"><h3>${I18N.t('subtitles')}</h3>
    <div class="filters">
      <div class="field"><label>${I18N.t('subtitles')}</label>
        <select id="pv-sub" class="input">
          <option value="off">—</option>
          <option value="ar" ${st.subLang==='ar'?'selected':''}>العربية</option>
          <option value="en" ${st.subLang==='en'?'selected':''}>English</option>
          <option value="fr" ${st.subLang==='fr'?'selected':''}>Français</option>
        </select></div>
      <div class="field"><label>${I18N.t('sub_size')} <span id="pv-subsize-v">${st.subSize}%</span></label>
        <input id="pv-subsize" type="range" min="60" max="180" value="${st.subSize}" style="width:100%"></div>
      <div class="field"><label>${I18N.t('sub_color')}</label>
        <input id="pv-subcolor" type="color" value="${st.subColor}" style="width:100%;min-height:50px"></div>
      <div class="field"><label>${I18N.t('sub_pos')}</label>
        <input id="pv-subpos" type="range" min="70" max="98" value="${st.subPos}" style="width:100%"></div>
    </div>
    <label class="switch-row"><span>${I18N.t('auto_next')}</span>
      <input type="checkbox" id="pv-autonext" ${st.autoNext?'checked':''}></label>
    <p class="card-sub">${I18N.t('skip_intro')} / ${I18N.t('skip_outro')}: — (timing data comes from the licensed provider; not available for test content)</p>
  </div>
  <div class="panel"><h3>${I18N.t('episodes')} (${total})</h3>
    <div class="ep-grid">${eps.map(n=>`<button data-ep="${n}" class="${n===episode?'current':''}">${n}</button>`).join('')}</div></div>`);
  const v=document.getElementById('ax-video');
  const applyCue=()=>{
    let style=document.getElementById('cue-style');
    if(!style){style=document.createElement('style');style.id='cue-style';document.head.appendChild(style);}
    style.textContent=`video::cue{font-size:${st.subSize}%;color:${st.subColor};background:${st.subBg}}`;
    for(const tr of v.textTracks){tr.mode=(tr.language===st.subLang)?'showing':'disabled';
      if(tr.cues)for(const c of tr.cues)c.line=st.subPos;}
  };
  v.addEventListener('loadedmetadata',()=>{if(resume>5&&resume<v.duration-5)v.currentTime=resume;applyCue();});
  v.addEventListener('timeupdate',()=>{if(!v.paused&&Math.floor(v.currentTime)%5===0)
    Store.saveWatch(m,episode,v.currentTime,v.duration||0);});
  v.addEventListener('pause',()=>Store.saveWatch(m,episode,v.currentTime,v.duration||0));
  v.addEventListener('ended',()=>{Store.saveWatch(m,episode,v.duration||0,v.duration||0);
    if(st.autoNext&&episode<total)openPlayer(m,episode+1);});
  document.getElementById('pv-play').onclick=()=>v.paused?v.play():v.pause();
  document.getElementById('pv-fs').onclick=()=>{const w=v.parentElement;
    if(document.fullscreenElement)document.exitFullscreen();else if(w.requestFullscreen)w.requestFullscreen();};
  document.getElementById('pv-speed').onchange=e=>{v.playbackRate=Number(e.target.value);};
  const prev=document.getElementById('pv-prev'),next=document.getElementById('pv-next');
  if(prev)prev.onclick=()=>openPlayer(m,episode-1);
  if(next)next.onclick=()=>openPlayer(m,episode+1);
  document.querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>openPlayer(m,Number(b.dataset.ep)));
  document.getElementById('pv-sub').onchange=e=>{st.subLang=e.target.value;Store.save();applyCue();};
  document.getElementById('pv-subsize').oninput=e=>{st.subSize=Number(e.target.value);
    document.getElementById('pv-subsize-v').textContent=st.subSize+'%';Store.save();applyCue();};
  document.getElementById('pv-subcolor').oninput=e=>{st.subColor=e.target.value;Store.save();applyCue();};
  document.getElementById('pv-subpos').oninput=e=>{st.subPos=Number(e.target.value);Store.save();applyCue();};
  document.getElementById('pv-autonext').onchange=e=>{st.autoNext=e.target.checked;Store.save();};
  applyCue();
}
window.Player={openPlayer,legalProviders,TEST_STREAM};
})();
