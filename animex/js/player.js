/* ANIME X premium player.
   LEGAL ONLY: plays sources resolved by js/providers.js from authorized,
   owner-configured providers, or the clearly labeled licensed TEST stream.
   No pirate sources, no fake episode URLs. */
(function(){
const TEST_STREAM=Providers.TEST_STREAM;
function vtt(lines){
  return 'data:text/vtt;charset=utf-8,'+encodeURIComponent('WEBVTT\n\n'+lines.map((l,i)=>{
    const s=i*6;const f=t=>'00:'+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+'.000';
    return `${i+1}\n${f(s)} --> ${f(s+5)}\n${l}\n`;}).join('\n'));
}
const DEMO_SUBS={
  ar:vtt(['هذه ترجمة تجريبية لاختبار المشغّل','محتوى اختبار مرخّص فقط','يمكنك تغيير حجم الترجمة ولونها وخلفيتها وموضعها','ANIME X — عالم الأنمي']),
  en:vtt(['Demo subtitles to test the player','Licensed test content only','Change subtitle size, color, background and position','ANIME X']),
  fr:vtt(['Sous-titres de démonstration','Contenu de test licencié uniquement','ANIME X'])
};
function legalProviders(m){
  const links=(m.externalLinks||[]).filter(l=>l.url);
  const streaming=links.filter(l=>l.type==='STREAMING');
  const other=links.filter(l=>l.type!=='STREAMING');
  const row=l=>`<div class="provider"><strong>${UI.esc(l.site)}</strong>
    <a class="btn small primary" href="${UI.esc(l.url)}" target="_blank" rel="noopener noreferrer">${I18N.t('watch')} ↗</a></div>`;
  return `<div class="panel"><h3>⚖️ ${I18N.t('legal_watch')}</h3>
    <p class="synopsis">${I18N.t('provider_needed')}</p>
    ${streaming.length?streaming.map(row).join(''):''}
    ${other.length?other.slice(0,8).map(row).join(''):''}
    ${!links.length?'<p class="card-sub">AniList</p>':''}
    <div class="btn-row"><button class="btn" id="btn-test-stream">${I18N.t('test_stream')}</button></div>
    <p class="card-sub">${I18N.t('test_note')}</p></div>`;
}
function fmt(t){
  if(!isFinite(t)||t<0)t=0;
  const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60);
  return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0');
}
/* openPlayer(media, episode, source, opts)
   source: from Providers.resolvePlayback() or Providers.testSource()
   opts: {total, epTitles:{n:title}, resolveEpisode:async ep=>source|null} */
function openPlayer(m,episode,source,opts){
  opts=opts||{};
  source=source||Providers.testSource();
  const total=opts.total||m.episodes||12;
  episode=Math.min(Math.max(1,episode||1),total);
  const st=Store.state.settings;
  const saved=Store.state.watchProgress[m.id];
  const resume=(st.rememberPos&&saved&&saved.episode===episode&&saved.position>5)?saved.position:0;
  const subs=(source.subtitles||[]).map(s=>({
    lang:s.lang,label:s.label||s.lang,
    src:s.demo?DEMO_SUBS[s.lang]:s.src})).filter(s=>s.src);
  const eps=Array.from({length:Math.min(total,300)},(_,i)=>i+1);
  UI.sheet(`
  <h2>▶ ${UI.esc(UI.title(m))} — ${I18N.t('episode')} ${episode}
    ${source.test?`<span class="chip red">${I18N.t('test_badge')}</span>`:''}</h2>
  <p class="card-sub">${source.test?'⚖️ '+I18N.t('test_note'):UI.esc(source.label||source.provider||'')}</p>
  <div class="ax-stage" id="ax-stage">
    <video id="ax-video" playsinline preload="metadata" poster="${UI.esc(m.banner||UI.cover(m)||'')}">
      ${subs.map(s=>`<track kind="subtitles" srclang="${UI.esc(s.lang)}" label="${UI.esc(s.label)}" src="${UI.esc(s.src)}">`).join('')}
    </video>
    <div class="ax-bright" id="ax-bright"></div>
    <div class="ax-spinner" id="ax-spinner" hidden><div class="spin"></div><span>${I18N.t('buffering')}</span></div>
    <div class="ax-flash" id="ax-flash" hidden></div>
    <div class="ax-error" id="ax-error" hidden><p>⚠️ ${I18N.t('player_error')}</p>
      <button class="btn primary small" id="ax-retry">↻ ${I18N.t('retry_playback')}</button></div>
    <button class="ax-center-play" id="ax-center" aria-label="play">▶</button>
    <div class="ax-top ax-ui">
      <span class="ax-title">${UI.esc(UI.title(m))} · ${I18N.t('episode')} ${episode}</span>
      <span class="spacer"></span>
      <button class="ax-btn" id="ax-eps-btn" aria-label="${I18N.t('episodes_drawer')}">☰ ${I18N.t('episodes_drawer')}</button>
      <button class="ax-btn" id="ax-settings-btn" aria-label="${I18N.t('player_settings')}">⚙️</button>
    </div>
    <button class="ax-skip" id="ax-skip" hidden></button>
    <div class="ax-nextcard" id="ax-nextcard" hidden>
      <p>${I18N.t('next_in')} <strong id="ax-next-count">8</strong></p>
      <div class="btn-row" style="justify-content:center;margin-top:8px">
        <button class="btn primary small" id="ax-next-now">${I18N.t('play_now')}</button>
        <button class="btn ghost small" id="ax-next-cancel">${I18N.t('cancel')}</button>
      </div>
    </div>
    <div class="ax-bottom ax-ui">
      <input type="range" id="ax-seek" min="0" max="1000" value="0" aria-label="seek">
      <div class="ax-controls">
        <button class="ax-btn big" id="ax-play" aria-label="play/pause">▶</button>
        <button class="ax-btn" id="ax-back" aria-label="${I18N.t('seek_back')}">↺10</button>
        <button class="ax-btn" id="ax-fwd" aria-label="${I18N.t('seek_fwd')}">10↻</button>
        <button class="ax-btn" id="ax-prev" ${episode<=1?'disabled':''} aria-label="${I18N.t('prev_ep')}">⏮</button>
        <button class="ax-btn" id="ax-next" ${episode>=total?'disabled':''} aria-label="${I18N.t('next_ep')}">⏭</button>
        <span class="ax-time" id="ax-time">0:00 / 0:00</span>
        <span class="spacer"></span>
        <button class="ax-btn" id="ax-mute" aria-label="${I18N.t('volume')}">🔊</button>
        <input type="range" id="ax-volume" min="0" max="100" value="${st.volume}" aria-label="${I18N.t('volume')}">
        <button class="ax-btn" id="ax-pip" aria-label="${I18N.t('pip')}" hidden>🗔</button>
        <button class="ax-btn" id="ax-fs" aria-label="${I18N.t('fullscreen')}">⛶</button>
      </div>
    </div>
    <div class="ax-menu" id="ax-menu" hidden>
      <h4>⚙️ ${I18N.t('player_settings')}</h4>
      <div class="field"><label>${I18N.t('speed')}</label>
        <select id="ax-speed" class="input">${[0.5,0.75,1,1.25,1.5,1.75,2].map(s=>
          `<option value="${s}" ${Number(st.defaultSpeed)===s?'selected':''}>${s}x</option>`).join('')}</select></div>
      <div class="field"><label>${I18N.t('server_quality')}</label>
        ${source.qualities&&source.qualities.length?
          `<select id="ax-quality" class="input"><option value="">${I18N.t('auto_quality')}</option>
           ${source.qualities.map((q,i)=>`<option value="${i}" ${st.quality===q.label?'selected':''}>${UI.esc(q.label)}</option>`).join('')}</select>`
          :`<select class="input" disabled><option>${I18N.t('auto_quality')} — ${I18N.t('quality_source')}</option></select>`}</div>
      <div class="field"><label>${I18N.t('audio_track')}</label>
        <select id="ax-audio" class="input" disabled><option>${I18N.t('not_available')}</option></select></div>
      <div class="field"><label>☀️ ${I18N.t('brightness')} <span id="ax-bright-v">${st.brightness}%</span></label>
        <input type="range" id="ax-brightness" min="30" max="130" value="${st.brightness}" style="width:100%"></div>
      <div class="field"><label>${I18N.t('subtitles')}</label>
        <select id="ax-sub" class="input"><option value="off">—</option>
        ${subs.map(s=>`<option value="${UI.esc(s.lang)}" ${st.subLang===s.lang?'selected':''}>${UI.esc(s.label)}</option>`).join('')}
        </select></div>
    </div>
  </div>
  <div class="ax-drawer" id="ax-drawer" hidden>
    <h3>${I18N.t('episodes')} (${total})</h3>
    ${opts.seasons&&opts.seasons.length>1?`<div class="season-tabs" id="ax-season-tabs" role="tablist" aria-label="${I18N.t('seasons')}">
      ${opts.seasons.map(sn=>`<button role="tab" data-season-id="${UI.esc(sn.id)}" class="${String(sn.id)===String(m.id)?'active':''}">${UI.esc(sn.label)}</button>`).join('')}</div>`:''}
    <div class="ep-grid">${eps.map(n=>{
      const wp=Store.state.watchProgress[m.id];
      const done=Store.listStatus(m.id)==='COMPLETED'||(wp&&n<wp.episode);
      const partial=wp&&n===wp.episode&&wp.position>5;
      return `<button data-ep="${n}" class="${n===episode?'current':''} ${done?'done':''} ${partial?'partial':''}"
      title="${UI.esc((opts.epTitles&&opts.epTitles[n])||'')}${done?' · '+I18N.t('watched'):partial?' · '+I18N.t('partial'):''}">${n}${done?' ✓':partial?' ◐':''}</button>`;}).join('')}</div>
    <p class="card-sub">👆 ${I18N.t('swipe_hint')}</p>
  </div>
  <div class="panel"><h3>${I18N.t('subtitles')}</h3>
    <div class="filters">
      <div class="field"><label>${I18N.t('sub_size')} <span id="ax-subsize-v">${st.subSize}%</span></label>
        <input id="ax-subsize" type="range" min="60" max="180" value="${st.subSize}" style="width:100%"></div>
      <div class="field"><label>${I18N.t('sub_color')}</label>
        <input id="ax-subcolor" type="color" value="${st.subColor}" style="width:100%;min-height:50px"></div>
      <div class="field"><label>${I18N.t('sub_bg')}</label>
        <input id="ax-subbg" type="color" value="#000000" style="width:100%;min-height:50px"></div>
      <div class="field"><label>${I18N.t('sub_pos')}</label>
        <input id="ax-subpos" type="range" min="70" max="98" value="${st.subPos}" style="width:100%"></div>
      <div class="field"><label>${I18N.t('sub_offset')} <span id="ax-suboff-v">${st.subOffset||0}s</span></label>
        <input id="ax-suboff" type="range" min="-5" max="5" step="0.5" value="${st.subOffset||0}" style="width:100%"></div>
    </div>
    <label class="switch-row"><span>${I18N.t('auto_next')}</span>
      <input type="checkbox" id="ax-autonext" ${st.autoNext?'checked':''}></label>
    ${!source.intro&&!source.outro?`<p class="card-sub">${I18N.t('skip_intro')} / ${I18N.t('skip_outro')}: ${I18N.t('not_available')}</p>`:''}
    ${resume?`<p class="card-sub">⏯ ${I18N.t('resume_from')} ${fmt(resume)}</p>`:''}
  </div>`);
  const $=id=>document.getElementById(id);
  const stage=$('ax-stage'),v=$('ax-video');
  /* initial source (default-quality match when provider offers levels) */
  let initialSrc=source.src;
  if(source.qualities&&st.quality&&st.quality!=='auto'){
    const q=source.qualities.find(q=>q.label===st.quality);
    if(q)initialSrc=q.src;
  }
  let hls=null;
  function attachSource(src){
    if(hls){try{hls.destroy();}catch(e){}hls=null;}
    const isHls=source.type==='hls'||/\.m3u8(\?|$)/.test(src||'');
    if(isHls&&!v.canPlayType('application/vnd.apple.mpegurl')){
      /* Adaptive streaming via hls.js (CDN) only for authorized HLS sources. */
      const start=()=>{
        if(window.Hls&&window.Hls.isSupported()){
          hls=new window.Hls({capLevelToPlayerSize:!!st.dataSaver});
          hls.loadSource(src);hls.attachMedia(v);
          hls.on(window.Hls.Events.ERROR,(ev,data)=>{
            if(data&&data.fatal){if(data.type==='networkError')hls.startLoad();
              else if(data.type==='mediaError')hls.recoverMediaError();
              else showError();}});
        }else showError();
      };
      if(window.Hls)start();
      else{const sc=document.createElement('script');
        sc.src='https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
        sc.onload=start;sc.onerror=showError;document.head.appendChild(sc);}
    }else v.src=src;
  }
  function showError(){const e=$('ax-error');if(e)e.hidden=false;const sp=$('ax-spinner');if(sp)sp.hidden=true;}
  attachSource(initialSrc);
  v.playbackRate=Number(st.defaultSpeed)||1;
  v.volume=Math.min(1,Math.max(0,(st.volume==null?100:st.volume)/100));
  const applyBrightness=()=>{
    $('ax-bright').style.background=st.brightness<100?
      `rgba(0,0,0,${(100-st.brightness)/100})`:'transparent';
    v.style.filter=st.brightness>100?`brightness(${st.brightness/100})`:'';
    const bv=$('ax-bright-v');if(bv)bv.textContent=st.brightness+'%';
  };
  const applyCue=()=>{
    let style=document.getElementById('cue-style');
    if(!style){style=document.createElement('style');style.id='cue-style';document.head.appendChild(style);}
    style.textContent=`video::cue{font-size:${st.subSize}%;color:${st.subColor};background:${st.subBg};font-family:'Cairo',sans-serif;font-weight:700}`;
    for(const tr of v.textTracks){tr.mode=(tr.language===st.subLang)?'showing':'disabled';
      if(tr.cues)for(const c of tr.cues){
        if(c._origStart===undefined){c._origStart=c.startTime;c._origEnd=c.endTime;}
        c.startTime=Math.max(0,c._origStart+(Number(st.subOffset)||0));
        c.endTime=Math.max(c.startTime+0.1,c._origEnd+(Number(st.subOffset)||0));
        c.line=st.subPos;}}
  };
  /* controls auto-hide */
  let hideTimer=null;
  const showUI=()=>{stage.classList.remove('ax-hide-ui');
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>{if(!v.paused)stage.classList.add('ax-hide-ui');},3000);};
  const save=()=>{if(v.duration)Store.saveWatch(m,episode,v.currentTime,v.duration);};
  const flash=txt=>{const f=$('ax-flash');if(!f)return;f.textContent=txt;f.hidden=false;
    f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
    setTimeout(()=>{f.hidden=true;},650);};
  const seekBy=d=>{v.currentTime=Math.min(Math.max(0,v.currentTime+d),v.duration||1e9);
    flash(d>0?'⏩ +10':'⏪ −10');showUI();};
  const togglePlay=()=>{if(v.paused)v.play().catch(()=>{});else v.pause();showUI();};
  async function goEpisode(n){
    save();
    let src=null,nextMedia=m;
    if(opts.resolveMedia){try{const r=await opts.resolveMedia(n);
      if(r){nextMedia=r.media||m;src=r.source;}}catch(e){}}
    if(!src&&opts.resolveEpisode){try{src=await opts.resolveEpisode(n);}catch(e){}}
    if(!src&&source.test)src=Providers.testSource();
    if(!src){UI.toast('⚖️ '+I18N.t('provider_dependent'));return;}
    openPlayer(nextMedia,n,src,opts);
  }
  /* wiring */
  $('ax-play').onclick=togglePlay;
  $('ax-center').onclick=togglePlay;
  $('ax-back').onclick=()=>seekBy(-10);
  $('ax-fwd').onclick=()=>seekBy(10);
  $('ax-prev').onclick=()=>goEpisode(episode-1);
  $('ax-next').onclick=()=>goEpisode(episode+1);
  $('ax-fs').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else{await stage.requestFullscreen();
        if(screen.orientation&&screen.orientation.lock)
          screen.orientation.lock('landscape').catch(()=>{});}
    }catch(e){}};
  if(document.pictureInPictureEnabled&&!v.disablePictureInPicture){
    const pip=$('ax-pip');pip.hidden=false;
    pip.onclick=async()=>{try{
      if(document.pictureInPictureElement)await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    }catch(e){UI.toast(I18N.t('not_available'));}};
  }
  $('ax-mute').onclick=()=>{v.muted=!v.muted;$('ax-mute').textContent=v.muted?'🔇':'🔊';};
  $('ax-volume').oninput=e=>{st.volume=Number(e.target.value);v.volume=st.volume/100;
    v.muted=st.volume===0;$('ax-mute').textContent=v.muted?'🔇':'🔊';Store.save();};
  $('ax-settings-btn').onclick=()=>{const menu=$('ax-menu');menu.hidden=!menu.hidden;showUI();};
  $('ax-eps-btn').onclick=()=>{const d=$('ax-drawer');d.hidden=!d.hidden;
    if(!d.hidden)d.scrollIntoView({behavior:'smooth',block:'nearest'});};
  document.querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>goEpisode(Number(b.dataset.ep)));
  $('ax-speed').onchange=e=>{v.playbackRate=Number(e.target.value);
    st.defaultSpeed=v.playbackRate;Store.save();};
  const qualitySel=$('ax-quality');
  if(qualitySel)qualitySel.onchange=()=>{
    const q=source.qualities[Number(qualitySel.value)];
    const t=v.currentTime,wasPlaying=!v.paused;
    attachSource(q?q.src:source.src);
    v.addEventListener('loadedmetadata',function once(){
      v.removeEventListener('loadedmetadata',once);v.currentTime=t;
      if(wasPlaying)v.play().catch(()=>{});});
    st.quality=q?q.label:'auto';Store.save();};
  $('ax-brightness').oninput=e=>{st.brightness=Number(e.target.value);Store.save();applyBrightness();};
  $('ax-sub').onchange=e=>{st.subLang=e.target.value;Store.save();applyCue();};
  $('ax-subsize').oninput=e=>{st.subSize=Number(e.target.value);
    $('ax-subsize-v').textContent=st.subSize+'%';Store.save();applyCue();};
  $('ax-subcolor').oninput=e=>{st.subColor=e.target.value;Store.save();applyCue();};
  $('ax-subbg').oninput=e=>{
    const hex=e.target.value;
    const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
    st.subBg=`rgba(${r},${g},${b},.65)`;Store.save();applyCue();};
  $('ax-subpos').oninput=e=>{st.subPos=Number(e.target.value);Store.save();applyCue();};
  const subOff=$('ax-suboff');
  if(subOff)subOff.oninput=e=>{st.subOffset=Number(e.target.value);
    $('ax-suboff-v').textContent=st.subOffset+'s';Store.save();applyCue();};
  $('ax-autonext').onchange=e=>{st.autoNext=e.target.checked;Store.save();};
  /* seek bar */
  const seek=$('ax-seek');
  let seeking=false;
  seek.addEventListener('input',()=>{seeking=true;
    if(v.duration)$('ax-time').textContent=fmt(seek.value/1000*v.duration)+' / '+fmt(v.duration);});
  seek.addEventListener('change',()=>{if(v.duration)v.currentTime=seek.value/1000*v.duration;
    seeking=false;showUI();});
  /* stage tap / double-tap */
  let lastTap=0,lastX=0,clickTimer=null;
  stage.addEventListener('click',e=>{
    if(e.target.closest('button,input,select,.ax-menu,.ax-nextcard'))return;
    const now=Date.now(),rect=stage.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;
    if(now-lastTap<320&&Math.abs(x-lastX)<0.35){
      clearTimeout(clickTimer);lastTap=0;
      seekBy(x<0.5?-10:10);return;
    }
    lastTap=now;lastX=x;
    clearTimeout(clickTimer);
    clickTimer=setTimeout(()=>{
      if(stage.classList.contains('ax-hide-ui'))showUI();
      else if(x>0.35&&x<0.65)togglePlay();
      else stage.classList.add('ax-hide-ui');
    },330);
  });
  stage.addEventListener('mousemove',showUI);
  stage.addEventListener('keydown',e=>{
    if(e.code==='Space'){e.preventDefault();togglePlay();}
    if(e.code==='ArrowRight')seekBy(10);
    if(e.code==='ArrowLeft')seekBy(-10);
  });
  /* playback events */
  let skippedIntro=false,skippedOutro=false,nextTimer=null;
  v.addEventListener('loadedmetadata',()=>{
    if(resume&&resume<v.duration-5)v.currentTime=resume;
    applyCue();
    /* audio tracks: enable selector only when the source really has >1 */
    const at=v.audioTracks;
    if(at&&at.length>1){
      const sel=$('ax-audio');sel.disabled=false;
      sel.innerHTML=Array.from(at).map((t,i)=>
        `<option value="${i}" ${t.enabled?'selected':''}>${UI.esc(t.label||t.language||('Track '+(i+1)))}</option>`).join('');
      const pref=Array.from(at).findIndex(t=>(t.language||'').startsWith(st.audioLang||'ja'));
      if(pref>=0){Array.from(at).forEach((t,i)=>{t.enabled=i===pref;});sel.value=String(pref);}
      sel.onchange=()=>{Array.from(at).forEach((t,i)=>{t.enabled=i===Number(sel.value);});
        const t=at[Number(sel.value)];if(t&&t.language){st.audioLang=t.language.slice(0,2);Store.save();}};
    }
  });
  v.addEventListener('play',()=>{const b=$('ax-play'),c=$('ax-center');
    if(b)b.textContent='⏸';if(c)c.hidden=true;showUI();});
  v.addEventListener('pause',()=>{const b=$('ax-play'),c=$('ax-center');
    if(b)b.textContent='▶';if(c)c.hidden=false;
    stage.classList.remove('ax-hide-ui');save();});
  const spin=show=>{const sp=$('ax-spinner');if(sp)sp.hidden=!show;};
  v.addEventListener('waiting',()=>spin(true));
  v.addEventListener('playing',()=>spin(false));
  v.addEventListener('canplay',()=>spin(false));
  v.addEventListener('timeupdate',()=>{
    if(!seeking&&v.duration)seek.value=Math.round(v.currentTime/v.duration*1000);
    const timeEl=$('ax-time');if(timeEl)timeEl.textContent=fmt(v.currentTime)+' / '+fmt(v.duration);
    if(v.buffered.length&&v.duration){
      const pct=v.buffered.end(v.buffered.length-1)/v.duration*100;
      const played=v.currentTime/v.duration*100;
      seek.style.background=`linear-gradient(90deg,var(--purple) ${played}%,rgba(255,255,255,.45) ${played}%,rgba(255,255,255,.45) ${pct}%,rgba(255,255,255,.18) ${pct}%)`;
    }
    /* skip intro/outro only with real timing data from the provider */
    const skipBtn=$('ax-skip');let range=null,label='';
    if(source.intro&&v.currentTime>=source.intro.start&&v.currentTime<source.intro.end){
      range=source.intro;label=I18N.t('skip_intro');
      if(st.autoSkipIntro&&!skippedIntro){skippedIntro=true;v.currentTime=source.intro.end;range=null;}
    }else if(source.outro&&v.currentTime>=source.outro.start&&v.currentTime<source.outro.end){
      range=source.outro;label=I18N.t('skip_outro');
      if(st.autoSkipIntro&&!skippedOutro){skippedOutro=true;v.currentTime=source.outro.end;range=null;}
    }
    if(range&&skipBtn){skipBtn.hidden=false;skipBtn.textContent='⏭ '+label;
      skipBtn.onclick=()=>{v.currentTime=range.end;skipBtn.hidden=true;};}
    else if(skipBtn)skipBtn.hidden=true;
  });
  const saveTimer=setInterval(()=>{if(!document.contains(v)){clearInterval(saveTimer);return;}
    if(!v.paused)save();},4000);
  document.addEventListener('animex:sheetclose',function onClose(){
    document.removeEventListener('animex:sheetclose',onClose);
    if(nextTimer)clearInterval(nextTimer);
    save();try{v.pause();}catch(e){}});
  v.addEventListener('ended',()=>{
    save();
    if(st.autoNext&&episode<total){
      const card=$('ax-nextcard');if(!card)return;card.hidden=false;
      let n=8;$('ax-next-count').textContent=n;
      nextTimer=setInterval(()=>{n--;const c=$('ax-next-count');
        if(!c||!document.contains(v)){clearInterval(nextTimer);return;}
        c.textContent=n;
        if(n<=0){clearInterval(nextTimer);goEpisode(episode+1);}},1000);
      $('ax-next-now').onclick=()=>{clearInterval(nextTimer);goEpisode(episode+1);};
      $('ax-next-cancel').onclick=()=>{clearInterval(nextTimer);card.hidden=true;};
    }
  });
  /* Media Session (lock-screen / headset controls) */
  if('mediaSession'in navigator){
    try{
      navigator.mediaSession.metadata=new MediaMetadata({
        title:UI.title(m)+' — '+I18N.t('episode')+' '+episode,artist:'ANIME X',
        artwork:UI.cover(m)?[{src:UI.cover(m),sizes:'512x512'}]:[]});
      navigator.mediaSession.setActionHandler('play',()=>v.play().catch(()=>{}));
      navigator.mediaSession.setActionHandler('pause',()=>v.pause());
      navigator.mediaSession.setActionHandler('seekbackward',()=>seekBy(-10));
      navigator.mediaSession.setActionHandler('seekforward',()=>seekBy(10));
      navigator.mediaSession.setActionHandler('previoustrack',episode>1?()=>goEpisode(episode-1):null);
      navigator.mediaSession.setActionHandler('nexttrack',episode<total?()=>goEpisode(episode+1):null);
    }catch(e){}
  }
  /* error recovery */
  let errRetries=0;
  v.addEventListener('error',()=>{
    if(errRetries<2){errRetries++;const t=v.currentTime;
      setTimeout(()=>{attachSource(initialSrc);
        v.addEventListener('loadedmetadata',function once(){
          v.removeEventListener('loadedmetadata',once);if(t)v.currentTime=t;
          v.play().catch(()=>{});});},800*errRetries);}
    else showError();
  },true);
  const retryBtn=$('ax-retry');
  if(retryBtn)retryBtn.onclick=()=>{const e=$('ax-error');if(e)e.hidden=true;errRetries=0;
    attachSource(initialSrc);v.load&&v.load();v.play().catch(()=>{});};
  /* gestures: vertical drag left=brightness, right=volume;
     horizontal swipe = episode nav with accidental-swipe protection
     (min 90px, mostly-horizontal, <700ms, not starting at screen edge). */
  let touch=null;
  stage.addEventListener('touchstart',e=>{
    if(e.target.closest('button,input,select,.ax-menu,.ax-nextcard'))return;
    const t=e.touches[0];touch={x:t.clientX,y:t.clientY,at:Date.now(),
      bright:st.brightness,vol:st.volume,mode:null};
  },{passive:true});
  stage.addEventListener('touchmove',e=>{
    if(!touch)return;const t=e.touches[0];
    const dx=t.clientX-touch.x,dy=t.clientY-touch.y;
    if(!touch.mode&&Math.max(Math.abs(dx),Math.abs(dy))>24)
      touch.mode=Math.abs(dy)>Math.abs(dx)?'v':'h';
    if(touch.mode==='v'){
      const rect=stage.getBoundingClientRect();
      const delta=-dy/rect.height*100;
      if(touch.x-rect.left<rect.width/2){
        st.brightness=Math.min(130,Math.max(30,Math.round(touch.bright+delta)));
        applyBrightness();flash('☀️ '+st.brightness+'%');
      }else{
        st.volume=Math.min(100,Math.max(0,Math.round(touch.vol+delta)));
        v.volume=st.volume/100;v.muted=st.volume===0;
        $('ax-volume').value=st.volume;flash('🔊 '+st.volume+'%');
      }
    }
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!touch)return;const t=e.changedTouches[0];
    const dx=t.clientX-touch.x,dy=t.clientY-touch.y,dt=Date.now()-touch.at;
    const rect=stage.getBoundingClientRect();
    const edgeStart=touch.x-rect.left<24||rect.right-touch.x<24;
    if(touch.mode==='v')Store.save();
    else if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*2&&dt<700&&!edgeStart){
      const rtl=document.dir==='rtl';
      const next=rtl?dx>0:dx<0;
      if(next&&episode<total){flash('⏭ '+I18N.t('episode')+' '+(episode+1));goEpisode(episode+1);}
      else if(!next&&episode>1){flash('⏮ '+I18N.t('episode')+' '+(episode-1));goEpisode(episode-1);}
    }
    touch=null;
  },{passive:true});
  /* season switching from drawer (remembers last season per anime) */
  document.querySelectorAll('[data-season-id]').forEach(b=>b.onclick=async()=>{
    const sn=(opts.seasons||[]).find(x=>String(x.id)===b.dataset.seasonId);
    if(!sn||String(sn.id)===String(m.id))return;
    Store.state.lastSeason[opts.rootId||m.id]=sn.id;Store.save();
    save();
    let src=null;
    if(sn.resolveEpisode){try{src=await sn.resolveEpisode(1);}catch(e){}}
    if(!src&&source.test)src=Providers.testSource();
    if(!src){UI.toast('⚖️ '+I18N.t('provider_dependent'));return;}
    openPlayer(sn.media||m,1,src,Object.assign({},opts,{total:sn.total||opts.total,
      epTitles:sn.epTitles||{},resolveEpisode:sn.resolveEpisode||opts.resolveEpisode}));
  });
  applyBrightness();applyCue();showUI();
  v.play().catch(()=>{/* autoplay may need a tap; center button is visible */});
}
window.Player={openPlayer,legalProviders,TEST_STREAM};
})();
