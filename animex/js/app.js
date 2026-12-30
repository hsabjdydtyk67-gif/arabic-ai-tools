/* ANIME X app — router & pages. Version 4.2.0 (premium streaming platform) */
(function(){
const view=document.getElementById('view');
const GENRES=['Action','Adventure','Comedy','Drama','Fantasy','Horror','Mecha','Music','Mystery','Psychological','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Thriller'];
const NAV=[['home','🏠','home'],['watch','▶','watch_hub'],['discover','🧭','discover'],['anime','🎬','anime'],
['profile','👤','profile']];
/* Drawer: exactly the sections the owner specified, in order. */
const DRAWER=[['home','🏠','home'],['anime','🎬','anime'],['manga','📚','manga'],
['manhwa','📖','manhwa'],['calendar','🗓️','calendar'],['mylist','⭐','library'],
['continue','▶','continue_watching_page'],['favorites','❤️','favorites_page'],
['downloads','⬇️','downloads'],['notifications','🔔','notifications'],
['history','🕘','history_page'],['collections','🗂️','collections_page'],
['settings','⚙️','settings_title'],['profile','👤','profile'],
['help','❓','help'],['about','ℹ️','about']];
const DRAWER_EXTRA=[['premium','👑','premium_free'],['watch','▶','watch_hub'],['discover','🧭','discover'],['movies','🍿','movies'],['classics','🎞️','classics'],
['manhua','🐉','manhua'],['search','🔍','search'],['assistant','🤖','assistant'],
['diagnostics','📡','diagnostics'],['watchtogether','👥','watch_together']];
function renderNav(route){
  document.getElementById('topnav').innerHTML=[['home',,'home'],['watch',,'watch_hub'],['discover',,'discover'],['anime',,'anime'],['movies',,'movies'],['manga',,'manga'],['manhwa',,'manhwa'],['calendar',,'calendar'],['mylist',,'library'],['notifications',,'notifications'],['settings',,'settings_title']].map(([r,,label])=>
    `<a href="#/${r}" class="${route===r?'active':''}">${I18N.t(label)}</a>`).join('');
  document.getElementById('bottomnav').innerHTML=NAV.map(([r,ic,label])=>
    `<a href="#/${r}" class="${route===r?'active':''}" aria-label="${I18N.t(label)}"><span class="ic">${ic}</span>${I18N.t(label)}</a>`).join('');
  const u=Store.user();
  document.getElementById('btn-profile').textContent=u?u.avatar:'👤';
  const ann=Store.state.admin.announcement;
  const annEl=document.getElementById('announce');
  annEl.hidden=!ann;annEl.textContent=ann?'📢 '+ann:'';
  updateNotifDot();
}
function openDrawer(){
  const u=Store.user();
  const items=[...DRAWER];
  if(u&&u.role==='admin')items.push(['admin','🛡️','admin']);
  UI.sheet(`<h2>☰ ${I18N.t('menu')}</h2>
  <div class="drawer-grid">${items.map(([r,ic,label])=>
    `<a class="drawer-item" href="#/${r}" onclick="UI.closeSheet()"><span>${ic}</span>${I18N.t(label)}</a>`).join('')}</div>
  <h3 style="margin:18px 0 10px">✨ ${I18N.t('more_sections')}</h3>
  <div class="drawer-grid">${DRAWER_EXTRA.map(([r,ic,label])=>
    `<a class="drawer-item" href="#/${r}" onclick="UI.closeSheet()"><span>${ic}</span>${I18N.t(label)}</a>`).join('')}</div>
  <h3 style="margin:18px 0 10px">🏷️ ${I18N.t('genre_explore')}</h3>
  <div class="tabs" style="flex-wrap:wrap">${GENRES.map(g=>
    `<button onclick="UI.closeSheet();location.hash='#/anime?genre=${encodeURIComponent(g)}'">${g}</button>`).join('')}</div>`);
}
function setView(html){view.innerHTML=html;view.classList.remove('page-in');
  void view.offsetWidth;view.classList.add('page-in');
  view.focus({preventScroll:true});window.scrollTo(0,0);}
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
function countdownText(ts){
  const diff=ts*1000-Date.now();
  if(diff<=0)return '▶';
  const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),
        mi=Math.floor(diff%3600000/60000);
  return (d?d+'d ':'')+h+'h '+mi+'m';
}
function achievements(){
  const watched=Object.keys(Store.state.watchProgress).length;
  const classicsWatched=Object.keys(Store.state.watchProgress)
    .filter(id=>String(id).startsWith('classic-')).length;
  const streak=Store.streak();
  const list=[
    ['▶','badge_first_watch',watched>=1],
    ['🎞️','badge_classics',classicsWatched>=3],
    ['⭐','badge_collector',Object.keys(Store.state.lists).length>=10],
    ['✍️','badge_reviewer',Object.keys(Store.state.userRatings).length>=1],
    ['🔥','badge_streak3',streak>=3],
    ['🏆','badge_streak7',streak>=7],
    ['✓','badge_completed',Object.values(Store.state.lists).some(e=>e.status==='COMPLETED')],
    ['❤️','badge_favorites',Object.keys(Store.state.favorites).length>=5]
  ];
  const earned=list.filter(x=>x[2]).length;
  return {list,earned,level:1+Math.floor((watched+earned*2)/5),streak};
}
function matchScore(m){
  const myGenres=[...new Set(Object.values(Store.state.lists)
    .flatMap(e=>e.snapshot.genres||[]))];
  if(!myGenres.length||!m.genres||!m.genres.length)return null;
  const hit=m.genres.filter(g=>myGenres.includes(g)).length;
  return Math.min(99,55+hit*15+(m.score?Math.round(m.score/10):0));
}
function curatedCollectionsHtml(){
  const cols=[
    ['collection_early',Classics.list.filter(c=>(c.year||9999)<=1935)],
    ['collection_golden',Classics.list.filter(c=>c.year>=1930&&c.year<=1945)],
    ['collection_features',Classics.list.filter(c=>c.classic.category==='features'||(c.duration||0)>=60)],
    ['collection_family',Classics.list.filter(c=>['casper','popeye','woody'].includes(c.classic.category))]
  ];
  return `<section class="section"><div class="section-head"><h2>🗂️ ${I18N.t('curated_collections')}</h2></div>
  ${cols.filter(([,items])=>items.length).map(([key,items])=>
    UI.rail('✨ '+I18N.t(key)+' ('+items.length+')',items.slice(0,12))).join('')}</section>`;
}
function currentSeason(){
  const m=new Date().getMonth();
  return {season:['WINTER','WINTER','SPRING','SPRING','SPRING','SUMMER','SUMMER','SUMMER','FALL','FALL','FALL','WINTER'][m],
          year:new Date().getFullYear()};
}
async function pageHome(){
  setView(UI.skeletonRail(I18N.t('trending'))+UI.skeletonRail(I18N.t('popular_week')));
  try{
    const cs=currentSeason();
    /* Core rows first (fast first paint); below-fold rows lazy-load via
       IntersectionObserver so posters/sections are not all fetched at once. */
    const[trending,popularWeek,popular,newEps]=
      (await Promise.allSettled([
      API.list({type:'ANIME',sort:['TRENDING_DESC']}),
      API.list({type:'ANIME',sort:['POPULARITY_DESC'],status:'RELEASING'}),
      API.list({type:'ANIME',sort:['POPULARITY_DESC']}),
      API.recentAiring(3).catch(()=>[])
    ])).map(r=>r.status==='fulfilled'?r.value:[]);
    const featuredIds=Store.state.admin.featuredIds;
    let featured=trending.filter(m=>featuredIds.includes(m.id));
    if(featured.length<3)featured=[...featured,...trending.filter(m=>m.banner&&!featured.includes(m))];
    featured=featured.slice(0,5);
    if(!featured.length&&trending[0])featured=[trending[0]];
    if(!featured.length)featured=Classics.list.slice(0,3);
    const progress=Object.values(Store.state.watchProgress).sort((a,b)=>b.updatedAt-a.updatedAt);
    /* Smart Continue Watching: one card per anime, exact episode + progress */
    const cw=progress.filter(p=>p.position>2&&(!p.duration||p.position<p.duration*0.95)).slice(0,12).map(p=>p.snapshot);
    const recentlyWatched=progress.slice(0,12).map(p=>p.snapshot);
    const cr=continueItems('read').map(p=>p.snapshot);
    const myList=Object.values(Store.state.lists).sort((a,b)=>b.addedAt-a.addedAt).map(e=>e.snapshot);
    const myGenres=[...new Set(Object.values(Store.state.lists).flatMap(e=>e.snapshot.genres||[]))];
    const lastWatched=progress[0]&&progress[0].snapshot;
    const dedupeEps=list=>{const seen=new Set();const out=[];
      for(const s of list){if(!seen.has(s.media.id)){seen.add(s.media.id);
        out.push(Object.assign({},s.media,{_ep:s.episode,_at:s.airingAt}));}}return out;};
    const newEpMedia=dedupeEps(newEps);
    const epExtra=item=>item._ep?`<div class="card-sub">📺 ${I18N.t('simulcast')} · ${I18N.t('episode')} ${item._ep} · ⏳ ${countdownText(item._at)}</div>`:'';
    const langAvail=Providers.languageAvailability(null);
    setView(`
    <section class="carousel" id="hero-carousel" aria-label="${I18N.t('featured')}">
      ${featured.map(hero=>`<article class="hero slide">
        ${hero.banner||UI.cover(hero)?`<img class="bg" src="${UI.esc(hero.banner||UI.cover(hero))}" alt="">`:''}
        <div class="hero-body"><div class="kicker">🔥 ${I18N.t('featured')} · ${I18N.t('trending')}</div>
        <h1>${UI.esc(UI.title(hero))}</h1>
        <div class="meta-row">${hero.score?`<span class="chip gold">★ ${(hero.score/10).toFixed(1)}</span>`:''}
        ${hero.year?`<span class="chip">${hero.year}</span>`:''}
        ${(hero.genres||[]).slice(0,3).map(g=>`<span class="chip">${UI.esc(g)}</span>`).join('')}
        ${hero.episodes?`<span class="chip">${hero.episodes} ${I18N.t('episodes')}</span>`:''}
        ${UI.availBadge(hero).replace('avail-badge','chip')}</div>
        <p>${UI.esc(hero.description||'')}</p>
        <div class="btn-row"><a class="btn primary watch-now" href="#/title/${encodeURIComponent(hero.id)}">${I18N.t('watch_now')}</a>
        <a class="btn ghost" href="#/title/${encodeURIComponent(hero.id)}">${I18N.t('details')}</a>
        <button class="btn ghost" data-add="${UI.esc(hero.id)}">${Store.listStatus(hero.id)?I18N.t('in_list'):I18N.t('add_list')}</button></div>
        </div></article>`).join('')}
    </section>
    <div class="carousel-dots" id="hero-dots">${featured.map((_,i)=>
      `<button data-slide="${i}" class="${i===0?'active':''}" aria-label="slide ${i+1}"></button>`).join('')}</div>
    <a class="free-banner" href="#/premium"><span>👑 ${I18N.t('premium_title')}</span><span aria-hidden="true">›</span></a>
    ${cw.length?UI.rail('▶ '+I18N.t('continue_watching'),cw,progressExtra('watch'))
      :UI.emptyPanel('▶',I18N.t('cw_empty'),I18N.t('cw_empty_sub'),
        `<a class="btn primary" href="#/anime">${I18N.t('browse_anime')}</a>`)}
    ${UI.rail('🔥 '+I18N.t('trending'),trending)}
    ${UI.top10('🏆 '+I18N.t('top10'),popular)}
    ${recentlyWatched.length?UI.rail('🕘 '+I18N.t('recently_watched'),recentlyWatched,progressExtra('watch')):''}
    ${UI.rail('▶ '+I18N.t('watch_hub')+' — '+I18N.t('classics')+' ('+Classics.list.length+' '+I18N.t('verified_catalog')+')',Classics.list.slice(0,14))}
    <div class="btn-row" style="margin:-6px 0 18px"><a class="btn primary" href="#/watch">▶ ${I18N.t('watch_hub')}</a>
    <a class="btn" href="#/classics">🎞️ ${I18N.t('classics_library')}</a></div>
    ${UI.rail('✨ '+I18N.t('editor_picks'),[...Classics.list.slice(0,4),...trending.slice(0,8)])}
    ${curatedCollectionsHtml()}
    ${newEpMedia.length?UI.rail('🆕 '+I18N.t('new_episodes'),newEpMedia.slice(0,14),epExtra):''}
    ${UI.lazyRail('airing','📺 '+I18N.t('currently_airing'))}
    ${UI.lazyRail('popular','⭐ '+I18N.t('popular'))}
    ${UI.lazyRail('added','✨ '+I18N.t('recently_added'))}
    ${UI.lazyRail('upcoming','🗓️ '+I18N.t('upcoming'))}
    ${UI.lazyRail('recommended','💜 '+I18N.t('recommended'))}
    ${lastWatched?UI.lazyRail('because','💜 '+I18N.t('because_watched')+' «'+UI.title(lastWatched)+'»'):''}
    <section class="section"><div class="section-head"><h2>🇸🇦 ${I18N.t('arabic_dubbed')} / ${I18N.t('arabic_subtitled')}</h2></div>
      <div class="empty-panel"><div class="big">⚖️</div>
      <p>${I18N.t('arabic_avail_note')}</p>
      <p class="card-sub">${langAvail.arabicDub?'✓ '+I18N.t('arabic_dubbed'):''} ${langAvail.arabicSub?'✓ '+I18N.t('arabic_subtitled'):''}</p></div></section>
    ${UI.lazyRail('movies','🍿 '+I18N.t('anime_movies'))}
    ${myList.length?UI.rail('⭐ '+I18N.t('my_anime_list'),myList)
      :UI.emptyPanel('⭐',I18N.t('my_anime_list'),I18N.t('empty'),
        `<a class="btn" href="#/anime">${I18N.t('browse_anime')}</a>`)}
    ${cr.length?UI.rail('📖 '+I18N.t('continue_reading'),cr,progressExtra('read')):''}
    ${UI.lazyRail('manga','📚 '+I18N.t('popular_manga2'))}
    ${UI.lazyRail('manhwa','📖 '+I18N.t('popular_manhwa'))}
    `);
    view.querySelectorAll('[data-add]').forEach(btn=>{
      const hero=featured.find(m=>String(m.id)===btn.dataset.add);
      if(!hero)return;
      btn.onclick=()=>{
        if(Store.listStatus(hero.id)){Store.setList(hero,null);btn.textContent=I18N.t('add_list');}
        else{Store.setList(hero,'PLANNED');btn.textContent=I18N.t('in_list');UI.toast('⭐ '+UI.title(hero));}};
    });
    /* carousel: dots + auto-advance (pauses on interaction) */
    const car=document.getElementById('hero-carousel');
    const dots=[...document.querySelectorAll('#hero-dots button')];
    if(car&&featured.length>1){
      let idx=0,paused=false;
      const go=i=>{idx=(i+featured.length)%featured.length;
        car.scrollTo({left:idx*car.clientWidth*(document.dir==='rtl'?-1:1),behavior:'smooth'});
        dots.forEach((d,j)=>d.classList.toggle('active',j===idx));};
      dots.forEach(d=>d.onclick=()=>{paused=true;go(Number(d.dataset.slide));});
      car.addEventListener('pointerdown',()=>{paused=true;});
      car.addEventListener('scroll',()=>{
        const i=Math.round(Math.abs(car.scrollLeft)/car.clientWidth);
        if(i!==idx&&i<featured.length){idx=i;dots.forEach((d,j)=>d.classList.toggle('active',j===idx));}
      },{passive:true});
      const timer=setInterval(()=>{
        if(!document.contains(car)){clearInterval(timer);return;}
        if(!paused)go(idx+1);
      },5500);
    }
    /* lazy below-fold rows */
    const lazyLoaders={
      airing:()=>API.list({type:'ANIME',sort:['UPDATED_AT_DESC'],status:'RELEASING'}),
      popular:async()=>popular,
      added:()=>API.list({type:'ANIME',sort:['POPULARITY_DESC'],year:cs.year}),
      upcoming:()=>API.list({type:'ANIME',sort:['POPULARITY_DESC'],status:'NOT_YET_RELEASED'}),
      recommended:async()=>{
        if(myGenres.length){try{return await API.list({type:'ANIME',sort:['SCORE_DESC'],genre:myGenres[0]});}catch(e){}}
        return popular;},
      because:async()=>{
        const g=lastWatched&&(lastWatched.genres||[])[0];
        if(!g)return popular;
        const items=await API.list({type:'ANIME',sort:['SCORE_DESC'],genre:g});
        return items.filter(m=>m.id!==lastWatched.id);},
      movies:()=>API.list({type:'ANIME',sort:['POPULARITY_DESC'],format:'MOVIE'}),
      manga:()=>API.list({type:'MANGA',sort:['POPULARITY_DESC'],country:'JP'}),
      manhwa:()=>API.list({type:'MANGA',sort:['POPULARITY_DESC'],country:'KR'})
    };
    const fillLazy=async el=>{
      const id=el.dataset.lazy;const loader=lazyLoaders[id];if(!loader)return;
      try{
        const items=await loader();
        if(!document.contains(el))return;
        if(items&&items.length){
          const title=el.querySelector('h2').textContent;
          el.outerHTML=UI.rail(title,items);
        }else el.remove();
      }catch(e){if(document.contains(el))el.remove();}
    };
    if('IntersectionObserver'in window){
      const io=new IntersectionObserver(entries=>{
        for(const en of entries)if(en.isIntersecting){io.unobserve(en.target);fillLazy(en.target);}
      },{rootMargin:'400px'});
      view.querySelectorAll('[data-lazy]').forEach(el=>io.observe(el));
    }else view.querySelectorAll('[data-lazy]').forEach(fillLazy);
  }catch(e){Store.logError(e.message);setView(UI.errorState());}
}
async function pageBrowse(kind,initialGenre){
  const conf={anime:{type:'ANIME'},movies:{type:'ANIME',format:'MOVIE'},manga:{type:'MANGA',country:'JP'},manhwa:{type:'MANGA',country:'KR'},manhua:{type:'MANGA',country:'CN'}}[kind];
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
  let genre=initialGenre||'',sort='TRENDING_DESC';
  if(genre)document.querySelectorAll('#genre-tabs button').forEach(x=>x.classList.toggle('active',x.dataset.g===genre));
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

/* Build season chain from AniList PREQUEL/SEQUEL relations (anime only).
   Returns [media...] oldest first; single entry when no chain data. */
function seasonChain(m){
  if(m.type!=='ANIME')return[m];
  const rels=(m.relations||[]).filter(r=>r.media&&r.media.type==='ANIME'&&
    ['PREQUEL','SEQUEL'].includes(r.relation)&&
    ['TV','TV_SHORT','ONA'].includes(r.media.format||'TV'));
  if(!rels.length)return[m];
  const byId=new Map([[m.id,m]]);
  for(const r of rels)byId.set(r.media.id,r.media);
  return[...byId.values()].sort((a,b)=>(a.year||9999)-(b.year||9999)||
    String(a.season||'').localeCompare(String(b.season||'')));
}
/* Merge AniList streamingEpisodes metadata with episode numbers. */
function episodeMeta(m){
  const map={};
  for(const e of (m.streamingEpisodes||[])){
    const match=String(e.title||'').match(/episode\s*(\d+)/i)||String(e.title||'').match(/(\d+)\s*$/);
    if(match)map[Number(match[1])]={title:e.title,thumbnail:e.thumbnail||'',url:e.url||'',site:e.site||''};
  }
  return map;
}
async function playEpisode(m,episode,total,epTitles,seasons){
  const src=await Providers.resolvePlayback(m,episode).catch(()=>null);
  if(src){Player.openPlayer(m,episode,src,{total,epTitles,seasons,rootId:m.id,
    resolveEpisode:ep=>Providers.resolvePlayback(m,ep)});return true;}
  return false;
}
function playerSeasons(m,seasons){
  return (seasons||[]).map((sm,i)=>({id:sm.id,label:I18N.t('season_n')+' '+(i+1)+(sm.year?' · '+sm.year:''),
    media:sm,total:sm.episodes||12,
    epTitles:Object.fromEntries(Object.entries(episodeMeta(sm)).map(([k,v])=>[k,v.title])),
    resolveEpisode:ep=>Providers.resolvePlayback(sm,ep)}));
}
async function pageDetail(id){
  setView(UI.loading(4));
  let m;
  if(String(id).startsWith('classic-')){m=Classics.byId(id);if(!m){setView(UI.errorState());return;}}
  else try{m=await API.detail(id);}catch(e){setView(UI.errorState());return;}
  Store.pushViewed(m);
  const isManga=m.type==='MANGA';
  const status=Store.listStatus(m.id);
  const fav=!!Store.state.favorites[m.id];
  const spoiler=Store.state.settings.spoiler;
  const saved=Store.state.watchProgress[m.id];
  const seasons=seasonChain(m);
  const kv=[[I18N.t('rating'),m.score?'★ '+(m.score/10).toFixed(1)+' / 10':'—'],
    [I18N.t('year'),m.year||'—'],[I18N.t('season'),m.season||'—'],
    [I18N.t('status'),UI.statusLabel(m.status)||'—'],
    [isManga?I18N.t('chapters'):I18N.t('episodes'),(isManga?m.chapters:m.episodes)||'—'],
    [I18N.t('format'),m.format||'—'],[I18N.t('studio'),(m.studios||[]).join(', ')||'—'],
    ...(m.authors&&m.authors.length?[[I18N.t('authors'),m.authors.join(', ')]]:[]),
    [I18N.t('genres'),(m.genres||[]).join(' • ')||'—'],
    [I18N.t('age_rating'),m.ageRating||'—'],
    ...(m.duration?[[I18N.t('duration_min'),m.duration+' '+I18N.t('duration_min')]]:[]),
    [I18N.t('availability'),I18N.t({full:'avail_full',embed:'avail_embed',trailer:'avail_trailer',metadata:'avail_metadata',none:'avail_none'}[Providers.availability(m)])],
    [I18N.t('audio_avail'),(Providers.languageAvailability(m).audio||[]).join(', ')||I18N.t('provider_dependent')],
    [I18N.t('subtitles_avail'),(Providers.languageAvailability(m).subtitles||[]).join(', ')||I18N.t('provider_dependent')],
    [I18N.t('quality_avail'),Providers.configured().length?I18N.t('quality_source'):I18N.t('provider_dependent')]];
  setView(`
  <section class="detail-hero">
    ${m.banner?`<img class="banner" src="${UI.esc(m.banner)}" alt="">`:'<div style="height:190px"></div>'}
    <div class="detail-head">
      ${UI.cover(m)?`<img class="poster" src="${UI.esc(UI.cover(m))}" alt="${UI.esc(UI.title(m))}">`:''}
      <div style="flex:1;min-width:240px">
        <h1>${UI.esc(UI.title(m))}</h1>
        <div class="alt-titles">${[m.title.romaji,m.title.native].filter(Boolean).map(UI.esc).join(' · ')}</div>
        <div class="meta-row" style="margin-top:10px">
          ${m.score?`<span class="chip gold">★ ${(m.score/10).toFixed(1)}</span>`:''}
          ${m.year?`<span class="chip">${m.year}</span>`:''}
          ${(m.genres||[]).slice(0,4).map(g=>`<span class="chip">${UI.esc(g)}</span>`).join('')}
          ${m.nextAiring&&m.nextAiring.airingAt?`<span class="chip red">🗓️ ${m.nextAiring.episode?I18N.t('episode')+' '+m.nextAiring.episode+' · ':''}${new Date(m.nextAiring.airingAt*1000).toLocaleString(I18N.lang==='ar'?'ar-EG':I18N.lang)} · ⏳ ${countdownText(m.nextAiring.airingAt)}</span>`:''}
        </div>
        <div class="btn-row">
          ${isManga?`<button class="btn primary watch-now" id="btn-read">${Store.state.readProgress[m.id]?I18N.t('continue_reading_btn'):I18N.t('read')}</button>`
                   :`<button class="btn primary watch-now" id="btn-watch">${I18N.t('watch_now')}</button>
                     ${saved?`<button class="btn" id="btn-continue">${I18N.t('continue_btn')} · ${I18N.t('episode')} ${saved.episode}</button>`:''}`}
          <button class="btn" id="btn-list">${status?I18N.t('in_list'):I18N.t('add_list')}</button>
          <button class="btn" id="btn-watching">${isManga?I18N.t('reading'):I18N.t('watching')}</button>
          <button class="btn" id="btn-completed">${I18N.t('mark_watched')}</button>
          ${!isManga?`<button class="btn ghost" id="btn-episodes">🎬 ${I18N.t('view_episodes')}</button>`:''}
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
  <div class="panel"><h3>${m.classic?'🎞️ '+I18N.t('classics_badge')
      :Providers.configured().length?'▶ '+I18N.t('playable_in_app')
      :Providers.officialEmbeds(m).length?'▶ '+I18N.t('avail_embed')
      :'⚖️ '+I18N.t('external_only')+(m.trailer?' + 🎬 '+I18N.t('trailer'):'')}</h3>
    ${!m.classic&&!Providers.configured().length?`<p class="synopsis">${I18N.t('licensed_note')}</p>`:''}
    ${m.classic?`<p class="synopsis">${I18N.t('classics_note')}</p>
      <p class="card-sub">Internet Archive · ${UI.esc(m.classic.license)}</p>`:''}
    ${m.trailer?`<div class="trailer-wrap"><iframe title="${I18N.t('trailer')}"
      src="https://www.youtube-nocookie.com/embed/${UI.esc(m.trailer.youtubeId)}"
      loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture"
      allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <p class="card-sub">🎬 ${I18N.t('trailer')} — YouTube (official embed)</p>`:''}
  </div>
  ${m.characters&&m.characters.length?`<section class="section">
    <div class="section-head"><h2>🧑‍🎤 ${I18N.t('characters')}</h2></div>
    <div class="rail">${m.characters.map(c=>`<div class="char-card">
      ${c.image?`<img loading="lazy" src="${UI.esc(c.image)}" alt="${UI.esc(c.name)}" onerror="this.remove()">`:'<div class="char-ph">🧑</div>'}
      <div class="card-title">${UI.esc(c.name)}</div>
      ${c.role?`<div class="card-sub">${UI.esc(c.role)}</div>`:''}
      <button class="btn small ${Store.state.favCharacters[c.id]?'primary':''}" data-favchar="${UI.esc(c.id)}">
        ${Store.state.favCharacters[c.id]?'❤️':'🤍'} ${I18N.t('fav_character')}</button>
    </div>`).join('')}</div></section>`:''}
  <div id="watch-zone"></div>
  ${!isManga?`<section class="section" id="episodes-section">
    <div class="section-head"><h2>🎬 ${I18N.t('episodes_list')}</h2></div>
    ${seasons.length>1?`<div class="season-tabs" id="season-tabs" role="tablist" aria-label="${I18N.t('seasons')}">
      ${seasons.map((sm,i)=>`<button role="tab" data-season="${UI.esc(sm.id)}" class="${sm.id===m.id?'active':''}">
        ${I18N.t('season_n')} ${i+1}${sm.year?' · '+sm.year:''}</button>`).join('')}</div>`:''}
    <div id="episode-list">${UI.loading(4)}</div>
  </section>`:''}
  <div class="panel" id="my-rating-panel"><h3>⭐ ${I18N.t('my_rating')}${matchScore(m)?` · 💜 ${matchScore(m)}% ${I18N.t('match_score')}`:''}</h3>
    <div class="star-row" role="radiogroup" aria-label="${I18N.t('my_rating')}">
      ${[1,2,3,4,5].map(n=>`<button data-star="${n}" class="${(Store.state.userRatings[m.id]||{}).score>=n?'on':''}" aria-label="${n}★">${(Store.state.userRatings[m.id]||{}).score>=n?'★':'☆'}</button>`).join('')}
    </div>
    <div class="field"><label>${I18N.t('my_review')}</label>
      <textarea class="input" id="my-review" rows="2" placeholder="${I18N.t('review_ph')}">${UI.esc((Store.state.userRatings[m.id]||{}).review||'')}</textarea></div>
    <div class="btn-row"><button class="btn primary small" id="save-review">${I18N.t('save_review')}</button></div>
  </div>
  <div class="panel" id="comments-panel"><h3>💬 ${I18N.t('comments')}</h3>
    <p class="card-sub">${I18N.t('comments_local')}</p>
    <div class="field"><textarea class="input" id="comment-text" rows="2" placeholder="${I18N.t('comment_ph')}"></textarea></div>
    <div class="btn-row"><button class="btn primary small" id="add-comment">${I18N.t('add_comment')}</button></div>
    <div id="comment-list">${(Store.state.comments[m.id]||[]).map(c=>`
      <div class="comment"><strong>${UI.esc(c.author)}</strong>
      <span class="card-sub">${new Date(c.at).toLocaleString()}${c.episode?' · '+I18N.t('episode')+' '+c.episode:''}</span>
      <p>${UI.esc(c.text)}</p>
      <button class="btn ghost small" data-del-comment="${UI.esc(c.id)}">✕</button></div>`).join('')}</div>
  </div>
  ${m.relations&&m.relations.length?UI.rail('🔗 '+I18N.t('related'),m.relations.map(r=>r.media)):''}
  ${m.recommendations&&m.recommendations.length?UI.rail('💜 '+I18N.t('similar'),m.recommendations):''}
  `);
  const zone=document.getElementById('watch-zone');
  let current=m; /* season currently shown in episode list */
  function bindTestStream(media,episode){
    const t=document.getElementById('btn-test-stream');
    if(t)t.onclick=()=>{
      const meta=episodeMeta(media);
      const titles={};for(const k in meta)titles[k]=meta[k].title;
      Player.openPlayer(media,episode||1,Providers.testSource(),
        {total:media.episodes||12,epTitles:titles,seasons:playerSeasons(m,seasons),rootId:m.id,
         resolveEpisode:ep=>Providers.resolvePlayback(media,ep)});};
  }
  function showProviderPanel(media,episode){
    zone.innerHTML=Player.legalProviders(media);
    zone.scrollIntoView({behavior:'smooth'});
    bindTestStream(media,episode);
  }
  /* Official YouTube episode embed, inside the app (youtube-nocookie).
     Fallback link shown because channel owners may block embedding. */
  function showEmbed(media,episode){
    const embeds=Providers.officialEmbeds(media);
    if(!embeds.length)return false;
    const cur=embeds.find(e=>e.episode===episode)||embeds[0];
    zone.innerHTML=`<div class="panel"><h3>▶ ${I18N.t('official_episode')}${cur.episode?' · '+I18N.t('episode')+' '+cur.episode:''}</h3>
      <p class="synopsis">${I18N.t('official_embed_note')}</p>
      <div class="trailer-wrap"><iframe title="${UI.esc(cur.title||I18N.t('official_episode'))}"
        src="https://www.youtube-nocookie.com/embed/${UI.esc(cur.youtubeId)}?autoplay=1&rel=0"
        allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <p class="card-sub">${UI.esc(cur.site)}${cur.title?' · '+UI.esc(cur.title):''}</p>
      <p class="card-sub">${I18N.t('embed_blocked')}</p>
      <div class="btn-row"><a class="btn primary" href="${UI.esc(cur.url)}" target="_blank" rel="noopener noreferrer">${I18N.t('open_youtube')}</a></div>
      ${embeds.length>1?`<div class="tabs" style="flex-wrap:wrap;margin-top:10px">${embeds.map(e=>
        `<button data-embed-ep="${e.episode||''}" data-embed-id="${UI.esc(e.youtubeId)}" class="${e.youtubeId===cur.youtubeId?'active':''}">${e.episode?I18N.t('episode')+' '+e.episode:UI.esc(e.site)}</button>`).join('')}</div>`:''}
      </div>`+Player.legalProviders(media);
    zone.scrollIntoView({behavior:'smooth'});
    bindTestStream(media,episode);
    zone.querySelectorAll('[data-embed-id]').forEach(b=>b.onclick=()=>{
      const e=embeds.find(x=>x.youtubeId===b.dataset.embedId);
      if(e)showEmbed(media,e.episode||episode);});
    const prevProg=Store.state.watchProgress[media.id];
    if(!prevProg||prevProg.episode!==(cur.episode||episode||1))
      Store.saveWatch(media,cur.episode||episode||1,0,0);
    return true;
  }
  function showTrailer(media,episode){
    if(!media.trailer||!media.trailer.youtubeId)return false;
    zone.innerHTML=`<div class="panel"><h3>🎬 ${I18N.t('trailer')}</h3>
      <div class="trailer-wrap"><iframe title="${I18N.t('trailer')}"
        src="https://www.youtube-nocookie.com/embed/${UI.esc(media.trailer.youtubeId)}?autoplay=1&rel=0"
        allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <p class="card-sub">🎬 ${I18N.t('trailer')} — YouTube (official embed) · ${I18N.t('licensed_note')}</p>
      </div>`+Player.legalProviders(media);
    zone.scrollIntoView({behavior:'smooth'});
    bindTestStream(media,episode);
    return true;
  }
  /* Watch flow: licensed provider source → official YouTube episode embed
     → official trailer embed → legal external provider links. */
  async function watch(media,episode){
    const meta=episodeMeta(media);
    const titles={};for(const k in meta)titles[k]=meta[k].title;
    const played=await playEpisode(media,episode,media.episodes||12,titles,playerSeasons(m,seasons));
    if(played)return;
    if(showEmbed(media,episode))return;
    if(showTrailer(media,episode))return;
    showProviderPanel(media,episode);
  }
  function renderEpisodes(media){
    const box=document.getElementById('episode-list');if(!box)return;
    const meta=episodeMeta(media);
    const metaNums=Object.keys(meta).map(Number);
    const total=media.episodes||(metaNums.length?Math.max(...metaNums):12);
    const shown=Math.min(total,300);
    const prog=Store.state.watchProgress[media.id];
    const hasProvider=Providers.configured().length>0;
    box.innerHTML=`<div class="ep-list">${Array.from({length:shown},(_,i)=>i+1).map(n=>{
      const e=meta[n];
      const isCurrent=prog&&prog.episode===n;
      const pct=isCurrent&&prog.duration?Math.min(100,Math.round(prog.position/prog.duration*100)):0;
      const epEmbed=Providers.officialEmbeds(media).find(x=>x.episode===n);
      const avail=epEmbed?`<span class="avail-chip">▶ ${I18N.t('avail_embed')} · ${UI.esc(epEmbed.site)}</span>`
        :e&&e.site?`<span class="avail-chip">${I18N.t('available_on')} ${UI.esc(e.site)}</span>`
        :hasProvider?`<span class="avail-chip">${I18N.t('availability')}: ▶</span>`
        :`<span class="avail-chip dep">${I18N.t('provider_dependent')}</span>`;
      return `<button class="ep-card ${isCurrent?'current':''}" data-episode="${n}"
        aria-label="${I18N.t('episode')} ${n}">
        <span class="ep-thumb">${e&&e.thumbnail?`<img loading="lazy" src="${UI.esc(e.thumbnail)}" alt="" onerror="this.remove()">`:''}
          <span class="ep-num">${n}</span><span class="ep-play">▶</span></span>
        <span class="ep-info">
          <span class="ep-title">${UI.esc(e&&e.title?e.title:I18N.t('episode')+' '+n)}</span>
          <span class="ep-meta">${media.duration?media.duration+' '+I18N.t('duration_min')+' · ':''}${I18N.t('languages')}: ${(Providers.languageAvailability(media).audio||[]).join(', ')||'—'} · ${I18N.t('subtitles_avail')}: ${(Providers.languageAvailability(media).subtitles||[]).join(', ')||'—'}${prog&&(n<prog.episode||Store.listStatus(media.id)==='COMPLETED')?' · ✓ '+I18N.t('watched'):isCurrent&&prog.position>5?' · ◐ '+I18N.t('partial'):''}</span>
          <span>${avail}</span>
          ${pct?`<span class="ep-prog"><i style="width:${pct}%"></i></span>`:''}
        </span></button>`;}).join('')}</div>
      ${total>shown?`<p class="card-sub" style="margin-top:10px">${shown} / ${total} ${I18N.t('episodes')}</p>`:''}`;
    box.querySelectorAll('[data-episode]').forEach(b=>
      b.onclick=()=>watch(media,Number(b.dataset.episode)));
  }
  document.querySelectorAll('[data-favchar]').forEach(b=>b.onclick=()=>{
    const c=(m.characters||[]).find(x=>x.id===b.dataset.favchar);if(!c)return;
    const on=Store.toggleFavCharacter(c);
    b.classList.toggle('primary',on);
    b.innerHTML=(on?'❤️':'🤍')+' '+I18N.t('fav_character');});
  if(m.classic){
    zone.innerHTML='';
    const playlist=Classics.list.filter(c=>c.classic.category===m.classic.category);
    document.getElementById('btn-watch').onclick=()=>Classics.play(m,playlist);
    const epBox=document.getElementById('episode-list');
    if(epBox)epBox.innerHTML=`<div class="ep-list">${playlist.map((c,i)=>`
      <button class="ep-card ${c.id===m.id?'current':''}" data-classic="${UI.esc(c.id)}">
        <span class="ep-thumb"><img loading="lazy" src="${UI.esc(c.cover)}" alt="" onerror="this.remove()">
        <span class="ep-num">${i+1}</span><span class="ep-play">▶</span></span>
        <span class="ep-info"><span class="ep-title">${UI.esc(UI.title(c))}</span>
        <span class="ep-meta">${c.year} · 🎞️ ${I18N.t('classics_badge')}</span></span>
      </button>`).join('')}</div>`;
    document.querySelectorAll('[data-classic]').forEach(b=>b.onclick=()=>{
      const c=Classics.byId(b.dataset.classic);if(c)Classics.play(c,playlist);});
  }else if(isManga){
    zone.innerHTML=Player.legalProviders(m);
    const t=document.getElementById('btn-test-stream');
    if(t){t.textContent=I18N.t('read')+' (demo)';t.onclick=()=>Reader.openReader(m);}
    document.getElementById('btn-read').onclick=()=>Reader.openReader(m);
  }else{
    renderEpisodes(m);
    document.getElementById('btn-watch').onclick=()=>watch(current,1);
    const cont=document.getElementById('btn-continue');
    if(cont)cont.onclick=()=>watch(m,saved.episode);
    document.querySelectorAll('#season-tabs button').forEach(b=>b.onclick=async()=>{
      document.querySelectorAll('#season-tabs button').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      const box=document.getElementById('episode-list');box.innerHTML=UI.loading(4);
      Store.state.lastSeason[m.id]=b.dataset.season;Store.save();
      try{current=await API.detail(b.dataset.season);renderEpisodes(current);}
      catch(e){box.innerHTML=UI.errorState();}
    });
    const lastSeasonId=Store.state.lastSeason[m.id];
    if(lastSeasonId&&String(lastSeasonId)!==String(m.id)){
      const btn=[...document.querySelectorAll('#season-tabs button')]
        .find(x=>String(x.dataset.season)===String(lastSeasonId));
      if(btn)btn.click();
    }
  }
  const epBtn=document.getElementById('btn-episodes');
  if(epBtn)epBtn.onclick=()=>{const sec=document.getElementById('episodes-section');
    if(sec)sec.scrollIntoView({behavior:'smooth'});};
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
  let myScore=(Store.state.userRatings[m.id]||{}).score||0;
  document.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{
    myScore=Number(b.dataset.star);
    document.querySelectorAll('[data-star]').forEach(x=>{
      const on=Number(x.dataset.star)<=myScore;
      x.classList.toggle('on',on);x.textContent=on?'★':'☆';});});
  document.getElementById('save-review').onclick=()=>{
    Store.setUserRating(m,myScore,document.getElementById('my-review').value.trim());
    UI.toast('⭐ '+I18N.t('saved'));};
  document.getElementById('add-comment').onclick=()=>{
    const txt=document.getElementById('comment-text').value;
    if(!txt.trim()){UI.toast('✕');return;}
    Store.addComment(m.id,txt,saved?saved.episode:null);
    pageDetail(m.id);};
  document.querySelectorAll('[data-del-comment]').forEach(b=>b.onclick=()=>{
    Store.deleteComment(m.id,b.dataset.delComment);pageDetail(m.id);});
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
  setView(`<h1 style="font-weight:900">🗓️ ${I18N.t('calendar_title')}</h1>
  <div class="tabs" id="cal-tabs">
    <button data-cal="all" class="active">${I18N.t('all_releases')}</button>
    <button data-cal="mine">⭐ ${I18N.t('personal_calendar')}</button></div>
  <div id="cal">${UI.loading(6)}</div>`);
  let calMode='all',calItems=[];
  document.querySelectorAll('#cal-tabs button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#cal-tabs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');calMode=b.dataset.cal;renderCal();});
  function renderCal(){
    const items=calMode==='mine'?calItems.filter(s=>Store.state.lists[s.media.id]):calItems;
    const byDay={};
    for(const s of items){
      const d=new Date(s.airingAt*1000);
      const key=d.toLocaleDateString(I18N.lang==='ar'?'ar-EG':I18N.lang,{weekday:'long',day:'numeric',month:'long'});
      (byDay[key]=byDay[key]||[]).push(s);
    }
    document.getElementById('cal').innerHTML=Object.keys(byDay).length?
      Object.entries(byDay).map(([day,list])=>`<div class="day-group"><h3>${UI.esc(day)}</h3>
      ${list.map(s=>`<a class="airing" href="#/title/${encodeURIComponent(s.media.id)}">
        ${s.media.cover?`<img loading="lazy" src="${UI.esc(s.media.cover)}" alt="">`:''}
        <div class="grow"><strong>${UI.esc(UI.title(s.media))}</strong>
        <div class="card-sub">${I18N.t('episode')} ${s.episode||'—'} · ${new Date(s.airingAt*1000).toLocaleTimeString(I18N.lang==='ar'?'ar-EG':I18N.lang,{hour:'2-digit',minute:'2-digit'})} · ${I18N.t({full:'avail_full',embed:'avail_embed',trailer:'avail_trailer',metadata:'avail_metadata',none:'avail_none'}[Providers.availability(s.media)])}</div></div>
        ${s.media.score?`<span class="chip gold">★ ${(s.media.score/10).toFixed(1)}</span>`:''}</a>`).join('')}</div>`).join('')
      :UI.state('🗓️',I18N.t('empty'),calMode==='mine'?I18N.t('notif_empty'):'');
  }
  try{
    calItems=await API.airing(7);renderCal();
  }catch(e){document.getElementById('cal').innerHTML=UI.errorState();}
}
function pageMyList(){
  const entries=Object.values(Store.state.lists);
  const animeEntries=entries.filter(e=>e.snapshot.type!=='MANGA');
  const mangaEntries=entries.filter(e=>e.snapshot.type==='MANGA');
  const favs=Object.values(Store.state.favorites);
  const count=(list,s)=>list.filter(e=>e.status===s).length;
  setView(`<h1 style="font-weight:900">⭐ ${I18N.t('library')}</h1>
  <div class="stats" style="margin-bottom:18px">
    <div class="stat"><b>${animeEntries.length}</b><span>🎬 ${I18N.t('anime')}</span></div>
    <div class="stat"><b>${mangaEntries.length}</b><span>📚 ${I18N.t('manga')}</span></div>
    <div class="stat"><b>${favs.length}</b><span>❤️ ${I18N.t('favorites')}</span></div>
    <div class="stat"><b>${count(entries,'COMPLETED')}</b><span>✓ ${I18N.t('completed')}</span></div>
    <div class="stat"><b>${Store.state.collections.length}</b><span>🗂️ ${I18N.t('collections')}</span></div>
  </div>
  <div class="tabs" id="lib-kind">
    <button data-kind="anime" class="active">🎬 ${I18N.t('anime')} (${animeEntries.length})</button>
    <button data-kind="manga">📚 ${I18N.t('manga')} / ${I18N.t('manhwa')} (${mangaEntries.length})</button>
    <button data-kind="favorites">❤️ ${I18N.t('favorites')} (${favs.length})</button>
  </div>
  <div class="filters">
    <div class="field"><input class="input" id="lib-search" type="search" placeholder="🔍 ${I18N.t('search')}"></div>
    <div class="field"><select class="input" id="lib-sort">
      <option value="added">${I18N.t('recently_added')}</option>
      <option value="score">★ ${I18N.t('rating')}</option>
      <option value="title">A–Z</option>
      <option value="year">${I18N.t('year')}</option></select></div>
  </div>
  <div class="tabs" id="list-tabs"></div>
  <div id="list-box"></div>
  ${Store.state.collections.length?`<section class="section"><div class="section-head"><h2>🗂️ ${I18N.t('collections')}</h2></div>
    ${Store.state.collections.map(c=>`<div class="panel"><h3>${UI.esc(c.name)} (${c.items.length})</h3>
    <button class="btn small danger" data-del-col="${c.id}">${I18N.t('delete')}</button></div>`).join('')}</section>`:''}`);
  let kind='anime',filter='';
  function statusesFor(){
    return kind==='manga'?['WATCHING','COMPLETED','PLANNED','PAUSED']
                         :['WATCHING','COMPLETED','PLANNED','PAUSED','DROPPED'];
  }
  function statusLabelFor(s){
    return s==='WATCHING'&&kind==='manga'?I18N.t('reading'):I18N.t(s.toLowerCase());
  }
  function renderTabs(){
    const list=kind==='anime'?animeEntries:mangaEntries;
    document.getElementById('list-tabs').innerHTML=kind==='favorites'?'':`
      <button data-s="" class="${filter===''?'active':''}">${I18N.t('all')} (${list.length})</button>
      ${statusesFor().map(s=>`<button data-s="${s}" class="${filter===s?'active':''}">${statusLabelFor(s)} (${count(list,s)})</button>`).join('')}`;
    document.querySelectorAll('#list-tabs button').forEach(b=>b.onclick=()=>{filter=b.dataset.s;render();});
  }
  function render(){
    renderTabs();
    const box=document.getElementById('list-box');
    if(kind==='favorites'){
      box.innerHTML=favs.length?UI.grid(favs):UI.state('❤️',I18N.t('empty'),'');
      return;
    }
    let list=(kind==='anime'?animeEntries:mangaEntries).filter(e=>!filter||e.status===filter);
    const q=(document.getElementById('lib-search')||{}).value||'';
    if(q.trim())list=list.filter(e=>UI.title(e.snapshot).toLowerCase().includes(q.trim().toLowerCase()));
    const sortBy=(document.getElementById('lib-sort')||{}).value||'added';
    list=[...list].sort((a,b)=>sortBy==='score'?(b.snapshot.score||0)-(a.snapshot.score||0)
      :sortBy==='title'?UI.title(a.snapshot).localeCompare(UI.title(b.snapshot))
      :sortBy==='year'?(b.snapshot.year||0)-(a.snapshot.year||0)
      :(b.addedAt||0)-(a.addedAt||0));
    box.innerHTML=list.length?
      `<div class="grid">${list.map(e=>UI.card(e.snapshot,
        `<label class="card-sub">${I18N.t('status')}</label>
         <select class="input" data-status="${UI.esc(e.snapshot.id)}" style="min-height:44px">
         ${statusesFor().map(s=>`<option value="${s}" ${s===e.status?'selected':''}>${statusLabelFor(s)}</option>`).join('')}
         <option value="">✕ ${I18N.t('delete')}</option></select>`)).join('')}</div>`
      :UI.state('⭐',I18N.t('empty'),'');
    document.querySelectorAll('[data-status]').forEach(sel=>{
      sel.addEventListener('click',e=>e.preventDefault());
      sel.onchange=()=>{const entry=Store.state.lists[sel.dataset.status];
        if(!entry)return;
        if(sel.value)Store.setList(entry.snapshot,sel.value);else Store.setList(entry.snapshot,null);
        pageMyList();};});
  }
  document.getElementById('lib-search').addEventListener('input',render);
  document.getElementById('lib-sort').addEventListener('change',render);
  document.querySelectorAll('#lib-kind button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#lib-kind button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');kind=b.dataset.kind;filter='';render();});
  document.querySelectorAll('[data-del-col]').forEach(b=>b.onclick=()=>{
    Store.state.collections=Store.state.collections.filter(c=>c.id!==b.dataset.delCol);
    Store.save();pageMyList();});
  render();
}
async function pageNotifications(){
  setView(`<h1 style="font-weight:900">🔔 ${I18N.t('notif_center')}</h1>
  <div class="btn-row" style="margin:0 0 14px"><button class="btn" id="notif-refresh">↻ ${I18N.t('refresh')}</button></div>
  <div id="notif-page">${UI.loading(4)}</div>`);
  document.getElementById('notif-refresh').onclick=()=>{API.clearCache();pageNotifications();};
  const box=document.getElementById('notif-page');
  const ann=Store.state.admin.announcement;
  try{
    const[airing,updatedManga]=await Promise.all([
      API.airing(7).catch(()=>[]),
      API.list({type:'MANGA',sort:['UPDATED_AT_DESC'],status:'RELEASING'}).catch(()=>[])]);
    const inLib=id=>!!Store.state.lists[id];
    const myEps=airing.filter(s=>inLib(s.media.id));
    const myManga=updatedManga.filter(m=>inLib(m.id));
    const upcomingLib=Object.values(Store.state.lists)
      .filter(e=>e.snapshot.status==='NOT_YET_RELEASED').map(e=>e.snapshot);
    const fmtDate=ts=>new Date(ts*1000).toLocaleString(I18N.lang==='ar'?'ar-EG':I18N.lang,
      {weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    const item=(icon,media,sub)=>`<div class="notif"><span>${icon}</span><div>
      <a href="#/title/${encodeURIComponent(media.id)}"><strong>${UI.esc(UI.title(media))}</strong></a>
      <div class="card-sub">${sub}</div></div></div>`;
    box.innerHTML=`
    ${ann?`<div class="panel"><h3>📢 ${I18N.t('announcements')}</h3><p class="synopsis">${UI.esc(ann)}</p></div>`:''}
    <div class="panel"><h3>🗓️ ${I18N.t('notif_new_eps')}</h3>
      ${myEps.length?myEps.map(s=>item('▶',s.media,`${I18N.t('episode')} ${s.episode} · ${fmtDate(s.airingAt)}`)).join('')
        :`<p class="card-sub">${I18N.t('notif_empty')}</p>`}</div>
    <div class="panel"><h3>📚 ${I18N.t('notif_updated_manga')}</h3>
      ${myManga.length?myManga.map(m=>item('📖',m,m.updatedAt?fmtDate(m.updatedAt):UI.statusLabel(m.status))).join('')
        :`<p class="card-sub">${I18N.t('notif_empty')}</p>`}</div>
    <div class="panel"><h3>▶ ${I18N.t('content_alerts')}</h3>
      ${(()=>{const playable=Object.values(Store.state.lists).map(e=>e.snapshot)
        .filter(m=>Providers.availability(m)==='full');
        return playable.length?playable.map(m=>item('▶',m,I18N.t('avail_full'))).join('')
        :`<p class="card-sub">${I18N.t('notif_empty')}</p>`;})()}</div>
    <div class="panel"><h3>🌟 ${I18N.t('notif_upcoming')}</h3>
      ${upcomingLib.length?upcomingLib.map(m=>item('🗓️',m,(m.year||'')+' · '+UI.statusLabel(m.status))).join('')
        :`<p class="card-sub">${I18N.t('notif_empty')}</p>`}</div>`;
  }catch(e){box.innerHTML=UI.errorState();}
}
async function pageDiscover(){
  const cs=currentSeason();
  const years=Array.from({length:12},(_,i)=>cs.year-i);
  setView(`<h1 style="font-weight:900">🧭 ${I18N.t('discover')}</h1>
  <div class="panel"><h3>🏷️ ${I18N.t('genre_explore')}</h3>
    <div class="tabs" style="flex-wrap:wrap">${GENRES.map(g=>
      `<button onclick="location.hash='#/anime?genre=${encodeURIComponent(g)}'">${g}</button>`).join('')}</div></div>
  <div class="panel"><h3>✨ ${I18N.t('discover')}</h3>
    <div class="btn-row" style="flex-wrap:wrap">
      <button class="btn primary" id="disc-surprise">${I18N.t('surprise_me')}</button>
      <a class="btn" href="#/assistant">🤖 ${I18N.t('assistant')}</a>
      <button class="btn" data-tool="short">${I18N.t('short_anime')}</button>
      <button class="btn" data-tool="long">${I18N.t('long_anime')}</button>
      <button class="btn" data-tool="recent">${I18N.t('recently_released')}</button>
      <button class="btn" data-tool="anticipated">${I18N.t('most_anticipated')}</button>
    </div>
    <h3 style="margin-top:14px">${I18N.t('by_mood')}</h3>
    <div class="tabs" style="flex-wrap:wrap" id="mood-tabs">
      ${[['mood_happy','Comedy'],['mood_sad','Drama'],['mood_excited','Action'],
         ['mood_calm','Slice of Life'],['mood_thrill','Thriller'],['mood_romantic','Romance']]
        .map(([k,g])=>`<button data-mood="${g}">${I18N.t(k)}</button>`).join('')}
    </div>
    <div id="disc-tool"></div></div>
  <div class="panel"><h3>🎡 ${I18N.t('random_picker')}</h3>
    <div class="btn-row"><button class="btn primary" id="disc-wheel">${I18N.t('spin')}</button></div>
    <div id="wheel-result"></div>
    <h3 style="margin-top:16px">🏢 ${I18N.t('studios_explore')}</h3>
    <div class="tabs" style="flex-wrap:wrap" id="studio-tabs">
      ${['MAPPA','ufotable','Wit Studio','Madhouse','Bones','Kyoto Animation','Toei Animation','Studio Ghibli'].map(s=>
        `<button data-studio="${s}">${s}</button>`).join('')}
    </div><div id="studio-result"></div></div>
  <div class="panel"><h3>🍂 ${I18N.t('season_discover')}</h3>
    <div class="filters">
      <div class="field"><label>${I18N.t('season')}</label><select class="input" id="disc-season">
        ${['WINTER','SPRING','SUMMER','FALL'].map(s=>
          `<option value="${s}" ${s===cs.season?'selected':''}>${I18N.t(s.toLowerCase())}</option>`).join('')}</select></div>
      <div class="field"><label>${I18N.t('year')}</label><select class="input" id="disc-year">
        ${years.map(y=>`<option ${y===cs.year?'selected':''}>${y}</option>`).join('')}</select></div>
    </div>
    <div id="disc-seasonal">${UI.loading(4)}</div></div>
  <div class="panel"><h3>🏆 ${I18N.t('rankings')}</h3>
    <div class="tabs" id="rank-tabs">
      <button data-sort="TRENDING_DESC" class="active">🔥 ${I18N.t('trending')}</button>
      <button data-sort="POPULARITY_DESC">⭐ ${I18N.t('popular')}</button>
      <button data-sort="SCORE_DESC">🏆 ${I18N.t('top_rated')}</button>
    </div>
    <div id="disc-ranks">${UI.loading(4)}</div></div>
  <div class="panel"><h3>▶ ${I18N.t('watch_hub')}</h3>
    <p class="synopsis">${I18N.t('watch_hub_note')}</p>
    <div class="btn-row"><a class="btn primary" href="#/watch">▶ ${I18N.t('playable_only')}</a>
    <a class="btn" href="#/classics">🎞️ ${I18N.t('classics_library')} (${Classics.list.length})</a></div></div>
  <div class="btn-row"><a class="btn primary" href="#/search">🔍 ${I18N.t('advanced_filters')}</a></div>
  <div id="disc-rec"></div>`);
  async function loadSeasonal(){
    const box=document.getElementById('disc-seasonal');box.innerHTML=UI.loading(4);
    try{
      const items=await API.list({type:'ANIME',sort:['POPULARITY_DESC'],
        season:document.getElementById('disc-season').value,
        year:Number(document.getElementById('disc-year').value),perPage:18});
      box.innerHTML=items.length?UI.grid(items):UI.state('🍂',I18N.t('empty'),'');
    }catch(e){box.innerHTML=UI.errorState();}
  }
  async function loadRanks(sort){
    const box=document.getElementById('disc-ranks');box.innerHTML=UI.loading(4);
    try{
      const items=await API.list({type:'ANIME',sort:[sort],perPage:20});
      box.innerHTML=`<div class="rank-list">${items.map((m,i)=>`
        <a class="rank-item" href="#/title/${encodeURIComponent(m.id)}">
          <span class="rank-num">${i+1}</span>
          ${UI.cover(m)?`<img loading="lazy" src="${UI.esc(UI.cover(m))}" alt="">`:''}
          <span style="flex:1;min-width:0"><strong>${UI.esc(UI.title(m))}</strong>
          <span class="card-sub" style="display:block">${[m.year,(m.genres||[]).slice(0,2).join(' • ')].filter(Boolean).join(' · ')}</span></span>
          ${m.score?`<span class="chip gold">★ ${(m.score/10).toFixed(1)}</span>`:''}
        </a>`).join('')}</div>`;
    }catch(e){box.innerHTML=UI.errorState();}
  }
  document.getElementById('disc-season').onchange=loadSeasonal;
  document.getElementById('disc-year').onchange=loadSeasonal;
  document.querySelectorAll('#rank-tabs button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#rank-tabs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');loadRanks(b.dataset.sort);});
  loadSeasonal();loadRanks('TRENDING_DESC');
  const toolBox=document.getElementById('disc-tool');
  const showTool=async(loader)=>{
    toolBox.innerHTML=UI.loading(6);
    try{const items=await loader();
      toolBox.innerHTML=items.length?UI.grid(items.slice(0,18)):UI.state('🔍',I18N.t('empty'),'');
    }catch(e){toolBox.innerHTML=UI.errorState();}};
  document.getElementById('disc-surprise').onclick=async()=>{
    try{
      const items=await API.list({type:'ANIME',sort:['POPULARITY_DESC'],perPage:30});
      if(items.length){const pick=items[Math.floor(Math.random()*items.length)];
        location.hash='#/title/'+encodeURIComponent(pick.id);}
    }catch(e){UI.toast(I18N.t('error'));}};
  document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
    const t=b.dataset.tool;
    if(t==='short')showTool(()=>API.list({type:'ANIME',sort:['SCORE_DESC'],maxEpisodes:13,perPage:30}));
    else if(t==='long')showTool(()=>API.list({type:'ANIME',sort:['POPULARITY_DESC'],minEpisodes:50,perPage:30}));
    else if(t==='recent')showTool(()=>API.list({type:'ANIME',sort:['START_DATE_DESC'],status:'RELEASING'}));
    else if(t==='anticipated')showTool(()=>API.list({type:'ANIME',sort:['POPULARITY_DESC'],status:'NOT_YET_RELEASED'}));
  });
  document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>
    showTool(()=>API.list({type:'ANIME',sort:['SCORE_DESC'],genre:b.dataset.mood})));
  document.getElementById('disc-wheel').onclick=async()=>{
    const box=document.getElementById('wheel-result');
    box.innerHTML='<p class="card-sub">🎡 …</p>';
    try{
      const pool=[...Classics.list,...await API.list({type:'ANIME',sort:['POPULARITY_DESC'],perPage:30})];
      let i=0;const iv=setInterval(()=>{
        const pick=pool[Math.floor(Math.random()*pool.length)];
        box.innerHTML=UI.grid([pick]);
        if(++i>=8){clearInterval(iv);
          box.innerHTML=`<p class="synopsis">🎉 ${UI.esc(UI.title(pick))}</p>`+UI.grid([pick]);}
      },140);
    }catch(e){box.innerHTML=UI.errorState();}};
  document.querySelectorAll('[data-studio]').forEach(b=>b.onclick=async()=>{
    const box=document.getElementById('studio-result');box.innerHTML=UI.loading(6);
    try{
      const items=await API.list({type:'ANIME',sort:['POPULARITY_DESC'],studio:b.dataset.studio,perPage:18});
      box.innerHTML=items.length?UI.grid(items):UI.state('🏢',I18N.t('empty'),'');
    }catch(e){box.innerHTML=UI.errorState();}});
  /* personalized recommendations */
  const myGenres=[...new Set(Object.values(Store.state.lists).flatMap(e=>e.snapshot.genres||[]))];
  if(myGenres.length){
    try{
      const rec=await API.list({type:'ANIME',sort:['SCORE_DESC'],genre:myGenres[0]});
      document.getElementById('disc-rec').innerHTML=UI.rail('💜 '+I18N.t('recommended'),rec);
    }catch(e){}
  }
}
function fmtMB(bytes){return (Math.round((bytes||0)/104857.6)/10)+' MB'}
function pageDownloads(){
  const saved=[...Object.values(Store.state.lists).map(e=>e.snapshot),
               ...Object.values(Store.state.favorites)];
  const unique=[...new Map(saved.map(m=>[m.id,m])).values()];
  const mine=window.Downloads?Downloads.list():[];
  setView(`<h1 style="font-weight:900">⬇️ ${I18N.t('downloads')}</h1>
  <div class="panel"><p class="synopsis">👑 ${I18N.t('premium_note')}</p>
  <p class="synopsis">⚖️ ${I18N.t('downloads_note')}</p>
  <p class="card-sub" id="storage-info">${I18N.t('storage_used')}: ${fmtMB(window.Downloads?Downloads.usageBytes():0)} · ${mine.length} ⬇️</p>
  <div class="btn-row"><a class="btn primary" href="#/premium">👑 ${I18N.t('premium_free')}</a>
  <button class="btn" id="dl-clear-cache">🧹 Cache</button></div></div>
  <section class="section"><div class="section-head"><h2>⬇️ ${I18N.t('my_downloads')} (${mine.length})</h2></div>
  ${mine.length?`<div class="grid">${mine.map(d=>`
    <div class="card"><div class="cover"><img loading="lazy" src="${UI.esc(d.cover)}" alt="" onerror="this.style.display='none'">
    <span class="status">${fmtMB(d.size)}</span></div>
    <div class="card-body"><div class="card-title">${UI.esc(d.title)}</div>
    <div class="card-sub">✓ ${I18N.t('offline_badge')}${d.year?' · '+d.year:''}</div>
    <div class="btn-row"><button class="btn primary small" data-play-dl="${UI.esc(d.id)}">${I18N.t('play_offline')}</button>
    <button class="btn danger small" data-del-dl="${UI.esc(d.id)}" aria-label="${I18N.t('delete_download')}">🗑️</button></div>
    </div></div>`).join('')}</div>`
    :UI.emptyPanel('⬇️',I18N.t('my_downloads'),I18N.t('empty'),
      `<a class="btn primary" href="#/classics">🎞️ ${I18N.t('classics_library')}</a>`)}
  </section>
  <section class="section"><div class="section-head"><h2>🎞️ ${I18N.t('offline_classics')} (${Classics.list.length})</h2></div>
    <div class="grid">${Classics.list.map(c=>`
      <div class="card"><div class="cover"><img loading="lazy" src="${UI.esc(c.cover)}" alt="" onerror="this.style.display='none'">
      <span class="status">${c.year||''}</span></div>
      <div class="card-body"><div class="card-title">${UI.esc(UI.title(c))}</div>
      <div class="progress" data-dl-bar="${UI.esc(c.id)}" hidden><i style="width:0%"></i></div>
      <div class="btn-row">
        <button class="btn primary small" data-play-classic="${UI.esc(c.id)}">▶ ${I18N.t('play_inside')}</button>
        ${window.Downloads&&Downloads.has(c.id)
          ?`<span class="chip gold">${I18N.t('downloaded')}</span>`
          :`<button class="btn small" data-dl="${UI.esc(c.id)}">${I18N.t('download_now')}</button>`}
      </div></div></div>`).join('')}</div></section>
  ${unique.length?`<section class="section"><div class="section-head"><h2>💾 ${I18N.t('mylist')} (offline metadata)</h2></div>${UI.grid(unique)}</section>`:''}`);
  bindClassicCards(view,Classics.list);
  document.getElementById('dl-clear-cache').onclick=()=>{API.clearCache();UI.toast('🧹');};
  view.querySelectorAll('[data-dl]').forEach(btn=>btn.onclick=async()=>{
    const c=Classics.byId(btn.dataset.dl);if(!c)return;
    const bar=view.querySelector(`[data-dl-bar="${CSS.escape(c.id)}"]`);
    btn.disabled=true;btn.textContent=I18N.t('downloading');
    if(bar)bar.hidden=false;
    try{
      await Downloads.download(c,pct=>{
        if(bar&&pct!=null)bar.querySelector('i').style.width=pct+'%';
        if(pct!=null)btn.textContent=I18N.t('downloading')+' '+pct+'%';});
      UI.toast('⬇️ '+I18N.t('download_done'));pageDownloads();
    }catch(e){
      btn.disabled=false;btn.textContent=I18N.t('download_now');
      if(bar)bar.hidden=true;UI.toast('✕ '+I18N.t('download_failed'));}
  });
  view.querySelectorAll('[data-play-dl]').forEach(btn=>btn.onclick=()=>{
    const c=Classics.byId(btn.dataset.playDl);if(c)Classics.play(c,Classics.list);});
  view.querySelectorAll('[data-del-dl]').forEach(btn=>btn.onclick=async()=>{
    await Downloads.remove(btn.dataset.delDl);UI.toast('🗑️');pageDownloads();});
  if(navigator.storage&&navigator.storage.estimate)
    navigator.storage.estimate().then(e=>{
      const el=document.getElementById('storage-info');
      if(el)el.textContent+=' · Browser: '+fmtMB(e.usage||0);});
}
/* All-features-free premium page: every entry opens the real feature. */
function pagePremium(){
  const F=[
    ['🚫','feat_adfree','#/about'],['⬇️','feat_downloads','#/downloads'],
    ['🎧','feat_background','#/watch'],['🖼️','feat_pip','#/watch'],
    ['🖥️','feat_servers','#/classics'],['💬','feat_subs','#/settings'],
    ['⏭️','feat_skip','#/settings'],['▶️','feat_autonext','#/settings'],
    ['⏱️','feat_resume','#/continue'],['💾','feat_sync','#/settings'],
    ['👤','feat_profiles','#/profile'],['🎨','feat_themes','#/settings'],
    ['🔔','feat_notif','#/notifications'],['👨‍👩‍👧','feat_parental','#/settings'],
    ['📶','feat_datasaver','#/settings'],['🏆','feat_stats','#/profile'],
    ['🗂️','feat_collections','#/collections'],['🗓️','feat_calendar','#/calendar'],
    ['🔍','feat_filters','#/search'],['❤️','favorites_page','#/favorites']];
  setView(`<h1 style="font-weight:900">${I18N.t('premium_title')}</h1>
  <div class="panel free-hero"><p class="synopsis">${I18N.t('premium_note')}</p>
  <div class="btn-row"><a class="btn primary" href="#/watch">▶ ${I18N.t('watch_hub')}</a>
  <a class="btn" href="#/downloads">⬇️ ${I18N.t('downloads')}</a></div></div>
  <div class="free-grid">${F.map(([ic,key,href])=>
    `<a class="free-item" href="${href}"><span class="free-ic">${ic}</span>
     <span>${I18N.t(key)}</span><span class="chip gold">0</span></a>`).join('')}</div>
  <p class="card-sub" style="margin-top:14px">⚖️ ${I18N.t('licensed_note')}</p>`);
}

