/* ANIME X app — router & pages. Version 1.0.0 */
(function(){
const view=document.getElementById('view');
const GENRES=['Action','Adventure','Comedy','Drama','Fantasy','Horror','Mecha','Music','Mystery','Psychological','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Thriller'];
const NAV=[['home','🏠'],['anime','🎬'],['manga','📚'],['manhwa','📖'],['calendar','🗓️'],['mylist','⭐'],['downloads','⬇️'],['profile','👤']];
function renderNav(route){
  document.getElementById('topnav').innerHTML=NAV.map(([r])=>
    `<a href="#/${r}" class="${route===r?'active':''}">${I18N.t(r)}</a>`).join('');
  document.getElementById('bottomnav').innerHTML=NAV.map(([r,ic])=>
    `<a href="#/${r}" class="${route===r?'active':''}" aria-label="${I18N.t(r)}"><span class="ic">${ic}</span>${I18N.t(r)}</a>`).join('');
  const u=Store.user();
  document.getElementById('btn-profile').textContent=u?u.avatar:'👤';
  const ann=Store.state.admin.announcement;
  const annEl=document.getElementById('announce');
  annEl.hidden=!ann;annEl.textContent=ann?'📢 '+ann:'';
  updateNotifDot();
}
function setView(html){view.innerHTML=html;view.focus({preventScroll:true});window.scrollTo(0,0);}
function continueItems(kind){
  const src=kind==='watch'?Store.state.watchProgress:Store.state.readProgress;
  return Object.values(src).sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,12);
}
function progressExtra(kind){
  return item=>{
    const p=(kind==='watch'?Store.state.watchProgress:Store.state.readProgress)[item.id];
    if(!p)return '';
    const pct=kind==='watch'&&p.duration?Math.min(100,Math.round(p.position/p.duration*100)):0;
    const label=kind==='watch'?`${I18N.t('episode')} ${p.episode}`:`${I18N.t('chapter')} ${p.chapter}`;
    return `<div class="card-sub">${label}${pct?' · '+pct+'%':''}</div>${pct?`<div class="progress"><i style="width:${pct}%"></i></div>`:''}`;
  };
}
async function pageHome(){
  setView(UI.loading(8));
  try{
    const[trending,popular,updated,upcoming,manga,manhwa,airing]=await Promise.all([
      API.list({type:'ANIME',sort:['TRENDING_DESC']}),
      API.list({type:'ANIME',sort:['POPULARITY_DESC']}),
      API.list({type:'ANIME',sort:['UPDATED_AT_DESC'],status:'RELEASING'}),
      API.list({type:'ANIME',sort:['POPULARITY_DESC'],status:'NOT_YET_RELEASED'}),
      API.list({type:'MANGA',sort:['POPULARITY_DESC'],country:'JP'}),
      API.list({type:'MANGA',sort:['POPULARITY_DESC'],country:'KR'}),
      API.airing(2).catch(()=>[])
    ]);
    const featuredIds=Store.state.admin.featuredIds;
    const hero=trending.find(m=>featuredIds.includes(m.id))||trending.find(m=>m.banner)||trending[0];
    const cw=continueItems('watch').map(p=>p.snapshot);
    const cr=continueItems('read').map(p=>p.snapshot);
    const myGenres=[...new Set(Object.values(Store.state.lists).flatMap(e=>e.snapshot.genres||[]))];
    let recommended=popular;
    if(myGenres.length){
      try{recommended=await API.list({type:'ANIME',sort:['SCORE_DESC'],genre:myGenres[0]});}catch(e){}
    }
    const recentEps=[...airing].sort((a,b)=>b.airingAt-a.airingAt).slice(0,12).map(s=>s.media);
    setView(`
    ${hero?`<section class="hero">${hero.banner||hero.cover?`<img class="bg" src="${UI.esc(hero.banner||hero.cover)}" alt="">`:''}
      <div class="hero-body"><div class="kicker">🔥 ${I18N.t('featured')} · ${I18N.t('trending')}</div>
      <h1>${UI.esc(UI.title(hero))}</h1>
      <div class="meta-row">${hero.score?`<span class="chip gold">★ ${(hero.score/10).toFixed(1)}</span>`:''}
      ${hero.year?`<span class="chip">${hero.year}</span>`:''}
      ${(hero.genres||[]).slice(0,3).map(g=>`<span class="chip">${UI.esc(g)}</span>`).join('')}
      ${hero.episodes?`<span class="chip">${hero.episodes} ${I18N.t('episodes')}</span>`:''}</div>
      <p>${UI.esc(hero.description||'')}</p>
      <div class="btn-row"><a class="btn primary" href="#/title/${encodeURIComponent(hero.id)}">${I18N.t('watch')}</a>
      <button class="btn ghost" data-add="${UI.esc(hero.id)}">${Store.listStatus(hero.id)?I18N.t('in_list'):I18N.t('add_list')}</button></div>
      </div></section>`:''}
    ${cw.length?UI.rail('▶ '+I18N.t('continue_watching'),cw,progressExtra('watch')):''}
    ${cr.length?UI.rail('📖 '+I18N.t('continue_reading'),cr,progressExtra('read')):''}
    ${UI.rail('🔥 '+I18N.t('trending'),trending)}
    ${UI.rail('⭐ '+I18N.t('popular'),popular)}
    ${recentEps.length?UI.rail('🆕 '+I18N.t('recent_eps'),recentEps):''}
    ${UI.rail('🔄 '+I18N.t('updated'),updated)}
    ${UI.rail('💜 '+I18N.t('recommended'),recommended)}
    ${UI.rail('🗓️ '+I18N.t('upcoming'),upcoming)}
    ${UI.rail('📚 '+I18N.t('popular_manga'),[...manga.slice(0,10),...manhwa.slice(0,10)])}
    `);
    const addBtn=view.querySelector('[data-add]');
    if(addBtn&&hero)addBtn.onclick=()=>{
      if(Store.listStatus(hero.id)){Store.setList(hero,null);addBtn.textContent=I18N.t('add_list');}
      else{Store.setList(hero,'PLANNED');addBtn.textContent=I18N.t('in_list');UI.toast('⭐ '+UI.title(hero));}
    };
  }catch(e){Store.logError(e.message);setView(UI.errorState());}
}
async function pageBrowse(kind){
  const conf={anime:{type:'ANIME'},manga:{type:'MANGA',country:'JP'},manhwa:{type:'MANGA',country:'KR'}}[kind];
  const hidden=Store.state.admin.hiddenGenres||[];
  setView(`<h1 style="font-weight:900">${I18N.t(kind)}</h1>
  <div class="tabs" id="genre-tabs"><button data-g="" class="active">${I18N.t('all')}</button>
  ${GENRES.filter(g=>!hidden.includes(g)).map(g=>`<button data-g="${g}">${g}</button>`).join('')}</div>
  <div class="tabs" id="sort-tabs">
    <button data-s="TRENDING_DESC" class="active">🔥 ${I18N.t('trending')}</button>
    <button data-s="POPULARITY_DESC">⭐ ${I18N.t('popular')}</button>
    <button data-s="SCORE_DESC">🏆 ${I18N.t('rating')}</button>
    <button data-s="START_DATE_DESC">🆕 ${I18N.t('year')}</button></div>
  <div id="browse-results">${UI.loading(12)}</div>`);
  let genre='',sort='TRENDING_DESC';
  async function load(){
    const box=document.getElementById('browse-results');box.innerHTML=UI.loading(12);
    try{
      const items=await API.list({...conf,sort:[sort],genre:genre||undefined,perPage:30});
      box.innerHTML=items.length?UI.grid(items):UI.state('🔍',I18N.t('empty'),'');
    }catch(e){box.innerHTML=UI.errorState();}
  }
  document.querySelectorAll('#genre-tabs button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#genre-tabs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');genre=b.dataset.g;load();});
  document.querySelectorAll('#sort-tabs button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#sort-tabs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');sort=b.dataset.s;load();});
  load();
}

async function pageDetail(id){
  setView(UI.loading(4));
  let m;
  try{m=await API.detail(id);}catch(e){setView(UI.errorState());return;}
  const isManga=m.type==='MANGA';
  const status=Store.listStatus(m.id);
  const fav=!!Store.state.favorites[m.id];
  const spoiler=Store.state.settings.spoiler;
  const kv=[[I18N.t('rating'),m.score?'★ '+(m.score/10).toFixed(1)+' / 10':'—'],
    [I18N.t('year'),m.year||'—'],[I18N.t('season'),m.season||'—'],
    [I18N.t('status'),UI.statusLabel(m.status)||'—'],
    [isManga?I18N.t('chapters'):I18N.t('episodes'),(isManga?m.chapters:m.episodes)||'—'],
    [I18N.t('format'),m.format||'—'],[I18N.t('studio'),(m.studios||[]).join(', ')||'—'],
    [I18N.t('genres'),(m.genres||[]).join(' • ')||'—']];
  setView(`
  <section class="detail-hero">
    ${m.banner?`<img class="banner" src="${UI.esc(m.banner)}" alt="">`:'<div style="height:190px"></div>'}
    <div class="detail-head">
      ${m.cover?`<img class="poster" src="${UI.esc(m.cover)}" alt="${UI.esc(UI.title(m))}">`:''}
      <div style="flex:1;min-width:240px">
        <h1>${UI.esc(UI.title(m))}</h1>
        <div class="alt-titles">${[m.title.romaji,m.title.native].filter(Boolean).map(UI.esc).join(' · ')}</div>
        <div class="meta-row" style="margin-top:10px">
          ${m.score?`<span class="chip gold">★ ${(m.score/10).toFixed(1)}</span>`:''}
          ${m.year?`<span class="chip">${m.year}</span>`:''}
          ${(m.genres||[]).slice(0,4).map(g=>`<span class="chip">${UI.esc(g)}</span>`).join('')}
          ${m.nextAiring?`<span class="chip red">🗓️ ${I18N.t('episode')} ${m.nextAiring.episode} · ${new Date(m.nextAiring.airingAt*1000).toLocaleString(I18N.lang==='ar'?'ar-EG':I18N.lang)}</span>`:''}
        </div>
        <div class="btn-row">
          ${isManga?`<button class="btn primary" id="btn-read">${I18N.t('read')}</button>`
                   :`<button class="btn primary" id="btn-watch">${I18N.t('watch')}</button>`}
          <button class="btn" id="btn-list">${status?I18N.t('in_list'):I18N.t('add_list')}</button>
          <button class="btn" id="btn-watching">${I18N.t('watching')}</button>
          <button class="btn" id="btn-completed">✓ ${I18N.t('completed')}</button>
          <button class="btn" id="btn-fav">${fav?'❤️':'🤍'} ${I18N.t('favorites')}</button>
          <button class="btn ghost" id="btn-share">↗ ${I18N.t('share')}</button>
          <button class="btn ghost" id="btn-collection">🗂️ ${I18N.t('collections')}</button>
        </div>
      </div>
    </div>
  </section>
  <div class="panel"><h3>${I18N.t('synopsis')}</h3>
    <p class="synopsis ${spoiler?'blurred':''}" id="synopsis">${UI.esc(m.description||'—')}</p>
    ${spoiler?`<button class="btn small" id="btn-reveal">👁️ ${I18N.t('reveal')}</button>`:''}
  </div>
  <div class="panel"><div class="kv">${kv.map(([k,v])=>`<div><b>${UI.esc(k)}</b>${UI.esc(v)}</div>`).join('')}</div></div>
  <div id="watch-zone"></div>
  ${m.relations&&m.relations.length?UI.rail('🔗 '+I18N.t('related'),m.relations.map(r=>r.media)):''}
  ${m.recommendations&&m.recommendations.length?UI.rail('💜 '+I18N.t('similar'),m.recommendations):''}
  `);
  const zone=document.getElementById('watch-zone');
  if(isManga){
    zone.innerHTML=Player.legalProviders(m);
    const t=document.getElementById('btn-test-stream');
    if(t)t.textContent=I18N.t('read')+' (demo)';
    if(t)t.onclick=()=>Reader.openReader(m);
    document.getElementById('btn-read').onclick=()=>Reader.openReader(m);
  }else{
    document.getElementById('btn-watch').onclick=()=>{
      zone.innerHTML=Player.legalProviders(m);
      zone.scrollIntoView({behavior:'smooth'});
      const t=document.getElementById('btn-test-stream');
      if(t)t.onclick=()=>{const saved=Store.state.watchProgress[m.id];
        Player.openPlayer(m,saved?saved.episode:1);};
    };
  }
  document.getElementById('btn-list').onclick=e=>{
    if(Store.listStatus(m.id)){Store.setList(m,null);e.target.textContent=I18N.t('add_list');}
    else{Store.setList(m,'PLANNED');e.target.textContent=I18N.t('in_list');UI.toast('⭐');}};
  document.getElementById('btn-watching').onclick=()=>{Store.setList(m,'WATCHING');UI.toast('▶ '+I18N.t('watching'));};
  document.getElementById('btn-completed').onclick=()=>{Store.setList(m,'COMPLETED');UI.toast('✓ '+I18N.t('completed'));};
  document.getElementById('btn-fav').onclick=e=>{const on=Store.toggleFav(m);
    e.target.textContent=(on?'❤️':'🤍')+' '+I18N.t('favorites');};
  document.getElementById('btn-share').onclick=()=>UI.share(m);
  document.getElementById('btn-collection').onclick=()=>collectionPicker(m);
  const rev=document.getElementById('btn-reveal');
  if(rev)rev.onclick=()=>{document.getElementById('synopsis').classList.remove('blurred');rev.remove();};
}
function collectionPicker(m){
  const cols=Store.state.collections;
  UI.sheet(`<h2>🗂️ ${I18N.t('collections')}</h2>
  ${cols.length?cols.map(c=>`<div class="provider"><strong>${UI.esc(c.name)}</strong>
    <button class="btn small ${c.items.includes(m.id)?'primary':''}" data-col="${c.id}">${c.items.includes(m.id)?'✓':'+'}</button></div>`).join('')
    :`<p class="card-sub">${I18N.t('empty')}</p>`}
  <div class="field" style="margin-top:16px"><label>${I18N.t('new_collection')}</label>
  <input class="input" id="col-name" placeholder="⭐"></div>
  <button class="btn primary" id="col-create">+ ${I18N.t('new_collection')}</button>`);
  document.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{
    const c=Store.state.collections.find(x=>x.id===b.dataset.col);
    if(c.items.includes(m.id))c.items=c.items.filter(i=>i!==m.id);else c.items.push(m.id);
    Store.save();collectionPicker(m);});
  document.getElementById('col-create').onclick=()=>{
    const name=document.getElementById('col-name').value.trim();if(!name)return;
    Store.state.collections.push({id:'c'+Date.now(),name,items:[m.id]});Store.save();collectionPicker(m);};
}
async function pageCalendar(){
  setView(`<h1 style="font-weight:900">🗓️ ${I18N.t('calendar_title')}</h1><div id="cal">${UI.loading(6)}</div>`);
  try{
    const items=await API.airing(7);
    const byDay={};
    for(const s of items){
      const d=new Date(s.airingAt*1000);
      const key=d.toLocaleDateString(I18N.lang==='ar'?'ar-EG':I18N.lang,{weekday:'long',day:'numeric',month:'long'});
      (byDay[key]=byDay[key]||[]).push(s);
    }
    document.getElementById('cal').innerHTML=Object.keys(byDay).length?
      Object.entries(byDay).map(([day,list])=>`<div class="day-group"><h3>${UI.esc(day)}</h3>
      ${list.map(s=>`<a class="airing" href="#/title/${encodeURIComponent(s.media.id)}">
        ${s.media.cover?`<img src="${UI.esc(s.media.cover)}" alt="">`:''}
        <div class="grow"><strong>${UI.esc(UI.title(s.media))}</strong>
        <div class="card-sub">${I18N.t('episode')} ${s.episode} · ${new Date(s.airingAt*1000).toLocaleTimeString(I18N.lang==='ar'?'ar-EG':I18N.lang,{hour:'2-digit',minute:'2-digit'})}</div></div>
        ${s.media.score?`<span class="chip gold">★ ${(s.media.score/10).toFixed(1)}</span>`:''}</a>`).join('')}</div>`).join('')
      :UI.state('🗓️',I18N.t('empty'),'');
  }catch(e){document.getElementById('cal').innerHTML=UI.errorState();}
}
function pageMyList(){
  const statuses=['WATCHING','COMPLETED','PLANNED','PAUSED','DROPPED'];
  const entries=Object.values(Store.state.lists);
  setView(`<h1 style="font-weight:900">⭐ ${I18N.t('mylist')}</h1>
  <div class="tabs" id="list-tabs"><button data-s="" class="active">${I18N.t('all')} (${entries.length})</button>
  ${statuses.map(s=>`<button data-s="${s}">${I18N.t(s.toLowerCase())} (${entries.filter(e=>e.status===s).length})</button>`).join('')}</div>
  <div id="list-box"></div>
  ${Object.values(Store.state.favorites).length?UI.rail('❤️ '+I18N.t('favorites'),Object.values(Store.state.favorites)):''}
  ${Store.state.collections.length?`<section class="section"><div class="section-head"><h2>🗂️ ${I18N.t('collections')}</h2></div>
    ${Store.state.collections.map(c=>`<div class="panel"><h3>${UI.esc(c.name)} (${c.items.length})</h3>
    <button class="btn small danger" data-del-col="${c.id}">${I18N.t('delete')}</button></div>`).join('')}</section>`:''}`);
  function render(filter){
    const list=entries.filter(e=>!filter||e.status===filter);
    document.getElementById('list-box').innerHTML=list.length?
      `<div class="grid">${list.map(e=>UI.card(e.snapshot,
        `<label class="card-sub">${I18N.t('status')}</label>
         <select class="input" data-status="${UI.esc(e.snapshot.id)}" style="min-height:44px">
         ${statuses.map(s=>`<option value="${s}" ${s===e.status?'selected':''}>${I18N.t(s.toLowerCase())}</option>`).join('')}
         <option value="">✕ ${I18N.t('delete')}</option></select>`)).join('')}</div>`
      :UI.state('⭐',I18N.t('empty'),'');
    document.querySelectorAll('[data-status]').forEach(sel=>{
      sel.addEventListener('click',e=>e.preventDefault());
      sel.onchange=()=>{const entry=Store.state.lists[sel.dataset.status];
        if(!entry)return;
        if(sel.value)Store.setList(entry.snapshot,sel.value);else Store.setList(entry.snapshot,null);
        pageMyList();};});
  }
  document.querySelectorAll('#list-tabs button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#list-tabs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');render(b.dataset.s);});
  document.querySelectorAll('[data-del-col]').forEach(b=>b.onclick=()=>{
    Store.state.collections=Store.state.collections.filter(c=>c.id!==b.dataset.delCol);
    Store.save();pageMyList();});
  render('');
}
function pageDownloads(){
  const saved=[...Object.values(Store.state.lists).map(e=>e.snapshot),
               ...Object.values(Store.state.favorites)];
  const unique=[...new Map(saved.map(m=>[m.id,m])).values()];
  setView(`<h1 style="font-weight:900">⬇️ ${I18N.t('downloads')}</h1>
  <div class="panel"><p class="synopsis">⚖️ ${I18N.t('downloads_note')}</p>
  <div class="btn-row">
    <a class="btn primary" href="${Player.TEST_STREAM}" download target="_blank" rel="noopener">⬇️ Sintel trailer (test, CC-BY)</a>
    <button class="btn" id="dl-demo-pages">⬇️ Demo reader pages (SVG)</button>
    <button class="btn" id="dl-clear-cache">🧹 Cache</button>
  </div><p class="card-sub" id="storage-info"></p></div>
  ${unique.length?`<section class="section"><div class="section-head"><h2>💾 ${I18N.t('mylist')} (offline metadata)</h2></div>${UI.grid(unique)}</section>`
    :UI.state('⬇️',I18N.t('empty'),'')}`);
  document.getElementById('dl-demo-pages').onclick=()=>{
    const a=document.createElement('a');
    a.href=Reader.pageSVG(1,1);a.download='animex-demo-page.svg';a.click();UI.toast('⬇️');};
  document.getElementById('dl-clear-cache').onclick=()=>{API.clearCache();UI.toast('🧹');};
  if(navigator.storage&&navigator.storage.estimate)
    navigator.storage.estimate().then(e=>{
      const el=document.getElementById('storage-info');
      if(el)el.textContent='Storage: '+Math.round((e.usage||0)/1024)+' KB';});
}