function googleClick(){
  const url=Cloud.googleUrl();
  if(url){location.href=url;return;}
  UI.sheet(`<h2>G ${I18N.t('google_signin')}</h2>
  <p class="synopsis">🔒 ${I18N.t('google_setup_needed')}</p>
  <div class="btn-row">
    <button class="btn primary" id="g-guest">👋 ${I18N.t('guest_enter')}</button>
    <button class="btn" id="g-local">${I18N.t('login')} / ${I18N.t('signup')}</button>
  </div>`);
  document.getElementById('g-guest').onclick=()=>{
    Store.state.guest=true;Store.save();UI.closeSheet();
    UI.toast('👋 '+I18N.t('guest_mode'));route();};
  document.getElementById('g-local').onclick=()=>authSheet('login');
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
  <div class="btn-row">
    <button class="btn ghost" id="au-guest">👋 ${I18N.t('guest_enter')}</button>
    <button class="btn ghost" id="au-google">G ${I18N.t('google_signin')}</button>
  </div>
  <p class="card-sub">${Cloud.isConfigured()?'☁️ Supabase ✓':'🔒 '+I18N.t('cloud_needed')}</p>
  <p class="card-sub">🔒 ${I18N.t('local_only')}</p>`);
  document.getElementById('au-guest').onclick=()=>{
    Store.state.guest=true;Store.save();UI.closeSheet();
    UI.toast('👋 '+I18N.t('guest_mode'));route();};
  document.getElementById('au-google').onclick=googleClick;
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
      const email=document.getElementById('au-email').value;
      const pass=document.getElementById('au-pass').value;
      const wasGuest=Store.state.guest;
      if(Cloud.isConfigured()){
        await Cloud.emailAuth(mode,email,pass);
        /* keep a local mirror account so lists/progress keep working */
        try{await Store.signup(document.getElementById('au-name')?
          document.getElementById('au-name').value:email.split('@')[0],email,pass);}
        catch(e){await Store.login(email,pass);}
      }else if(mode==='signup')await Store.signup(document.getElementById('au-name').value,email,pass);
      else await Store.login(email,pass);
      Store.state.guest=false;Store.save();
      UI.closeSheet();UI.toast(wasGuest?I18N.t('migrated'):'👋');route();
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
      <button class="btn" id="btn-signup">${I18N.t('signup')}</button>
      <button class="btn ghost" id="btn-guest">👋 ${I18N.t('guest_enter')}</button>
      <button class="btn ghost" id="btn-google">G ${I18N.t('google_signin')}</button></div>
      <p class="card-sub">🔒 ${I18N.t('local_only')}</p></div>`}
  <div class="panel"><h3>👥 ${I18N.t('profiles')}</h3>
    <div class="profile-row" id="profile-row">
      ${Store.state.profiles.map(pr=>`<button class="profile-card ${pr.id===Store.state.activeProfile?'active':''}"
        data-profile="${pr.id}" aria-label="${UI.esc(pr.name)}">
        <span class="pav">${pr.avatar}</span><span>${UI.esc(pr.name)}</span>
        ${pr.pinHash?'<span class="card-sub">🔒 PIN</span>':''}</button>`).join('')}
    </div>
    <div class="filters" style="margin-top:14px">
      <div class="field"><label>${I18N.t('name')}</label><input class="input" id="prof-name"></div>
      <div class="field"><label>${I18N.t('profile_pin')}</label><input class="input" id="prof-pin" type="password" inputmode="numeric" maxlength="8"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="prof-create">+ ${I18N.t('new_profile')}</button>
    ${Store.state.activeProfile!=='default'?`<button class="btn" id="prof-setpin">🔒 PIN</button>
    <button class="btn danger" id="prof-delete">${I18N.t('delete')}</button>`:''}</div>
  </div>
  <section class="section"><div class="section-head"><h2>📊 ${I18N.t('stats')}</h2></div>
    <div class="stats">
      <div class="stat"><b>${entries.length}</b><span>${I18N.t('mylist')}</span></div>
      <div class="stat"><b>${count('WATCHING')}</b><span>${I18N.t('watching')}</span></div>
      <div class="stat"><b>${count('COMPLETED')}</b><span>${I18N.t('completed')}</span></div>
      <div class="stat"><b>${Object.keys(Store.state.favorites).length}</b><span>${I18N.t('favorites')}</span></div>
      <div class="stat"><b>${watched}</b><span>▶ ${I18N.t('continue_watching')}</span></div>
      <div class="stat"><b>${read}</b><span>📖 ${I18N.t('continue_reading')}</span></div>
      <div class="stat"><b>${Store.state.collections.length}</b><span>${I18N.t('collections')}</span></div>
      <div class="stat"><b>${Math.round(Object.values(Store.state.watchProgress).reduce((a,p)=>a+(p.position||0),0)/60)}</b><span>⏱ ${I18N.t('stats_hours')}</span></div>
      <div class="stat"><b>${Object.keys(Store.state.favCharacters).length}</b><span>🧑‍🎤 ${I18N.t('characters')}</span></div>
    </div></section>
  ${(()=>{const a=achievements();return `<div class="panel"><h3>🏅 ${I18N.t('achievements')}</h3>
    <p class="synopsis">🔥 ${I18N.t('streak')}: <strong>${a.streak}</strong> ${I18N.t('streak_days')} ·
    ⭐ ${I18N.t('level')} <strong>${a.level}</strong> · ${a.earned}/${a.list.length}</p>
    <div class="badge-grid">${a.list.map(([ic,key,on])=>`
      <div class="badge-item ${on?'on':'off'}"><span>${ic}</span>
      <strong>${I18N.t(key)}</strong><small>${on?'✓':I18N.t('locked')}</small></div>`).join('')}</div></div>`;})()}
  <div class="panel"><h3>⚙️ ${I18N.t('settings')}</h3>
    <label class="switch-row"><span>🙈 ${I18N.t('spoiler')}</span>
      <input type="checkbox" id="set-spoiler" ${st.spoiler?'checked':''}></label>
    <label class="switch-row"><span>⏭ ${I18N.t('auto_next')}</span>
      <input type="checkbox" id="set-autonext" ${st.autoNext?'checked':''}></label>
    <label class="switch-row"><span>🔔 ${I18N.t('enable_notif')}</span>
      <input type="checkbox" id="set-notif" ${st.notif?'checked':''}></label>
    <p class="card-sub">📱 ${I18N.t('install')}</p>
    <div class="btn-row"><a class="btn primary" href="#/settings">⚙️ ${I18N.t('settings_title')}</a></div>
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
  const guestBtn=document.getElementById('btn-guest'),googleBtn=document.getElementById('btn-google');
  if(guestBtn)guestBtn.onclick=()=>{Store.state.guest=true;Store.save();
    UI.toast('👋 '+I18N.t('guest_mode'));route();};
  if(googleBtn)googleBtn.onclick=googleClick;
  if(logout)logout.onclick=()=>{Store.logout();route();};
  document.querySelectorAll('[data-avatar]').forEach(b=>b.onclick=()=>{Store.setAvatar(b.dataset.avatar);route();});
  document.querySelectorAll('[data-profile]').forEach(b=>b.onclick=async()=>{
    const id=b.dataset.profile;
    if(id===Store.state.activeProfile)return;
    const prof=Store.state.profiles.find(x=>x.id===id);
    let pin='';
    if(prof&&prof.pinHash){pin=prompt(I18N.t('enter_pin'))||'';}
    try{await Store.switchProfile(id,pin);applyAppearance();UI.toast('👥 '+prof.name);route();}
    catch(e){UI.toast('🔒 '+I18N.t('wrong_pin'));}});
  const profCreate=document.getElementById('prof-create');
  if(profCreate)profCreate.onclick=async()=>{
    try{
      const prof=await Store.createProfile(document.getElementById('prof-name').value,
        ['🦊','🐺','🐉','🦉','🐱','🤖'][Store.state.profiles.length%6],
        document.getElementById('prof-pin').value.trim());
      await Store.switchProfile(prof.id,document.getElementById('prof-pin').value.trim());
      UI.toast('👥 '+prof.name);route();
    }catch(e){UI.toast('✕ '+I18N.t('name'));}};
  const profPin=document.getElementById('prof-setpin');
  if(profPin)profPin.onclick=async()=>{
    await Store.setProfilePin(Store.state.activeProfile,
      document.getElementById('prof-pin').value.trim()||null);
    UI.toast('🔒 ✓');route();};
  const profDel=document.getElementById('prof-delete');
  if(profDel)profDel.onclick=async()=>{
    const id=Store.state.activeProfile;
    await Store.switchProfile('default');
    Store.deleteProfile(id);route();};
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
function applyAppearance(){
  const st=Store.state.settings;
  document.body.dataset.theme=st.theme||'dark';
  document.body.dataset.accent=st.accent||'purple';
  document.body.dataset.density=st.density||'comfortable';
  document.body.style.zoom=(Number(st.textSize)||100)/100;
}
function pageSettings(){
  const st=Store.state.settings;
  const u=Store.user();
  const sel=(id,options,val)=>`<select class="input" id="${id}">${options.map(([v,label])=>
    `<option value="${v}" ${String(val)===String(v)?'selected':''}>${label}</option>`).join('')}</select>`;
  const seg=(key,options)=>`<div class="seg" data-seg="${key}">${options.map(([v,label])=>
    `<button data-v="${v}" class="${String(st[key])===String(v)?'active':''}">${label}</button>`).join('')}</div>`;
  const row=(label,control,desc)=>`<div class="set-row"><span>${label}${desc?`<small class="card-sub" style="display:block">${desc}</small>`:''}</span>${control}</div>`;
  const toggle=key=>`<input type="checkbox" data-toggle="${key}" ${st[key]?'checked':''}>`;
  setView(`<h1 style="font-weight:900">⚙️ ${I18N.t('settings_title')}</h1>
  <div class="panel settings-group"><h3>👤 ${I18N.t('account')}</h3>
    ${u?`<div class="provider"><strong>${u.avatar} ${UI.esc(u.name)}</strong><span class="card-sub">${UI.esc(u.email)}</span></div>
        <div class="btn-row"><button class="btn danger" id="set-logout">${I18N.t('logout')}</button>
        <a class="btn" href="#/profile">👤 ${I18N.t('profile')}</a></div>`
      :`<p class="synopsis">${Store.state.guest?'👋 '+I18N.t('guest_mode'):I18N.t('guest')}</p>
        <div class="btn-row">
          <button class="btn primary" id="set-login">${I18N.t('login')}</button>
          <button class="btn" id="set-signup">${I18N.t('signup')}</button>
          <button class="btn ghost" id="set-guest">${I18N.t('guest_enter')}</button>
          <button class="btn ghost" id="set-google">G ${I18N.t('google_signin')}</button>
        </div>
        <p class="card-sub" id="set-cloud-note">${Cloud.isConfigured()?'☁️ Supabase ✓':'🔒 '+I18N.t('cloud_needed')}</p>`}
  </div>
  <div class="panel settings-group"><h3>▶ ${I18N.t('video')}</h3>
    ${row(I18N.t('set_quality'),sel('set-quality',
      [['auto',I18N.t('auto_quality')],['1080p','1080p'],['720p','720p'],['480p','480p'],['360p','360p']],st.quality),I18N.t('desc_quality'))}
    ${row(I18N.t('set_sub_lang'),sel('set-sublang',
      [['ar','العربية'],['en','English'],['fr','Français'],['off','—']],st.subLang))}
    ${row(I18N.t('set_audio_lang'),sel('set-audiolang',
      [['ja',I18N.t('audio_ja')],['en',I18N.t('audio_en')],['ar',I18N.t('audio_ar')],['fr',I18N.t('audio_fr')]],st.audioLang))}
    ${row(I18N.t('set_speed'),sel('set-speed',
      [0.5,0.75,1,1.25,1.5,1.75,2].map(v=>[v,v+'x']),st.defaultSpeed))}
    ${row(I18N.t('set_autoplay'),toggle('autoNext'))}
    ${row(I18N.t('set_autoskip'),toggle('autoSkipIntro'))}
    ${row(I18N.t('set_remember'),toggle('rememberPos'),I18N.t('desc_remember'))}
  </div>
  <div class="panel settings-group"><h3>📖 ${I18N.t('reading_settings')}</h3>
    ${row(I18N.t('default_reader_mode'),sel('set-readermode',
      [['vertical',I18N.t('vertical')],['horizontal',I18N.t('horizontal')],
       ['single',I18N.t('single')],['double',I18N.t('double')]],st.readerMode))}
    ${row(I18N.t('direction'),seg('readerDir',
      [['rtl',I18N.t('rtl_dir')],['ltr',I18N.t('ltr_dir')]]))}
    ${row('☀️ '+I18N.t('reader_brightness'),
      `<input type="range" id="set-readerbright" min="30" max="130" value="${st.readerBrightness}" style="width:150px">`)}
    ${row('🌙 '+I18N.t('dark_read'),toggle('readerDark'))}
  </div>
  <div class="panel settings-group"><h3>🎨 ${I18N.t('set_appearance')}</h3>
    ${row(I18N.t('set_theme'),seg('theme',
      [['dark',I18N.t('theme_dark')],['black',I18N.t('theme_black')],['light',I18N.t('theme_light')]]))}
    ${row(I18N.t('set_accent'),`<div class="seg" data-seg="accent">
      ${[['purple','#a855f7'],['red','#ef4444'],['blue','#3b82f6'],['green','#10b981']].map(([v,c])=>
        `<button data-v="${v}" class="accent-dot ${st.accent===v?'active':''}" style="background:${c}" aria-label="${I18N.t('accent_'+v)}"></button>`).join('')}
      </div>`)}
    ${row(I18N.t('set_density'),seg('density',
      [['comfortable',I18N.t('density_comfortable')],['compact',I18N.t('density_compact')]]))}
    ${row(I18N.t('text_size'),seg('textSize',
      [[90,'90%'],[100,'100%'],[110,'110%'],[120,'120%']]),I18N.t('desc_text'))}
    ${row(I18N.t('set_spoiler'),toggle('spoiler'))}
    ${row(I18N.t('set_language'),sel('set-lang',
      [['ar','العربية'],['en','English'],['fr','Français']],I18N.lang))}
  </div>
  <div class="panel settings-group"><h3>🔔 ${I18N.t('set_notifications')}</h3>
    ${row(I18N.t('enable_notif'),toggle('notif'))}
    ${row(I18N.t('set_notif_episodes'),toggle('notifEpisodes'))}
    ${row(I18N.t('notif_seasons'),toggle('notifSeasons'))}
    ${row(I18N.t('notif_chapters'),toggle('notifChapters'))}
    ${row(I18N.t('set_notif_news'),toggle('notifNews'))}
    <div class="btn-row"><a class="btn" href="#/notifications">🔔 ${I18N.t('notif_center')}</a></div>
  </div>
  <div class="panel settings-group"><h3>👨‍👩‍👧 ${I18N.t('parental')}</h3>
    ${row(I18N.t('parental'),sel('set-parental',
      [['off',I18N.t('parental_off')],['pg',I18N.t('parental_pg')],['r',I18N.t('parental_r')]],st.parental||'off'),
      I18N.t('parental_desc'))}
  </div>
  <div class="panel settings-group"><h3>📶 ${I18N.t('storage')}</h3>
    ${row(I18N.t('set_data_saver'),toggle('dataSaver'),I18N.t('desc_data'))}
    <div class="provider"><span>${I18N.t('storage_usage')}</span><strong id="storage-usage">…</strong></div>
    <div class="btn-row">
      <button class="btn" id="set-clear-cache">🧹 ${I18N.t('cache_clear')}</button>
      <a class="btn" href="#/downloads">⬇️ ${I18N.t('downloads')}</a>
      <button class="btn danger" id="set-clear-all">🗑️ ${I18N.t('clear_all')}</button>
    </div>
    <p class="card-sub" style="padding-top:10px">${I18N.t('version')} 4.2.0 · ANIME X</p>
  </div>
  <div class="panel settings-group"><h3>🔒 ${I18N.t('privacy')}</h3>
    ${row(I18N.t('history_page'),toggle('privacyHistory'))}
    <div class="btn-row">
      <button class="btn" id="set-clear-history">🗑️ ${I18N.t('clear_history')}</button>
      <button class="btn" id="set-clear-search">🗑️ ${I18N.t('clear_search')}</button>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="set-export">⬇️ ${I18N.t('export_library')}</button>
      <label class="btn" for="set-import-file">⬆️ ${I18N.t('import_library')}</label>
      <input type="file" id="set-import-file" accept="application/json" hidden>
    </div>
    <p class="card-sub" id="set-import-note"></p>
  </div>`);
  const saved=()=>{Store.save();UI.toast(I18N.t('saved'));};
  const logout=document.getElementById('set-logout');
  if(logout)logout.onclick=()=>{Store.logout();route();};
  const login=document.getElementById('set-login'),signup=document.getElementById('set-signup'),
        guest=document.getElementById('set-guest'),google=document.getElementById('set-google');
  if(login)login.onclick=()=>authSheet('login');
  if(signup)signup.onclick=()=>authSheet('signup');
  const guestBtn=document.getElementById('btn-guest'),googleBtn=document.getElementById('btn-google');
  if(guestBtn)guestBtn.onclick=()=>{Store.state.guest=true;Store.save();
    UI.toast('👋 '+I18N.t('guest_mode'));route();};
  if(googleBtn)googleBtn.onclick=googleClick;
  if(guest)guest.onclick=()=>{Store.state.guest=true;Store.save();UI.toast('👋 '+I18N.t('guest_mode'));route();};
  if(google)google.onclick=googleClick;
  document.getElementById('set-parental').onchange=e=>{st.parental=e.target.value;API.clearCache();saved();};
  document.getElementById('set-quality').onchange=e=>{st.quality=e.target.value;saved();};
  document.getElementById('set-sublang').onchange=e=>{st.subLang=e.target.value;saved();};
  document.getElementById('set-audiolang').onchange=e=>{st.audioLang=e.target.value;saved();};
  document.getElementById('set-speed').onchange=e=>{st.defaultSpeed=Number(e.target.value);saved();};
  document.getElementById('set-readermode').onchange=e=>{st.readerMode=e.target.value;saved();};
  document.getElementById('set-readerbright').oninput=e=>{st.readerBrightness=Number(e.target.value);Store.save();};
  document.getElementById('set-lang').onchange=e=>{I18N.set(e.target.value);route();};
  document.getElementById('set-clear-history').onclick=()=>{
    Store.state.history=[];Store.state.recentlyViewed=[];Store.state.watchProgress={};
    Store.save();UI.toast('🗑️ ✓');};
  document.getElementById('set-clear-search').onclick=()=>{
    Store.state.searchHistory=[];Store.save();UI.toast('🗑️ ✓');};
  document.getElementById('set-export').onclick=()=>{
    const blob=new Blob([Store.exportLibrary()],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='animex-library-backup.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);UI.toast('⬇️ ✓');};
  document.getElementById('set-import-file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{Store.importLibrary(await f.text());
      document.getElementById('set-import-note').textContent='✓ '+I18N.t('import_library');
      UI.toast('⬆️ ✓');applyAppearance();}
    catch(err){document.getElementById('set-import-note').textContent='✕ JSON';}};
  document.getElementById('set-clear-cache').onclick=()=>{
    API.clearCache();
    if('caches'in window)caches.keys().then(keys=>keys.forEach(k=>caches.delete(k)));
    UI.toast(I18N.t('cache_cleared'));};
  document.getElementById('set-clear-all').onclick=()=>{
    if(confirm(I18N.t('clear_all_confirm'))){
      localStorage.removeItem('animex_state_v1');API.clearCache();location.reload();}};
  if(navigator.storage&&navigator.storage.estimate)
    navigator.storage.estimate().then(e=>{
      const el=document.getElementById('storage-usage');
      if(el)el.textContent=Math.round((e.usage||0)/1024)+' KB';});
  document.querySelectorAll('[data-toggle]').forEach(cb=>cb.onchange=async()=>{
    const key=cb.dataset.toggle;
    if(key==='notif'&&cb.checked&&'Notification'in window){
      const p=await Notification.requestPermission();
      st.notif=p==='granted';cb.checked=st.notif;
      if(st.notif)new Notification('ANIME X 🔔');
    }else st[key]=cb.checked;
    saved();
  });
  document.querySelectorAll('[data-seg]').forEach(group=>{
    group.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const key=group.dataset.seg;
      st[key]=key==='textSize'?Number(b.dataset.v):b.dataset.v;
      group.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
      applyAppearance();saved();
    });
  });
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
    <p class="card-sub">Streaming providers require owner licensing/API keys — configure PROVIDERS in config.js (architecture: js/providers.js, see README). Registered here for display only; playback is never faked:</p>
    <div id="adm-providers">${adm.providers.map((p,i)=>`<div class="provider"><strong>${UI.esc(p.name)}</strong>
      <span class="card-sub">${UI.esc(p.url)}</span>
      <button class="btn small danger" data-del-provider="${i}">${I18N.t('delete')}</button></div>`).join('')}</div>
    <div class="filters">
      <input class="input" id="prov-name" placeholder="Provider name">
      <input class="input" id="prov-url" placeholder="https://…">
    </div>
    <button class="btn primary" id="prov-add">+ Provider</button></div>
  <div class="panel"><h3>👥 ${I18N.t('users_mgmt')}</h3>
    ${Store.state.users.length?Store.state.users.map((usr,i)=>`<div class="provider">
      <span>${usr.avatar} <strong>${UI.esc(usr.name)}</strong> <span class="card-sub">${UI.esc(usr.email)}</span>
      ${usr.role==='admin'?'<span class="chip red">ADMIN</span>':''}</span>
      <span class="btn-row" style="margin:0">
        <button class="btn small" data-role="${i}">${usr.role==='admin'?I18N.t('make_user'):I18N.t('make_admin')}</button>
        <button class="btn small danger" data-del-user="${i}">${I18N.t('delete')}</button></span></div>`).join('')
      :'<p class="card-sub">—</p>'}</div>
  <div class="panel"><h3>🔌 ${I18N.t('api_config')}</h3>
    <div class="provider"><span>Supabase (auth/sync)</span>
      <span class="avail-chip ${Cloud.isConfigured()?'':'dep'}">${Cloud.isConfigured()?I18N.t('configured'):I18N.t('not_configured')}</span></div>
    <div class="provider"><span>AniList API</span><span class="avail-chip">${I18N.t('configured')}</span></div>
    ${Providers.configured().length?Providers.configured().map(pr=>`<div class="provider">
      <span>▶ ${UI.esc(pr.name||pr.id)} (${UI.esc(pr.type||'api')})</span>
      <span class="avail-chip">${I18N.t('configured')}</span></div>`).join('')
      :`<div class="provider"><span>▶ Streaming providers</span>
        <span class="avail-chip dep">${I18N.t('not_configured')}</span></div>`}
    <p class="card-sub">config.js · js/providers.js · README</p></div>
  <div class="panel"><h3>✅ ${I18N.t('setup_checklist')}</h3>
    <p class="card-sub">${I18N.t('setup_auto')}:</p>
    ${[['AniList / Kitsu / Jikan metadata','anilist'],['Internet Archive classics','archive']].map(([n])=>
      `<div class="provider"><span>✓ ${n}</span><span class="avail-chip">${I18N.t('configured')}</span></div>`).join('')}
    <div class="provider"><span>✓ Guest mode + local accounts</span><span class="avail-chip">${I18N.t('configured')}</span></div>
    <div class="provider"><span>✓ Official trailer embeds (YouTube)</span><span class="avail-chip">${I18N.t('configured')}</span></div>
    <p class="card-sub" style="margin-top:10px">${I18N.t('setup_waiting')}:</p>
    <div class="provider"><span>Supabase — Google/email cloud + sync + watch-together</span>
      <span class="avail-chip ${Cloud.isConfigured()?'':'dep'}">${Cloud.isConfigured()?I18N.t('configured'):I18N.t('not_configured')}</span></div>
    <p class="card-sub">SUPABASE-SETUP.md — numbered simple steps.</p>
    <div class="provider"><span>Licensed streaming provider — real episodes in-app</span>
      <span class="avail-chip ${Providers.configured().length?'':'dep'}">${Providers.configured().length?I18N.t('configured'):I18N.t('not_configured')}</span></div>
    <p class="card-sub">README.md — provider agreement + config.js PROVIDERS entry.</p>
    <div class="btn-row"><button class="btn" id="adm-probe">📡 ${I18N.t('data_source')}</button></div>
    <p class="card-sub" id="adm-probe-out"></p></div>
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
  document.getElementById('adm-probe').onclick=async()=>{
    const out=document.getElementById('adm-probe-out');
    out.textContent='…';
    const r=await API.probe();
    out.textContent='AniList: '+r.anilist+' · Kitsu: '+r.kitsu+' · Archive: '+r.archive;};
  document.getElementById('adm-clear-errors').onclick=()=>{Store.state.errors=[];Store.save();pageAdmin();};
  document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{
    const usr=Store.state.users[Number(b.dataset.role)];
    usr.role=usr.role==='admin'?'user':'admin';Store.save();pageAdmin();});
  document.querySelectorAll('[data-del-user]').forEach(b=>b.onclick=()=>{
    const usr=Store.state.users[Number(b.dataset.delUser)];
    Store.state.users.splice(Number(b.dataset.delUser),1);
    if(Store.state.session===usr.email)Store.state.session=null;
    Store.save();pageAdmin();});
}
function pageSearch(){
  const years=Array.from({length:30},(_,i)=>new Date().getFullYear()-i);
  setView(`<h1 style="font-weight:900">🔍 ${I18N.t('search')}</h1>
  <div class="field suggest-box"><input class="input" id="q" type="search" autocomplete="off" placeholder="${I18N.t('search_ph')}" aria-label="${I18N.t('search')}">
    <div id="q-suggest"></div></div>
  <div class="panel" style="margin:0 0 14px;padding:14px"><strong>🔥 ${I18N.t('trending_searches')}</strong>
    <div class="tabs" style="flex-wrap:wrap;margin-top:8px" id="trending-searches"><span class="card-sub">…</span></div></div>
  ${Store.state.searchHistory.length?`<div class="panel" style="margin:0 0 14px;padding:14px">
    <div class="provider" style="border:none;padding:0 0 8px"><strong>🕘 ${I18N.t('search_history')}</strong>
    <button class="btn small ghost" id="search-clear">${I18N.t('clear')}</button></div>
    <div class="tabs" style="flex-wrap:wrap">${Store.state.searchHistory.map(q=>
      `<button data-history="${UI.esc(q)}">${UI.esc(q)}</button>`).join('')}</div></div>`:''}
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
    <div class="field"><label>${I18N.t('studio')}</label><input class="input" id="f-studio" placeholder="MAPPA, ufotable…"></div>
    <div class="field"><label>${I18N.t('season')}</label><select class="input" id="f-season">
      <option value="">${I18N.t('all')}</option>
      ${['WINTER','SPRING','SUMMER','FALL'].map(x=>`<option value="${x}">${I18N.t(x.toLowerCase())}</option>`).join('')}</select></div>
    <div class="field"><label>${I18N.t('languages')} / ${I18N.t('subtitles_avail')}</label>
      <select class="input" disabled><option>${I18N.t('provider_dependent')}</option></select></div>
  </div>
  <p class="card-sub">⚖️ ${I18N.t('arabic_avail_note')}</p>
  <label class="check-row"><input type="checkbox" id="f-playable"> ▶ ${I18N.t('playable_only')}</label>
  <button class="btn primary" id="btn-do-search" style="width:100%">🔍 ${I18N.t('search')}</button>
  <section class="section"><div class="section-head"><h2>${I18N.t('results')}</h2></div>
  <div id="search-results">${UI.state('🔍',I18N.t('search'),I18N.t('search_ph'))}</div></section>`);
  async function run(){
    Store.addSearch(document.getElementById('q').value);
    const box=document.getElementById('search-results');box.innerHTML=UI.loading(8);
    try{
      const items=await API.list({
        type:document.getElementById('f-type').value,
        search:document.getElementById('q').value.trim()||undefined,
        genre:document.getElementById('f-genre').value||undefined,
        year:Number(document.getElementById('f-year').value)||undefined,
        status:document.getElementById('f-status').value||undefined,
        minScore:Number(document.getElementById('f-score').value)||undefined,
        studio:document.getElementById('f-studio').value.trim()||undefined,
        season:document.getElementById('f-season').value||undefined,
        sort:['POPULARITY_DESC'],perPage:30});
      let out=items;
      if(document.getElementById('f-playable').checked){
        const q=document.getElementById('q').value.trim();
        const classics=q?Classics.searchLocal(q,'all','popular'):[];
        out=[...classics,...items.filter(m=>['full','embed','trailer'].includes(Providers.availability(m)))];
        box.innerHTML=out.length?UI.grid(out):UI.state('▶',I18N.t('no_playable'),'',
          `<a class="btn primary" href="#/watch">▶ ${I18N.t('watch_hub')}</a>`);
        return;
      }
      box.innerHTML=out.length?UI.grid(out):UI.state('🔍',I18N.t('empty'),'');
    }catch(e){box.innerHTML=UI.errorState();}
  }
  document.getElementById('btn-do-search').onclick=run;
  document.querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>{
    document.getElementById('q').value=b.dataset.history;run();});
  const searchClear=document.getElementById('search-clear');
  if(searchClear)searchClear.onclick=()=>{Store.state.searchHistory=[];Store.save();pageSearch();};
  document.getElementById('q').addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  /* instant suggestions (debounced, real API search) */
  let sugTimer=null;
  document.getElementById('q').addEventListener('input',e=>{
    clearTimeout(sugTimer);const q=e.target.value.trim();
    const box=document.getElementById('q-suggest');
    if(q.length<2){box.innerHTML='';return;}
    sugTimer=setTimeout(async()=>{
      try{
        const items=await API.list({type:document.getElementById('f-type').value,
          search:q,sort:['POPULARITY_DESC'],perPage:8});
        if(document.getElementById('q').value.trim()!==q)return;
        box.innerHTML=items.length?`<div class="suggest-list" role="listbox" aria-label="${I18N.t('suggestions')}">
          ${items.slice(0,8).map(m=>`<a href="#/title/${encodeURIComponent(m.id)}" role="option">
            ${UI.cover(m)?`<img loading="lazy" src="${UI.esc(UI.cover(m))}" alt="">`:''}
            <span>${UI.esc(UI.title(m))}<span class="card-sub" style="display:block">${[m.year,m.format].filter(Boolean).join(' · ')}</span></span></a>`).join('')}</div>`:'';
      }catch(err){box.innerHTML='';}
    },350);
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('.suggest-box')){const b=document.getElementById('q-suggest');if(b)b.innerHTML='';}
  },{once:true});
  /* trending searches from real trending titles */
  API.list({type:'ANIME',sort:['TRENDING_DESC'],perPage:10}).then(items=>{
    const el=document.getElementById('trending-searches');if(!el)return;
    el.innerHTML=items.slice(0,8).map(m=>
      `<button data-trend="${UI.esc(UI.title(m))}">${UI.esc(UI.title(m))}</button>`).join('');
    el.querySelectorAll('[data-trend]').forEach(b=>b.onclick=()=>{
      document.getElementById('q').value=b.dataset.trend;run();});
  }).catch(()=>{const el=document.getElementById('trending-searches');if(el)el.innerHTML='';});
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
function pageContinue(){
  const cw=continueItems('watch').map(p=>p.snapshot);
  const cr=continueItems('read').map(p=>p.snapshot);
  setView(`<h1 style="font-weight:900">▶ ${I18N.t('continue_watching_page')}</h1>
  ${cw.length?UI.rail('▶ '+I18N.t('continue_watching'),cw,progressExtra('watch'))
    :UI.emptyPanel('▶',I18N.t('cw_empty'),I18N.t('cw_empty_sub'),
      `<a class="btn primary" href="#/classics">🎞️ ${I18N.t('classics')}</a>`)}
  ${cr.length?UI.rail('📖 '+I18N.t('continue_reading'),cr,progressExtra('read')):''}`);
}
function pageFavorites(){
  const favs=Object.values(Store.state.favorites);
  const chars=Object.values(Store.state.favCharacters);
  setView(`<h1 style="font-weight:900">❤️ ${I18N.t('favorites_page')}</h1>
  ${favs.length?UI.grid(favs):UI.state('❤️',I18N.t('empty'),'')}
  ${chars.length?`<section class="section"><div class="section-head"><h2>🧑‍🎤 ${I18N.t('characters')}</h2></div>
    <div class="rail">${chars.map(c=>`<div class="char-card">
      ${c.image?`<img loading="lazy" src="${UI.esc(c.image)}" alt="${UI.esc(c.name)}" onerror="this.remove()">`:'<div class="char-ph">🧑</div>'}
      <div class="card-title">${UI.esc(c.name)}</div></div>`).join('')}</div></section>`:''}`);
}
function pageHistory(){
  setView(`<h1 style="font-weight:900">🕘 ${I18N.t('history_page')}</h1>
  ${Store.state.recentlyViewed.length?UI.rail('👁️ '+I18N.t('recently_viewed'),Store.state.recentlyViewed):''}
  ${Store.state.history.length?`<div class="panel">${Store.state.history.map(h=>`
    <div class="provider"><a href="#/title/${encodeURIComponent(h.id)}">${h.kind==='watch'?'▶':'📖'} ${UI.esc(h.title)}</a>
    <span class="card-sub">${new Date(h.at).toLocaleString()}</span></div>`).join('')}
    <div class="btn-row"><button class="btn danger" id="hist-clear">${I18N.t('clear')}</button></div></div>`
    :UI.state('🕘',I18N.t('empty'),'')}
  ${Store.state.searchHistory.length?`<div class="panel"><h3>🔍 ${I18N.t('search_history')}</h3>
    <div class="tabs" style="flex-wrap:wrap">${Store.state.searchHistory.map(q=>
      `<button onclick="location.hash='#/search'">${UI.esc(q)}</button>`).join('')}</div></div>`:''}`);
  const hc=document.getElementById('hist-clear');
  if(hc)hc.onclick=()=>{Store.state.history=[];Store.state.recentlyViewed=[];Store.save();pageHistory();};
}
function pageCollections(){
  const cols=Store.state.collections;
  const snapOf=id=>{
    const e=Store.state.lists[id];if(e)return e.snapshot;
    if(Store.state.favorites[id])return Store.state.favorites[id];
    return Store.state.recentlyViewed.find(x=>x.id===id)||Classics.byId(id)||null;};
  setView(`<h1 style="font-weight:900">🗂️ ${I18N.t('collections_page')}</h1>
  <div class="panel"><h3>⭐ ${I18N.t('custom_watchlists')}</h3>
    <div class="field"><label>${I18N.t('new_collection')}</label>
    <input class="input" id="new-col-name" placeholder="⭐"></div>
    <button class="btn primary" id="new-col-btn">+ ${I18N.t('new_collection')}</button></div>
  ${cols.length?cols.map(c=>{
      const items=c.items.map(snapOf).filter(Boolean);
      return `<section class="section"><div class="section-head">
        <h2>🗂️ ${UI.esc(c.name)} (${c.items.length})</h2>
        <button class="btn small danger" data-del-col2="${c.id}">${I18N.t('delete')}</button></div>
        ${items.length?UI.grid(items):UI.state('🗂️',I18N.t('empty'),'')}</section>`;}).join('')
    :UI.state('🗂️',I18N.t('empty'),'')}`);
  document.getElementById('new-col-btn').onclick=()=>{
    const name=document.getElementById('new-col-name').value.trim();if(!name)return;
    Store.state.collections.push({id:'c'+Date.now(),name,items:[]});Store.save();pageCollections();};
  document.querySelectorAll('[data-del-col2]').forEach(b=>b.onclick=()=>{
    Store.state.collections=Store.state.collections.filter(c=>c.id!==b.dataset.delCol2);
    Store.save();pageCollections();});
}
function classicCard(c,playlist){
  const prog=Store.state.watchProgress[c.id];
  const pct=prog&&prog.duration?Math.min(100,Math.round(prog.position/prog.duration*100)):0;
  return `<div class="card" data-classic-card="${UI.esc(c.id)}">
    <div class="cover"><img loading="lazy" src="${UI.esc(c.cover)}" alt="${UI.esc(UI.title(c))}" onerror="this.style.display='none'">
    <span class="status">${c.year||''}</span>${UI.availBadge(c)}</div>
    <div class="card-body"><div class="card-title">${UI.esc(UI.title(c))}</div>
    <div class="card-sub">🎞️ ${I18N.t('cat_'+(c.classic.category||'classic'))}${c.duration?' · '+c.duration+' '+I18N.t('duration_min'):''}</div>
    ${pct?`<div class="progress"><i style="width:${pct}%"></i></div><div class="card-sub">${pct}%</div>`:''}
    <div class="btn-row"><button class="btn primary small" data-play-classic="${UI.esc(c.id)}">▶ ${I18N.t('play_inside')}</button>
    <a class="btn ghost small" href="#/title/${encodeURIComponent(c.id)}">${I18N.t('details')}</a></div>
    </div></div>`;
}
function bindClassicCards(root,playlist){
  root.querySelectorAll('[data-play-classic]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const c=Classics.byId(b.dataset.playClassic);
    if(c)Classics.play(c,playlist&&playlist.length?playlist:undefined);});
}
function pageClassics(){
  let cat='all',sort='popular',query='',dynamic=[];
  setView(`<h1 style="font-weight:900">🎞️ ${I18N.t('classics_library')}</h1>
  <div class="panel"><p class="synopsis">${I18N.t('classics_note')}</p>
  <p class="card-sub">Internet Archive · archive.org · <strong>${Classics.list.length}</strong> ${I18N.t('verified_catalog')}</p>
  <div class="btn-row"><a class="btn primary" href="#/watch">▶ ${I18N.t('watch_hub')}</a></div></div>
  <div class="field"><input class="input" id="cl-q" type="search" placeholder="${I18N.t('classics_search_ph')}" aria-label="${I18N.t('search')}"></div>
  <div class="tabs" id="cl-cats" style="flex-wrap:wrap">
    ${['all',...Classics.categories].map(c=>
      `<button data-cat="${c}" class="${c==='all'?'active':''}">${I18N.t('cat_'+c)}${c!=='all'?' ('+Classics.list.filter(x=>x.classic.category===c).length+')':''}</button>`).join('')}
  </div>
  <div class="filters"><div class="field"><label>${I18N.t('sort_by')}</label>
    <select class="input" id="cl-sort">
      <option value="popular">${I18N.t('sort_popular')}</option>
      <option value="year_asc">${I18N.t('sort_year_asc')}</option>
      <option value="year_desc">${I18N.t('sort_year_desc')}</option>
      <option value="title">${I18N.t('sort_title')}</option>
    </select></div></div>
  <div id="cl-results"></div>
  <div class="panel" style="margin-top:18px"><h3>🔎 Internet Archive</h3>
    <p class="synopsis">${I18N.t('classics_dynamic_note')}</p>
    <div class="btn-row"><button class="btn primary" id="cl-more">${I18N.t('classics_more_archive')}</button></div>
    <div id="cl-dynamic"></div></div>`);
  const results=document.getElementById('cl-results');
  function render(){
    const items=Classics.searchLocal(query,cat,sort);
    results.innerHTML=items.length
      ?`<p class="card-sub">${items.length} ${I18N.t('verified_catalog')}</p>
        <div class="grid">${items.map(c=>classicCard(c,items)).join('')}</div>`
      :UI.state('🎞️',I18N.t('no_playable'),'');
    bindClassicCards(results,items);
  }
  document.getElementById('cl-q').addEventListener('input',e=>{query=e.target.value;render();});
  document.querySelectorAll('#cl-cats button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#cl-cats button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');cat=b.dataset.cat;render();});
  document.getElementById('cl-sort').onchange=e=>{sort=e.target.value;render();};
  document.getElementById('cl-more').onclick=async()=>{
    const box=document.getElementById('cl-dynamic');
    box.innerHTML=UI.loading(6);
    try{
      dynamic=await Classics.searchArchive(query||(cat!=='all'?cat:'cartoon'));
      const fresh=dynamic.filter(d=>!Classics.list.some(c=>c.id===d.id));
      box.innerHTML=fresh.length
        ?`<h3 style="margin:14px 0 10px">${I18N.t('archive_results')} (${fresh.length})</h3>
          <div class="grid">${fresh.map(c=>classicCard(c,fresh)).join('')}</div>`
        :UI.state('🔎',I18N.t('no_playable'),'');
      bindClassicCards(box,fresh);
    }catch(e){box.innerHTML=UI.errorState();}
  };
  render();
}
/* Watch Now hub: everything genuinely playable inside the app. */
async function pageWatch(){
  const cw=continueItems('watch').map(p=>p.snapshot);
  const known=[...Object.values(Store.state.lists).map(e=>e.snapshot),
    ...Object.values(Store.state.favorites),...Store.state.recentlyViewed];
  const uniq=[...new Map(known.map(m=>[m.id,m])).values()];
  const embedTitles=uniq.filter(m=>Providers.availability(m)==='embed');
  const trailerTitles=uniq.filter(m=>Providers.availability(m)==='trailer');
  setView(`<h1 style="font-weight:900">${I18N.t('watch_hub_title')}</h1>
  <div class="panel"><p class="synopsis">${I18N.t('watch_hub_note')}</p>
  <p class="synopsis">${I18N.t('licensed_note')}</p>
  <p class="card-sub">🎞️ <strong>${Classics.list.length}</strong> ${I18N.t('verified_catalog')} · Internet Archive</p>
  <div class="btn-row"><a class="btn primary" href="#/classics">🎞️ ${I18N.t('classics_library')}</a>
  <a class="btn" href="#/search">🔍 ${I18N.t('playable_only')}</a></div></div>
  ${cw.length?UI.rail('▶ '+I18N.t('continue_watching'),cw,progressExtra('watch')):''}
  ${Classics.categories.map(cat=>{
      const items=Classics.list.filter(c=>c.classic.category===cat);
      return items.length?`<section class="section"><div class="section-head">
        <h2>🎞️ ${I18N.t('cat_'+cat)} (${items.length})</h2>
        <a class="btn ghost small" href="#/classics">${I18N.t('all')}</a></div>
        <div class="rail">${items.map(c=>classicCard(c,items)).join('')}</div></section>`:'';
    }).join('')}
  ${curatedCollectionsHtml()}
  ${embedTitles.length?UI.rail('▶ '+I18N.t('watchable_titles'),embedTitles):''}
  ${trailerTitles.length?UI.rail('🎬 '+I18N.t('trailers_official'),trailerTitles):''}
  <div id="watch-trending">${UI.skeletonRail(I18N.t('trailers_official'))}</div>`);
  bindClassicCards(view,Classics.list);
  try{
    const trending=await API.list({type:'ANIME',sort:['TRENDING_DESC'],perPage:30});
    const playable=trending.filter(m=>['embed','trailer'].includes(Providers.availability(m)));
    const box=document.getElementById('watch-trending');
    if(box)box.innerHTML=playable.length
      ?UI.rail('🔥🎬 '+I18N.t('trailers_official')+' · '+I18N.t('trending'),playable):'';
  }catch(e){const box=document.getElementById('watch-trending');if(box)box.innerHTML='';}
}
function pageWatchTogether(){
  const wt=Store.state.watchTogether;
  setView(`<h1 style="font-weight:900">👥 ${I18N.t('watch_together')}</h1>
  <div class="panel"><p class="synopsis">${Cloud.isConfigured()
    ?'☁️ Supabase Realtime':'🔒 '+I18N.t('wt_demo_note')}</p>
  ${wt?`<p class="synopsis">${I18N.t('wt_room')}: <strong>${UI.esc(wt.code)}</strong> ·
    ${wt.role==='host'?I18N.t('wt_host'):I18N.t('wt_guest')}</p>
    <div class="btn-row">
      <button class="btn primary" id="wt-play-classic">🎞️ ${I18N.t('classics')}</button>
      <button class="btn" id="wt-sync-btn">🔄 ${I18N.t('wt_sync')}</button>
      <button class="btn danger" id="wt-leave">✕</button>
    </div><p class="card-sub" id="wt-log"></p>`
  :`<div class="btn-row"><button class="btn primary" id="wt-create">${I18N.t('wt_create')}</button></div>
    <div class="field"><label>${I18N.t('wt_room')}</label>
    <input class="input" id="wt-code" placeholder="AX-1234" style="text-transform:uppercase"></div>
    <button class="btn" id="wt-join">${I18N.t('wt_join')}</button>`}
  </div>`);
  const create=document.getElementById('wt-create'),join=document.getElementById('wt-join');
  if(create)create.onclick=()=>{
    Store.state.watchTogether={code:'AX-'+Math.floor(1000+Math.random()*9000),
      role:'host',at:Date.now()};Store.save();pageWatchTogether();};
  if(join)join.onclick=()=>{
    const code=document.getElementById('wt-code').value.trim().toUpperCase();
    if(!code){UI.toast('✕ '+I18N.t('wt_room'));return;}
    Store.state.watchTogether={code,role:'guest',at:Date.now()};Store.save();pageWatchTogether();};
  const leave=document.getElementById('wt-leave');
  if(leave)leave.onclick=()=>{Store.state.watchTogether=null;Store.save();pageWatchTogether();};
  const pc=document.getElementById('wt-play-classic');
  if(pc)pc.onclick=()=>Classics.play(Classics.list[0]);
  const sync=document.getElementById('wt-sync-btn');
  if(sync)sync.onclick=()=>{
    const log=document.getElementById('wt-log');
    if(Cloud.isConfigured()){
      const conn=Cloud.watchTogetherConnect(wt.code,ev=>{
        log.textContent='🔄 '+JSON.stringify(ev).slice(0,120);});
      if(conn){conn.send({action:'sync',at:Date.now()});
        log.textContent='☁️ '+I18N.t('wt_sync')+' ✓';}
    }else{
      log.textContent='🔄 (demo) play/pause sync simulated locally · '+
        new Date().toLocaleTimeString();
    }};
}
function pageHelp(){
  setView(`<h1 style="font-weight:900">❓ ${I18N.t('help_title')}</h1>
  <div class="panel"><h3>▶ ${I18N.t('playable_in_app')}</h3>
    <p class="synopsis">${I18N.t('classics_note')}</p>
    <div class="btn-row"><a class="btn primary" href="#/classics">🎞️ ${I18N.t('classics')}</a></div></div>
  <div class="panel"><h3>⚖️ ${I18N.t('legal_watch')}</h3>
    <p class="synopsis">${I18N.t('provider_needed')}</p></div>
  <div class="panel"><h3>📱 ${I18N.t('install')}</h3>
    <p class="synopsis">${I18N.t('source_note')}</p></div>
  <div class="panel"><h3>✉️ ${I18N.t('feedback')}</h3>
    <div class="field"><label>${I18N.t('feedback_type')}</label>
      <select class="input" id="fb-type">
        <option value="bug">${I18N.t('feedback_bug')}</option>
        <option value="idea">${I18N.t('feedback_idea')}</option>
        <option value="other">${I18N.t('feedback_other')}</option></select></div>
    <div class="field"><label>${I18N.t('feedback')}</label>
      <textarea class="input" id="fb-msg" rows="4" placeholder="${I18N.t('feedback_msg')}"></textarea></div>
    <div class="btn-row">
      <button class="btn primary" id="fb-send">${I18N.t('feedback_send')}</button>
      <button class="btn" id="fb-export">${I18N.t('feedback_export')}</button>
    </div>
    ${Store.state.feedback.length?`<p class="card-sub">${Store.state.feedback.length} ✓</p>`:''}
  </div>`);
  document.getElementById('fb-send').onclick=()=>{
    const msg=document.getElementById('fb-msg').value.trim();
    if(!msg){UI.toast('✕');return;}
    Store.addFeedback({type:document.getElementById('fb-type').value,message:msg});
    UI.toast(I18N.t('feedback_saved'));pageHelp();};
  document.getElementById('fb-export').onclick=()=>{
    const body=Store.state.feedback.map(f=>
      '['+f.type+'] '+new Date(f.at).toISOString()+' '+f.message).join('\n');
    location.href='mailto:?subject='+encodeURIComponent('ANIME X feedback')+
      '&body='+encodeURIComponent(body||document.getElementById('fb-msg').value);};
}
function pageAbout(){
  setView(`<h1 style="font-weight:900">ℹ️ ${I18N.t('about_title')}</h1>
  <div class="panel" style="text-align:center">
    <img src="logo.svg" alt="ANIME X" style="width:96px;height:96px">
    <h3>ANIME X | عالم الأنمي</h3>
    <p class="card-sub">${I18N.t('version')} 4.2.0</p>
    <p class="synopsis">${I18N.t('attribution')}</p>
    <p class="synopsis">${I18N.t('source_note')}</p>
    <p class="synopsis">${I18N.t('classics_note')}</p>
  </div>
  <div class="panel"><h3>✅ ${I18N.t('setup_checklist')}</h3>
    <div class="provider"><span>✓ ${I18N.t('setup_auto')}</span>
      <span class="avail-chip">AniList · Kitsu · Jikan · Archive.org</span></div>
    <div class="provider"><span>Supabase / Google</span>
      <span class="avail-chip ${Cloud.isConfigured()?'':'dep'}">${Cloud.isConfigured()?I18N.t('configured'):I18N.t('not_configured')}</span></div>
    <div class="provider"><span>Licensed streaming provider</span>
      <span class="avail-chip ${Providers.configured().length?'':'dep'}">${Providers.configured().length?I18N.t('configured'):I18N.t('not_configured')}</span></div>
  </div>`);
}