function authSheet(mode){
  mode=mode||'login';
  UI.sheet(`<h2>${mode==='login'?I18N.t('login'):I18N.t('signup')}</h2>
  <form id="auth-form">
    ${mode==='signup'?`<div class="field"><label>${I18N.t('name')}</label><input class="input" id="au-name" required autocomplete="name"></div>`:''}
    <div class="field"><label>${I18N.t('email')}</label><input class="input" id="au-email" type="email" required autocomplete="email"></div>
    <div class="field"><label>${I18N.t('password')}</label><input class="input" id="au-pass" type="password" required minlength="6" autocomplete="${mode==='login'?'current-password':'new-password'}"></div>
    <p class="card-sub" id="au-err" style="color:#fca5a5"></p>
    <button class="btn primary" style="width:100%" type="submit">${mode==='login'?I18N.t('login'):I18N.t('signup')}</button>
  </form>
  <div class="btn-row" style="justify-content:space-between">
    <button class="btn ghost small" id="au-switch">${mode==='login'?I18N.t('signup'):I18N.t('login')}</button>
    ${mode==='login'?`<button class="btn ghost small" id="au-forgot">${I18N.t('forgot')}</button>`:''}
  </div>
  <p class="card-sub">🔒 ${I18N.t('local_only')}</p>`);
  document.getElementById('au-switch').onclick=()=>authSheet(mode==='login'?'signup':'login');
  const forgot=document.getElementById('au-forgot');
  if(forgot)forgot.onclick=()=>{
    UI.sheet(`<h2>${I18N.t('forgot')}</h2>
    <div class="field"><label>${I18N.t('email')}</label><input class="input" id="rs-email" type="email"></div>
    <button class="btn primary" id="rs-send">${I18N.t('save')}</button>
    <div id="rs-step2"></div>
    <p class="card-sub">🔒 ${I18N.t('local_only')}</p>`);
    document.getElementById('rs-send').onclick=()=>{
      try{
        const code=Store.resetCode(document.getElementById('rs-email').value);
        document.getElementById('rs-step2').innerHTML=`
        <p class="synopsis">Local reset code (demo, shown on this device only): <strong>${code}</strong></p>
        <div class="field"><label>Code</label><input class="input" id="rs-code" inputmode="numeric"></div>
        <div class="field"><label>${I18N.t('password')}</label><input class="input" id="rs-pass" type="password" minlength="6"></div>
        <button class="btn primary" id="rs-done">${I18N.t('save')}</button>`;
        document.getElementById('rs-done').onclick=async()=>{
          try{await Store.resetPassword(document.getElementById('rs-email').value,
            document.getElementById('rs-code').value.trim(),document.getElementById('rs-pass').value);
            UI.toast('✓');authSheet('login');}
          catch(e){UI.toast('✕');}};
      }catch(e){UI.toast('✕ '+I18N.t('email'));}
    };
  };
  document.getElementById('auth-form').onsubmit=async e=>{
    e.preventDefault();
    try{
      if(mode==='signup')await Store.signup(document.getElementById('au-name').value,
        document.getElementById('au-email').value,document.getElementById('au-pass').value);
      else await Store.login(document.getElementById('au-email').value,document.getElementById('au-pass').value);
      UI.closeSheet();UI.toast('👋');route();
    }catch(err){
      document.getElementById('au-err').textContent=err.message==='exists'?'✕ Email exists':'✕ '+I18N.t('error');
    }
  };
}
function pageProfile(){
  const u=Store.user();
  const entries=Object.values(Store.state.lists);
  const count=s=>entries.filter(e=>e.status===s).length;
  const watched=Object.keys(Store.state.watchProgress).length;
  const read=Object.keys(Store.state.readProgress).length;
  const st=Store.state.settings;
  setView(`<h1 style="font-weight:900">👤 ${I18N.t('profile')}</h1>
  ${u?`<div class="panel" style="text-align:center">
      <div style="font-size:64px">${u.avatar}</div>
      <h3 style="margin:4px">${UI.esc(u.name)} ${u.role==='admin'?'<span class="chip red">ADMIN</span>':''}</h3>
      <p class="card-sub">${UI.esc(u.email)}</p>
      <div class="emoji-row" style="justify-content:center" id="avatar-row">
      ${['🦊','🐺','🐉','🦉','🐱','🤖','👾','🔥','🌙','⚔️'].map(a=>
        `<button data-avatar="${a}" class="${a===u.avatar?'sel':''}" aria-label="avatar">${a}</button>`).join('')}</div>
      <div class="btn-row" style="justify-content:center">
        <button class="btn danger" id="btn-logout">${I18N.t('logout')}</button>
        ${u.role==='admin'?`<a class="btn primary" href="#/admin">🛡️ ${I18N.t('admin')}</a>`:''}
      </div></div>`
    :`<div class="panel" style="text-align:center"><div style="font-size:56px">👤</div>
      <p class="synopsis">${I18N.t('guest')}</p>
      <div class="btn-row" style="justify-content:center">
      <button class="btn primary" id="btn-login">${I18N.t('login')}</button>
      <button class="btn" id="btn-signup">${I18N.t('signup')}</button></div>
      <p class="card-sub">🔒 ${I18N.t('local_only')}</p></div>`}
  <section class="section"><div class="section-head"><h2>📊 ${I18N.t('stats')}</h2></div>
    <div class="stats">
      <div class="stat"><b>${entries.length}</b><span>${I18N.t('mylist')}</span></div>
      <div class="stat"><b>${count('WATCHING')}</b><span>${I18N.t('watching')}</span></div>
      <div class="stat"><b>${count('COMPLETED')}</b><span>${I18N.t('completed')}</span></div>
      <div class="stat"><b>${Object.keys(Store.state.favorites).length}</b><span>${I18N.t('favorites')}</span></div>
      <div class="stat"><b>${watched}</b><span>▶ ${I18N.t('continue_watching')}</span></div>
      <div class="stat"><b>${read}</b><span>📖 ${I18N.t('continue_reading')}</span></div>
      <div class="stat"><b>${Store.state.collections.length}</b><span>${I18N.t('collections')}</span></div>
    </div></section>
  <div class="panel"><h3>⚙️ ${I18N.t('settings')}</h3>
    <label class="switch-row"><span>🙈 ${I18N.t('spoiler')}</span>
      <input type="checkbox" id="set-spoiler" ${st.spoiler?'checked':''}></label>
    <label class="switch-row"><span>⏭ ${I18N.t('auto_next')}</span>
      <input type="checkbox" id="set-autonext" ${st.autoNext?'checked':''}></label>
    <label class="switch-row"><span>🔔 ${I18N.t('enable_notif')}</span>
      <input type="checkbox" id="set-notif" ${st.notif?'checked':''}></label>
    <p class="card-sub">📱 ${I18N.t('install')}</p>
  </div>
  ${Store.state.history.length?`<div class="panel"><h3>🕘 ${I18N.t('history')}</h3>
    ${Store.state.history.slice(0,15).map(h=>`<div class="provider">
      <a href="#/title/${encodeURIComponent(h.id)}">${h.kind==='watch'?'▶':'📖'} ${UI.esc(h.title)}</a>
      <span class="card-sub">${new Date(h.at).toLocaleDateString()}</span></div>`).join('')}</div>`:''}
  `);
  const login=document.getElementById('btn-login'),signup=document.getElementById('btn-signup'),
        logout=document.getElementById('btn-logout');
  if(login)login.onclick=()=>authSheet('login');
  if(signup)signup.onclick=()=>authSheet('signup');
  if(logout)logout.onclick=()=>{Store.logout();route();};
  document.querySelectorAll('[data-avatar]').forEach(b=>b.onclick=()=>{Store.setAvatar(b.dataset.avatar);route();});
  document.getElementById('set-spoiler').onchange=e=>{st.spoiler=e.target.checked;Store.save();};
  document.getElementById('set-autonext').onchange=e=>{st.autoNext=e.target.checked;Store.save();};
  document.getElementById('set-notif').onchange=async e=>{
    if(e.target.checked&&'Notification'in window){
      const p=await Notification.requestPermission();
      st.notif=p==='granted';e.target.checked=st.notif;
      if(st.notif)new Notification('ANIME X 🔔');
    }else st.notif=false;
    Store.save();};
}
function pageAdmin(){
  const u=Store.user();
  if(!u||u.role!=='admin'){setView(UI.state('🛡️',I18N.t('admin'),I18N.t('guest')));return;}
  const adm=Store.state.admin;
  setView(`<h1 style="font-weight:900">🛡️ ${I18N.t('admin')}</h1>
  <div class="panel"><h3>📢 ${I18N.t('announcement')}</h3>
    <textarea class="input" id="adm-announce">${UI.esc(adm.announcement)}</textarea>
    <div class="btn-row"><button class="btn primary" id="adm-save-announce">${I18N.t('save')}</button></div></div>
  <div class="panel"><h3>🔥 ${I18N.t('featured')} (AniList IDs, comma-separated)</h3>
    <input class="input" id="adm-featured" value="${UI.esc(adm.featuredIds.join(','))}" placeholder="21, 16498">
    <div class="btn-row"><button class="btn primary" id="adm-save-featured">${I18N.t('save')}</button></div></div>
  <div class="panel"><h3>🏷️ ${I18N.t('genres')}</h3>
    ${GENRES.map(g=>`<label class="switch-row"><span>${g}</span>
      <input type="checkbox" data-genre="${g}" ${adm.hiddenGenres.includes(g)?'':'checked'}></label>`).join('')}</div>
  <div class="panel"><h3>⚖️ Providers (licensed integrations)</h3>
    <p class="card-sub">Streaming/manga providers require owner API keys/subscriptions — configure in config.js (see README). Registered here for display:</p>
    <div id="adm-providers">${adm.providers.map((p,i)=>`<div class="provider"><strong>${UI.esc(p.name)}</strong>
      <span class="card-sub">${UI.esc(p.url)}</span>
      <button class="btn small danger" data-del-provider="${i}">${I18N.t('delete')}</button></div>`).join('')}</div>
    <div class="filters">
      <input class="input" id="prov-name" placeholder="Provider name">
      <input class="input" id="prov-url" placeholder="https://…">
    </div>
    <button class="btn primary" id="prov-add">+ Provider</button></div>
  <div class="panel"><h3>🐞 Errors (${Store.state.errors.length})</h3>
    ${Store.state.errors.slice(0,20).map(e=>`<div class="provider"><span class="card-sub">${UI.esc(e.msg)}</span>
      <span class="card-sub">${new Date(e.at).toLocaleString()}</span></div>`).join('')||'<p class="card-sub">—</p>'}
    <div class="btn-row"><button class="btn" id="adm-clear-errors">${I18N.t('delete')}</button></div></div>`);
  document.getElementById('adm-save-announce').onclick=()=>{
    adm.announcement=document.getElementById('adm-announce').value.trim();Store.save();UI.toast('📢');route();};
  document.getElementById('adm-save-featured').onclick=()=>{
    adm.featuredIds=document.getElementById('adm-featured').value.split(',')
      .map(s=>Number(s.trim())).filter(Boolean);Store.save();UI.toast('🔥');};
  document.querySelectorAll('[data-genre]').forEach(cb=>cb.onchange=()=>{
    if(cb.checked)adm.hiddenGenres=adm.hiddenGenres.filter(g=>g!==cb.dataset.genre);
    else adm.hiddenGenres.push(cb.dataset.genre);
    Store.save();});
  document.getElementById('prov-add').onclick=()=>{
    const name=document.getElementById('prov-name').value.trim();
    const url=document.getElementById('prov-url').value.trim();
    if(!name||!/^https:\/\//.test(url)){UI.toast('✕ https://');return;}
    adm.providers.push({name,url});Store.save();pageAdmin();};
  document.querySelectorAll('[data-del-provider]').forEach(b=>b.onclick=()=>{
    adm.providers.splice(Number(b.dataset.delProvider),1);Store.save();pageAdmin();});
  document.getElementById('adm-clear-errors').onclick=()=>{Store.state.errors=[];Store.save();pageAdmin();};
}
function pageSearch(){
  const years=Array.from({length:30},(_,i)=>new Date().getFullYear()-i);
  setView(`<h1 style="font-weight:900">🔍 ${I18N.t('search')}</h1>
  <div class="field"><input class="input" id="q" type="search" placeholder="${I18N.t('search_ph')}" aria-label="${I18N.t('search')}"></div>
  <div class="filters">
    <div class="field"><label>${I18N.t('format')}</label><select class="input" id="f-type">
      <option value="ANIME">${I18N.t('anime')}</option><option value="MANGA">${I18N.t('manga')} / ${I18N.t('manhwa')}</option></select></div>
    <div class="field"><label>${I18N.t('genre')}</label><select class="input" id="f-genre">
      <option value="">${I18N.t('all')}</option>${GENRES.map(g=>`<option>${g}</option>`).join('')}</select></div>
    <div class="field"><label>${I18N.t('year')}</label><select class="input" id="f-year">
      <option value="">${I18N.t('all')}</option>${years.map(y=>`<option>${y}</option>`).join('')}</select></div>
    <div class="field"><label>${I18N.t('status')}</label><select class="input" id="f-status">
      <option value="">${I18N.t('all')}</option>
      <option value="RELEASING">${UI.statusLabel('RELEASING')}</option>
      <option value="FINISHED">${UI.statusLabel('FINISHED')}</option>
      <option value="NOT_YET_RELEASED">${UI.statusLabel('NOT_YET_RELEASED')}</option></select></div>
    <div class="field"><label>${I18N.t('min_score')}</label><select class="input" id="f-score">
      <option value="">${I18N.t('all')}</option><option value="90">9.0+</option>
      <option value="80">8.0+</option><option value="70">7.0+</option><option value="60">6.0+</option></select></div>
  </div>
  <button class="btn primary" id="btn-do-search" style="width:100%">🔍 ${I18N.t('search')}</button>
  <section class="section"><div class="section-head"><h2>${I18N.t('results')}</h2></div>
  <div id="search-results">${UI.state('🔍',I18N.t('search'),I18N.t('search_ph'))}</div></section>`);
  async function run(){
    const box=document.getElementById('search-results');box.innerHTML=UI.loading(8);
    try{
      const items=await API.list({
        type:document.getElementById('f-type').value,
        search:document.getElementById('q').value.trim()||undefined,
        genre:document.getElementById('f-genre').value||undefined,
        year:Number(document.getElementById('f-year').value)||undefined,
        status:document.getElementById('f-status').value||undefined,
        minScore:Number(document.getElementById('f-score').value)||undefined,
        sort:['POPULARITY_DESC'],perPage:30});
      box.innerHTML=items.length?UI.grid(items):UI.state('🔍',I18N.t('empty'),'');
    }catch(e){box.innerHTML=UI.errorState();}
  }
  document.getElementById('btn-do-search').onclick=run;
  document.getElementById('q').addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  document.getElementById('q').focus();
}
async function notificationsSheet(){
  UI.sheet(`<h2>🔔 ${I18N.t('notifications')}</h2><div id="notif-box">${UI.loading(3)}</div>
  <p class="card-sub">${I18N.t('enable_notif')}: ${I18N.t('profile')} ⚙️</p>`);
  const box=document.getElementById('notif-box');
  try{
    const airing=await API.airing(7);
    const mine=airing.filter(s=>Store.state.lists[s.media.id]);
    const list=mine.length?mine:airing.slice(0,8);
    box.innerHTML=list.length?list.map(s=>`<div class="notif"><span>🗓️</span>
      <div><a href="#/title/${encodeURIComponent(s.media.id)}" onclick="UI.closeSheet()"><strong>${UI.esc(UI.title(s.media))}</strong></a>
      <div class="card-sub">${I18N.t('episode')} ${s.episode} · ${new Date(s.airingAt*1000).toLocaleString(I18N.lang==='ar'?'ar-EG':I18N.lang)}</div></div></div>`).join('')
      :`<p class="card-sub">${I18N.t('notif_empty')}</p>`;
  }catch(e){box.innerHTML=`<p class="card-sub">${I18N.t('notif_empty')}</p>`;}
}
function updateNotifDot(){
  const dot=document.getElementById('notif-dot');
  if(dot)dot.hidden=!Object.keys(Store.state.lists).length;
}
function route(){
  const hash=location.hash.replace(/^#\//,'')||'home';
  const[page,arg]=hash.split('/');
  renderNav(page);
  if(page==='home')pageHome();
  else if(page==='anime'||page==='manga'||page==='manhwa')pageBrowse(page);
  else if(page==='title'&&arg)pageDetail(decodeURIComponent(arg));
  else if(page==='calendar')pageCalendar();
  else if(page==='mylist')pageMyList();
  else if(page==='downloads')pageDownloads();
  else if(page==='profile')pageProfile();
  else if(page==='admin')pageAdmin();
  else if(page==='search')pageSearch();
  else pageHome();
}
document.getElementById('btn-search').onclick=()=>{location.hash='#/search';};
document.getElementById('btn-notif').onclick=notificationsSheet;
document.getElementById('btn-profile').onclick=()=>{location.hash='#/profile';};
document.getElementById('lang-select').onchange=e=>{I18N.set(e.target.value);route();};
window.addEventListener('hashchange',route);
function netState(){document.getElementById('offline-bar').hidden=navigator.onLine;}
window.addEventListener('online',netState);window.addEventListener('offline',netState);
I18N.set(I18N.lang);netState();route();
setTimeout(()=>document.getElementById('splash').classList.add('gone'),1100);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