function pageAssistant(){
  const moods=[['mood_happy','Comedy'],['mood_sad','Drama'],['mood_excited','Action'],
    ['mood_calm','Slice of Life'],['mood_thrill','Thriller'],['mood_romantic','Romance']];
  setView(`<h1 style="font-weight:900">🤖 ${I18N.t('assistant')}</h1>
  <div class="panel"><h3>1. ${I18N.t('assistant_q1')}</h3>
    <div class="tabs" style="flex-wrap:wrap" id="as-mood">
    ${moods.map(([k,g],i)=>`<button data-g="${g}" class="${i===0?'active':''}">${I18N.t(k)}</button>`).join('')}</div>
    <h3 style="margin-top:16px">2. ${I18N.t('assistant_q2')}</h3>
    <div class="tabs" id="as-len">
      <button data-len="short" class="active">${I18N.t('short_anime')}</button>
      <button data-len="long">${I18N.t('long_anime')}</button>
      <button data-len="any">${I18N.t('all')}</button></div>
    <h3 style="margin-top:16px">3. ${I18N.t('assistant_q3')}</h3>
    <div class="tabs" style="flex-wrap:wrap" id="as-genre">
      <button data-g2="" class="active">${I18N.t('all')}</button>
      ${GENRES.slice(0,8).map(g=>`<button data-g2="${g}">${g}</button>`).join('')}</div>
    <div class="btn-row"><button class="btn primary" id="as-go">✨ ${I18N.t('assistant_result')}</button></div>
  </div><div id="as-result"></div>`);
  let genre='Comedy',len='short',genre2='';
  const pick=(id,fn)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#'+id+' button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');fn(b);});
  pick('as-mood',b=>genre=b.dataset.g);
  pick('as-len',b=>len=b.dataset.len);
  pick('as-genre',b=>genre2=b.dataset.g2);
  document.getElementById('as-go').onclick=async()=>{
    const box=document.getElementById('as-result');box.innerHTML=UI.loading(6);
    try{
      const opts={type:'ANIME',sort:['SCORE_DESC'],genre:genre2||genre,perPage:30};
      if(len==='short')opts.maxEpisodes=13;
      if(len==='long')opts.minEpisodes=50;
      let items=await API.list(opts);
      if(genre2&&genre!==genre2)items=items.filter(m=>(m.genres||[]).includes(genre));
      if(!items.length)items=await API.list({type:'ANIME',sort:['SCORE_DESC'],genre});
      box.innerHTML=items.length?UI.rail('✨ '+I18N.t('assistant_result'),items.slice(0,14))
        :UI.state('🤖',I18N.t('empty'),'');
    }catch(e){box.innerHTML=UI.errorState();}
  };
}
async function pageDiagnostics(){
  setView(`<h1 style="font-weight:900">📡 ${I18N.t('diagnostics')}</h1>
  <div class="panel">
    <div class="provider"><span>${I18N.t('diag_online')}</span>
      <strong>${navigator.onLine?'🟢 Online':'🔴 Offline'}</strong></div>
    <div class="provider"><span>${I18N.t('data_source')}</span>
      <strong>${UI.esc(API.lastSource||'—')}</strong></div>
    <div id="diag-rows"><p class="card-sub">${I18N.t('loading')}</p></div>
    <div class="btn-row"><button class="btn primary" id="diag-run">↻ ${I18N.t('retry')}</button></div>
    <p class="card-sub">${I18N.t('api_error')}</p>
  </div>`);
  const run=async()=>{
    const box=document.getElementById('diag-rows');
    box.innerHTML=`<p class="card-sub">${I18N.t('loading')}</p>`;
    const r=await API.probe();
    const row=(name,val)=>`<div class="provider"><span>${name}</span>
      <span class="avail-chip ${String(val).startsWith('ok')?'':'dep'}">
      ${String(val).startsWith('ok')?'🟢 '+I18N.t('diag_ok'):'🔴 '+I18N.t('diag_fail')} · ${UI.esc(val)}</span></div>`;
    box.innerHTML=row('AniList',r.anilist)+row('Kitsu',r.kitsu)+row('Jikan',r.jikan)+row('Internet Archive',r.archive)
      +`<p class="card-sub">${I18N.t('diag_latency')}: ${r.totalMs||'—'}ms</p>`;
  };
  document.getElementById('diag-run').onclick=run;run();
}
function route(){
  const hash=location.hash.replace(/^#\//,'')||'home';
  const[pathPart,queryPart]=hash.split('?');
  const[page,arg]=pathPart.split('/');
  const params=new URLSearchParams(queryPart||'');
  renderNav(page);
  if(page==='home')pageHome();
  else if(['anime','movies','manga','manhwa','manhua'].includes(page))pageBrowse(page,params.get('genre')||'');
  else if(page==='title'&&arg)pageDetail(decodeURIComponent(arg));
  else if(page==='calendar')pageCalendar();
  else if(page==='mylist')pageMyList();
  else if(page==='downloads')pageDownloads();
  else if(page==='premium')pagePremium();
  else if(page==='profile')pageProfile();
  else if(page==='admin')pageAdmin();
  else if(page==='settings')pageSettings();
  else if(page==='notifications')pageNotifications();
  else if(page==='discover')pageDiscover();
  else if(page==='search')pageSearch();
  else if(page==='continue')pageContinue();
  else if(page==='favorites')pageFavorites();
  else if(page==='history')pageHistory();
  else if(page==='collections')pageCollections();
  else if(page==='classics')pageClassics();
  else if(page==='watch')pageWatch();
  else if(page==='watchtogether')pageWatchTogether();
  else if(page==='help')pageHelp();
  else if(page==='about')pageAbout();
  else if(page==='assistant')pageAssistant();
  else if(page==='diagnostics')pageDiagnostics();
  else pageHome();
}
document.getElementById('btn-search').onclick=()=>{location.hash='#/search';};
document.getElementById('btn-menu').onclick=openDrawer;
document.getElementById('btn-notif').onclick=()=>{location.hash='#/notifications';};
document.getElementById('btn-profile').onclick=()=>{location.hash='#/profile';};
document.getElementById('btn-settings').onclick=()=>{location.hash='#/settings';};
document.getElementById('lang-select').onchange=e=>{I18N.set(e.target.value);route();};
window.addEventListener('hashchange',route);
function netState(){document.getElementById('offline-bar').hidden=navigator.onLine;}
window.addEventListener('online',netState);window.addEventListener('offline',netState);
applyAppearance();I18N.set(I18N.lang);netState();
if(window.Cloud)Cloud.captureOAuthRedirect();
route();
setTimeout(()=>document.getElementById('splash').classList.add('gone'),1100);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
