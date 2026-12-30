window.App=(()=>{
const $=s=>document.querySelector(s),app=()=>$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>Store.t(k),S=()=>Store.s;
const ICON={home:'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',explore:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4 6l-2 6-6 2 2-6z',search:'M10 2a8 8 0 1 0 4.9 14.3l5 5 1.4-1.4-5-5A8 8 0 0 0 10 2zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z',lib:'M4 3h4v18H4zm6 0h4v18h-4zm6.6.7l3.9 1-4.6 17.4-3.9-1z',user:'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5 0-9 2.5-9 6v2h18v-2c0-3.5-4-6-9-6z',bell:'M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6v-5c0-3.9-2-7.2-5-8.6V2h-4v.4C7 3.8 5 7.1 5 11v5l-2 3h18z',play:'M7 4l13 8-13 8z',plus:'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',heart:'M12 21s-8-5.3-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.7-8 11-8 11z',share:'M18 16a3 3 0 0 0-2 1L8.9 13a3.2 3.2 0 0 0 0-2L16 7a3 3 0 1 0-1-2.2L8 8.6a3 3 0 1 0 0 6.8l7 3.8A3 3 0 1 0 18 16z'};
const icon=n=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ICON[n]||ICON.home}"/></svg>`;
function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function badge(it){if(it.availability==='playable')return `<span class="badge play">▶ ${t('playable')}</span>`;
 if(it.availability==='trailer')return `<span class="badge">${t('trailer')}</span>`;return `<span class="badge">${t('metadata')}</span>`}
function card(it){if(!it)return'';Store.cacheItem(it);
 return `<a class="card" href="#/details/${it.id}"><img class="poster" loading="lazy" src="${esc(it.poster)}" alt="${esc(it.title)}" onerror="this.src='logo.svg'">
 <div class="card-body"><div class="card-title">${esc(it.title)}</div>
 <div class="card-meta">${it.year?`<span>${it.year}</span>`:''}${it.rating?`<span>★ ${it.rating}</span>`:''}${it.genres&&it.genres[0]?`<span>${esc(it.genres[0])}</span>`:''}</div>
 <div style="margin-top:8px">${badge(it)}</div></div></a>`}
function rail(title,items,link){if(!items||!items.length)return'';
 return `<div class="row-head"><h2>${esc(title)}</h2>${link?`<a href="${link}">${t('explore')} ←</a>`:''}</div><div class="rail">${items.map(card).join('')}</div>`}
function skel(){return `<div class="rail">${'<div class="skel" style="flex:0 0 158px"></div>'.repeat(6)}</div>`}
function errBox(){return `<div class="empty"><p>${t('error')}</p><button class="btn btn-primary" onclick="App.render()">${t('retry')}</button></div>`}
function header(){
 const unread=S().notifications.filter(n=>!n.read).length;
 $('#topbar').innerHTML=`<div class="top-in"><a class="brand" href="#/home"><img src="logo.svg" alt="">CINEX</a>
 <nav class="top-links">${[['home',t('home')],['section/movies',t('movies')],['section/series',t('series')],['section/anime',t('anime')],['section/kdrama',t('kdrama')],['section/docs',t('docs')],['community',t('community')],['ai',t('ai')]].map(l=>`<a href="#/${l[0]}">${l[1]}</a>`).join('')}</nav>
 <div class="top-actions"><a class="icon-btn" href="#/search" aria-label="${t('search')}">${icon('search')}</a>
 <a class="icon-btn" href="#/notifications" aria-label="${t('notifications')}">${icon('bell')}${unread?'<span class="dot"></span>':''}</a>
 <a class="avatar" href="#/profile" aria-label="${t('profile')}">${esc((S().user?S().user.name:'C')[0].toUpperCase())}</a></div></div>`;
 const route=(location.hash||'#/home').slice(2).split('/')[0];
 $('#bottomnav').innerHTML=[['home','home',t('home')],['explore','explore',t('explore')],['search','search',t('search')],['library','lib',t('library')],['profile','user',t('profile')]]
  .map(n=>`<a href="#/${n[0]}" class="${route===n[0]?'on':''}">${icon(n[1])}${n[2]}</a>`).join('');
 document.documentElement.lang=S().lang;document.documentElement.dir=S().lang==='ar'?'rtl':'ltr';
}
async function home(){
 app().innerHTML=skel()+skel();
 try{
  const [shows,anime,shows2]=await Promise.all([API.tvShows(0),API.animeTrending().catch(()=>[]),API.tvShows(3).catch(()=>[])]);
  const classics=API.classics();
  const hero=anime[0]||shows[0];
  const kdrama=shows.filter(s=>s.language==='Korean'),docs=shows.filter(s=>/documentary/i.test(s.type)),
   kids=shows.filter(s=>s.genres.includes('Children')||s.genres.includes('Family')),
   hidden=shows2.filter(s=>s.rating>=7.5).slice(0,14);
  const prog=Object.entries(S().lib.progress).filter(([,p])=>p.d&&p.t/p.d<0.95).slice(0,10);
  const cont=prog.map(([id,p])=>{const it=S().itemsCache[id]||{id,title:p.title,poster:p.poster,availability:'playable'};
    return `<a class="card" href="#/details/${id}"><img class="poster" src="${esc(it.poster)}" onerror="this.src='logo.svg'"><div class="card-body"><div class="card-title">${esc(it.title)}</div><div class="progress"><i style="width:${Math.round(p.t/p.d*100)}%"></i></div></div></a>`}).join('');
  const watchedGenres=[...new Set(S().lib.watched.map(id=>(S().itemsCache[id]||{}).genres||[]).flat())];
  const because=watchedGenres.length?shows.filter(s=>s.genres.some(g=>watchedGenres.includes(g))).slice(0,14):[];
  app().innerHTML=`
  <section class="hero"><img class="bg" src="${esc(hero.backdrop||hero.poster)}" alt=""><div class="hero-shade"></div>
   <div class="hero-body"><div class="kicker">CINEX • ${t('trending')}</div><h1>${esc(hero.title)}</h1>
   <div class="meta">${hero.year?`<span>${hero.year}</span>`:''}${hero.rating?`<span>★ ${hero.rating}</span>`:''}<span>${esc((hero.genres||[]).join(' • '))}</span>${badge(hero)}</div>
   <p class="summary">${esc(hero.summary)}</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
    <button class="btn btn-primary" onclick="App.watch('${hero.id}')">${icon('play')} ${t('play')}</button>
    <a class="btn btn-ghost" href="#/details/${hero.id}">${t('details')}</a>
    <button class="btn btn-ghost" onclick="App.toggleLib('watchlist','${hero.id}')">${icon('plus')} ${t('watchlist')}</button></div></div></section>
  ${cont?`<div class="row-head"><h2>${t('continue')}</h2></div><div class="rail">${cont}</div>`:''}
  ${rail(t('playable')+' — Classics',classics,'#/section/movies')}
  ${rail(t('trending'),shows.slice(0,16),'#/section/series')}
  ${rail(t('new'),shows2.slice(0,16),'#/explore')}
  ${rail(t('recommended'),[...anime.slice(0,8),...shows.slice(16,24)],'#/ai')}
  ${rail(t('popMovies'),classics.filter(c=>c.runtime>=60),'#/section/movies')}
  ${rail(t('popSeries'),shows.slice(8,24),'#/section/series')}
  ${rail(t('animeCol'),anime,'#/section/anime')}
  ${rail(t('kdrama'),kdrama.length?kdrama:shows.filter(s=>s.country==='South Korea'),'#/section/kdrama')}
  ${rail(t('docs'),docs,'#/section/docs')}
  ${rail(t('kids'),kids.length?kids:classics.filter(c=>c.genres.includes('Kids')),'#/kids')}
  ${rail(t('hidden'),hidden,'#/explore')}
  ${rail(t('because'),because,'#/library')}`;
 }catch(e){app().innerHTML=errBox()}
}
function explore(){
 const secs=[['movies',t('movies')],['series',t('series')],['anime',t('anime')],['kdrama',t('kdrama')],['docs',t('docs')],['kids',t('kids')],['arabic',t('arabic')],['intl',t('intl')]];
 app().innerHTML=`<h1 class="page-title">${t('explore')}</h1><div class="grid">${secs.map(s=>`<a class="panel" href="#/section/${s[0]}" style="text-align:center;font-weight:900;font-size:19px">${s[1]}</a>`).join('')}</div>
 <div class="chips">${[['community',t('community')],['ai',t('ai')],['calendar',t('calendar')],['party',t('party')],['downloads',t('downloads')],['plans',t('plans')],['kids','Kids Mode']].map(l=>`<a class="chip" href="#/${l[0]}">${l[1]}</a>`).join('')}</div>`;
}
let secState={genre:'',year:'',sort:'rating'};
async function section(kind){
 app().innerHTML=`<h1 class="page-title">${esc(t(kind==='docs'?'docs':kind))}</h1>${skel()}`;
 try{
  let items=[];
  if(kind==='anime')items=await API.animePopular();
  else if(kind==='movies'){items=API.classics();const tm=await API.tmdbMovies().catch(()=>null);if(tm)items=[...items,...tm]}
  else{const [a,b]=await Promise.all([API.tvShows(0),API.tvShows(2).catch(()=>[])]);let all=[...a,...b];
   if(kind==='kdrama')items=all.filter(s=>s.language==='Korean'||s.country==='South Korea');
   else if(kind==='docs')items=all.filter(s=>/documentary/i.test(s.type)||s.genres.includes('Documentary'));
   else if(kind==='kids')items=[...all.filter(s=>s.genres.includes('Children')||s.genres.includes('Family')),...API.classics().filter(c=>c.genres.includes('Kids'))];
   else if(kind==='arabic')items=all.filter(s=>s.language==='Arabic');
   else items=all;}
  const genres=[...new Set(items.flatMap(i=>i.genres||[]))].slice(0,14);
  const years=[...new Set(items.map(i=>i.year).filter(Boolean))].sort((a,b)=>b-a).slice(0,12);
  let view=items.filter(i=>(!secState.genre||(i.genres||[]).includes(secState.genre))&&(!secState.year||i.year==secState.year));
  view.sort((a,b)=>secState.sort==='year'?(b.year||0)-(a.year||0):(b.rating||0)-(a.rating||0));
  app().innerHTML=`<h1 class="page-title">${esc(t(kind==='docs'?'docs':kind))}</h1>
  ${kind==='arabic'&&!view.length?`<div class="empty">${t('empty')} — Arabic metadata appears when sources provide it; add TMDB key in config for more.</div>`:''}
  <div class="filters"><select onchange="App.setFilter('genre',this.value,'${kind}')"><option value="">Genre</option>${genres.map(g=>`<option ${secState.genre===g?'selected':''}>${esc(g)}</option>`).join('')}</select>
  <select onchange="App.setFilter('year',this.value,'${kind}')"><option value="">Year</option>${years.map(y=>`<option ${secState.year==y?'selected':''}>${y}</option>`).join('')}</select>
  <select onchange="App.setFilter('sort',this.value,'${kind}')"><option value="rating">★</option><option value="year" ${secState.sort==='year'?'selected':''}>Year</option></select></div>
  <div class="grid">${view.map(card).join('')||`<div class="empty">${t('empty')}</div>`}</div>`;
 }catch(e){app().innerHTML=errBox()}
}
async function details(id){
 let it=S().itemsCache[id];
 app().innerHTML=skel();
 try{
  if(id.startsWith('tv-'))it=await API.tvDetail(id.slice(3));
  else if(id.startsWith('kt-'))it=await API.kitsuDetail(id.slice(3));
  else if(!it){const c=API.classics().find(x=>x.id===id);it=c}
 }catch(e){}
 if(!it){app().innerHTML=errBox();return}
 Store.cacheItem(it);
 const seasons=[...new Set((it.episodeList||[]).map(e=>e.season))];
 const rating=S().lib.ratings[id]||0;
 const sim=Object.values(S().itemsCache).filter(x=>x.id!==id&&x.genres&&it.genres&&x.genres.some(g=>it.genres.includes(g))).slice(0,12);
 app().innerHTML=`<section class="detail-hero"><img class="bg" src="${esc(it.backdrop||it.poster)}" alt="">
 <div class="detail-body"><img class="poster" src="${esc(it.poster)}" onerror="this.src='logo.svg'">
 <div style="flex:1;min-width:240px"><h1 style="margin:0 0 8px;font-size:34px">${esc(it.title)}</h1>
 <div class="meta">${it.year?`<span>${it.year}</span>`:''}${it.rating?`<span>★ ${it.rating}</span>`:''}${it.runtime?`<span>${it.runtime} min</span>`:''}${it.ageRating?`<span>${esc(it.ageRating)}</span>`:''}<span>${esc((it.genres||[]).join(' • '))}</span>${badge(it)}</div>
 <p class="muted">${esc(it.summary||'')}</p>
 <p class="muted">${it.country?esc(it.country)+' • ':''}${esc(it.language||'')}${it.director?' • Director: '+esc(it.director):''}${it.writer?' • Writer: '+esc(it.writer):''}${it.status?' • '+esc(it.status):''}</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap">
  <button class="btn btn-primary" onclick="App.watch('${it.id}')">${icon('play')} ${t('play')}</button>
  ${it.trailerYt?`<button class="btn btn-ghost" onclick="App.trailer('${it.id}')">${t('trailer')}</button>`:''}
  <button class="btn btn-ghost" onclick="App.toggleLib('watchlist','${it.id}')">${icon('plus')} ${t('watchlist')}</button>
  <button class="btn btn-ghost" onclick="App.toggleLib('favorites','${it.id}')">${icon('heart')}</button>
  <button class="btn btn-ghost" onclick="App.share('${it.id}')">${icon('share')}</button>
  ${it.playable?`<button class="btn btn-ghost" onclick="App.download('${it.id}')">${t('downloads')}</button>`:''}
  ${it.external?`<a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(it.external)}">Legal source ↗</a>`:''}
 </div>
 <div class="stars" aria-label="rate">${[1,2,3,4,5].map(n=>`<button class="${n<=rating?'on':''}" onclick="App.rate('${it.id}',${n})">★</button>`).join('')}</div>
 </div></div></section>
 ${it.cast&&it.cast.length?`<div class="row-head"><h2>Cast</h2></div><div class="cast">${it.cast.map(c=>`<figure><img loading="lazy" src="${esc(c.img||'logo.svg')}" onerror="this.src='logo.svg'"><figcaption>${esc(c.name)}<br>${esc(c.character)}</figcaption></figure>`).join('')}</div>`:''}
 ${seasons.length?`<div class="row-head"><h2>Episodes</h2></div><div class="chips">${seasons.map(sn=>`<button class="chip" onclick="App.showSeason('${it.id}',${sn})">Season ${sn}</button>`).join('')}</div><div id="eps"></div>`:''}
 <div class="panel"><h3>Review</h3><textarea class="input" id="rev" placeholder="..."></textarea>
 <button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="App.review('${it.id}')">Publish</button>
 <div>${S().lib.reviews.filter(r=>r.itemId===id).map(r=>`<p class="muted">★ ${r.stars||''} ${esc(r.text)}</p>`).join('')}</div></div>
 ${rail('Similar',sim)}`;
 if(seasons.length)showSeason(id,seasons[0]);
}
function showSeason(id,sn){const it=S().itemsCache[id];const el=$('#eps');if(!it||!el)return;
 el.innerHTML=(it.episodeList||[]).filter(e=>e.season===sn).map(e=>`<div class="ep">
 ${e.img?`<img loading="lazy" src="${esc(e.img)}">`:''}<div><strong>${e.number}. ${esc(e.name)}</strong>
 <div class="card-meta">${e.airdate||''} ${e.runtime?e.runtime+' min':''}</div><p class="muted" style="margin:4px 0">${esc(e.summary||'')}</p></div></div>`).join('')||`<div class="empty">${t('empty')}</div>`}
async function watch(id){const it=S().itemsCache[id]||API.classics().find(c=>c.id===id);if(!it)return;
 const list=it.source==='archive'?API.classics():[it];
 const ok=await Player.open(it,list);
 if(!ok&&it.trailerYt)Player.trailer(it);
 else if(!ok)toast(t('metadata'));}
function trailer(id){const it=S().itemsCache[id];if(it&&it.trailerYt)Player.trailer(it)}
function toggleLib(list,id){const on=Store.toggle(list,id);toast(on?'✓ '+t('watchlist'):'✕');header()}
function share(id){const it=S().itemsCache[id];const data={title:'CINEX — '+(it?it.title:''),url:location.href};
 if(navigator.share)navigator.share(data).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(location.href);toast('Link copied')}}
function rate(id,n){S().lib.ratings[id]=n;Store.save();details(id)}
function review(id){const v=$('#rev').value.trim();if(!v)return;
 S().lib.reviews.unshift({itemId:id,text:v,stars:S().lib.ratings[id]||0,at:Date.now()});Store.save();details(id)}
function download(id){const it=S().itemsCache[id];if(!it||!it.playable)return;
 if(!S().downloads.find(d=>d.id===id))S().downloads.unshift({id,title:it.title,src:it.playable.src,at:Date.now()});
 Store.save();toast(t('downloads')+' ✓');
 const a=document.createElement('a');a.href=it.playable.src;a.download='';a.target='_blank';a.rel='noopener';a.click()}
function searchPage(){
 app().innerHTML=`<h1 class="page-title">${t('search')}</h1>
 <input class="input" id="q" placeholder="Squid Game / Attack on Titan / ..." autocomplete="off">
 <div class="chips">${S().searchHistory.slice(0,8).map(h=>`<button class="chip" onclick="document.getElementById('q').value='${esc(h)}';App.doSearch()">${esc(h)}</button>`).join('')}</div>
 <div id="sug" class="chips"></div><div id="res" class="grid"></div>`;
 let deb;$('#q').addEventListener('input',e=>{clearTimeout(deb);deb=setTimeout(doSearch,450)});
 $('#q').focus();
}
async function doSearch(){const qEl=$('#q');if(!qEl)return;const q=qEl.value.trim();if(q.length<2)return;
 $('#res').innerHTML=skel();
 if(!S().searchHistory.includes(q)){S().searchHistory.unshift(q);S().searchHistory=S().searchHistory.slice(0,12);Store.save()}
 try{const [a,b]=await Promise.all([API.tvSearch(q).catch(()=>[]),API.animeSearch(q).catch(()=>[])]);
  const classics=API.classics().filter(c=>c.title.toLowerCase().includes(q.toLowerCase()));
  let items=[...classics,...a,...b];
  if(!items.length){ // typo-tolerant fuzzy over cache
   const norm=s=>s.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g,'');
   items=Object.values(S().itemsCache).filter(i=>norm(i.title).includes(norm(q).slice(0,4)))}
  const sug=$('#sug'),res=$('#res');if(!res)return;sug.innerHTML=items.slice(0,6).map(i=>`<a class="chip" href="#/details/${i.id}">${esc(i.title)}</a>`).join('');
  res.innerHTML=items.map(card).join('')||`<div class="empty">${t('empty')}</div>`;
 }catch(e){const r=$('#res');if(r)r.innerHTML=errBox()}}
function library(){
 const L=S().lib;const get=ids=>ids.map(id=>S().itemsCache[id]).filter(Boolean);
 app().innerHTML=`<h1 class="page-title">${t('library')}</h1>
 <button class="btn btn-primary btn-sm" onclick="App.newCollection()">+ Collection</button>
 ${rail(t('watchlist'),get(L.watchlist))}${rail('Favorites',get(L.favorites))}${rail('Watched',get(L.watched))}
 <div class="row-head"><h2>Collections</h2></div>${L.collections.map((c,i)=>`<div class="panel"><strong>${esc(c.name)}</strong> <span class="muted">${c.items.length}</span>
 <button class="btn btn-dark btn-sm" onclick="App.shareCollection(${i})">${icon('share')}</button>
 <div class="rail">${get(c.items).map(card).join('')}</div></div>`).join('')||`<div class="empty">${t('empty')}</div>`}
 <div class="row-head"><h2>My Reviews</h2></div>${L.reviews.map(r=>`<div class="post">${esc((S().itemsCache[r.itemId]||{}).title||r.itemId)} — ${esc(r.text)}</div>`).join('')||`<div class="empty">${t('empty')}</div>`}`;
}
function newCollection(){const name=prompt('Collection name');if(!name)return;
 S().lib.collections.unshift({name,items:[...S().lib.watchlist]});Store.save();library()}
function shareCollection(i){const c=S().lib.collections[i];const txt=c.name+': '+c.items.map(id=>(S().itemsCache[id]||{}).title||id).join(', ');
 if(navigator.share)navigator.share({title:c.name,text:txt}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(txt);toast('Copied')}}
function profile(){
 const u=S().user;
 app().innerHTML=`<h1 class="page-title">${t('profile')}</h1>
 <div class="panel"><div style="display:flex;gap:14px;align-items:center"><span class="avatar" style="width:64px;height:64px;font-size:26px">${esc((u?u.name:'C')[0].toUpperCase())}</span>
 <div><strong style="font-size:20px">${esc(u?u.name:t('guest'))}</strong><div class="muted">${esc(u?u.email:'')}</div>
 <span class="badge play">${t('free')} • ${t('allFree')}</span></div></div>
 ${u?`<button class="btn btn-dark" style="margin-top:14px" onclick="App.logout()">${t('logout')}</button>`
 :`<div style="margin-top:16px;display:grid;gap:10px"><input class="input" id="au-name" placeholder="Name">
 <input class="input" id="au-email" type="email" placeholder="Email"><input class="input" id="au-pass" type="password" placeholder="Password">
 <button class="btn btn-primary" onclick="App.auth()">${t('login')} / Sign Up</button>
 <button class="btn btn-ghost" onclick="App.google()">${t('login')} Google</button>
 <p class="muted">Local account now. Google/cloud activates after Supabase setup (see SETUP.md).</p></div>`}</div>
 <div class="panel"><h3>Profiles</h3><div class="chips">${S().profiles.map(p=>`<button class="chip ${S().activeProfile===p.id?'on':''}" onclick="App.switchProfile('${p.id}')">${esc(p.avatar)} ${esc(p.name)}${p.kids?' (Kids)':''}</button>`).join('')}
 <button class="chip" onclick="App.addProfile()">+ Profile</button><button class="chip" onclick="App.addProfile(true)">+ Kids</button></div></div>
 <div class="chips">${[['library',t('library')],['community',t('community')],['ai',t('ai')],['calendar',t('calendar')],['notifications',t('notifications')],['downloads',t('downloads')],['party',t('party')],['plans',t('plans')],['settings',t('settings')],['admin',t('admin')]].map(l=>`<a class="chip" href="#/${l[0]}">${l[1]}</a>`).join('')}</div>`;
}
async function hashPw(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p));
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function auth(){const name=$('#au-name').value.trim()||'User',email=$('#au-email').value.trim(),pass=$('#au-pass').value;
 if(!email||pass.length<4){toast('Email + password (4+)');return}
 const users=JSON.parse(localStorage.getItem('cinex_users')||'{}');const h=await hashPw(pass);
 if(users[email]&&users[email].h!==h){toast('Wrong password');return}
 users[email]={name,h};localStorage.setItem('cinex_users',JSON.stringify(users));
 S().user={name,email};if(email.startsWith('admin@'))S().role='super';
 Store.save();Store.notify('Welcome '+name);header();profile()}
function google(){const c=window.CINEX_CONFIG||{};
 if(!c.SUPABASE_URL){toast('Google needs Supabase setup — see SETUP.md');return}
 location.href=c.SUPABASE_URL+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.href)}
function logout(){S().user=null;S().role='user';Store.save();header();profile()}
function switchProfile(id){S().activeProfile=id;Store.save();profile()}
function addProfile(kids){const name=prompt('Profile name');if(!name)return;
 S().profiles.push({id:'p'+Date.now(),name,avatar:name[0].toUpperCase(),kids:!!kids});Store.save();profile()}
function community(){
 const me=S().user?S().user.name:t('guest');
 app().innerHTML=`<h1 class="page-title">${t('community')}</h1><p class="muted">Local community until Supabase is connected. Rules: be kind, no spam, no piracy links.</p>
 <div class="panel"><textarea class="input" id="post" placeholder="..."></textarea>
 <button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="App.post()">Post</button></div>
 <div class="row-head"><h2>Trending Discussions</h2></div>
 ${S().posts.map((p,i)=>`<article class="post"><strong>${esc(p.author)}</strong> <span class="muted">${new Date(p.at).toLocaleDateString()}</span>
 <p>${esc(p.text)}</p><div style="display:flex;gap:8px;flex-wrap:wrap">
 <button class="btn btn-dark btn-sm" onclick="App.likePost(${i})">♥ ${p.likes||0}</button>
 <button class="btn btn-dark btn-sm" onclick="App.follow('${esc(p.author)}')">Follow</button>
 <button class="btn btn-dark btn-sm" onclick="App.reportPost(${i})">Report</button>
 ${S().role!=='user'?`<button class="btn btn-dark btn-sm" onclick="App.delPost(${i})">Delete</button>`:''}</div>
 <div>${S().comments.filter(c=>c.post===p.id).map(c=>`<p class="muted"><strong>${esc(c.author)}:</strong> ${esc(c.text)}</p>`).join('')}</div>
 <div style="display:flex;gap:8px;margin-top:8px"><input class="input" id="cm-${i}" placeholder="Comment"><button class="btn btn-primary btn-sm" onclick="App.comment(${i})">Send</button></div></article>`).join('')||`<div class="empty">${t('empty')}</div>`}`;
}
function post(){const v=$('#post').value.trim();if(!v)return;
 S().posts.unshift({id:Date.now(),author:S().user?S().user.name:t('guest'),text:v,at:Date.now(),likes:0});Store.save();community()}
function likePost(i){S().posts[i].likes=(S().posts[i].likes||0)+1;Store.save();community()}
function comment(i){const v=document.getElementById('cm-'+i).value.trim();if(!v)return;
 S().comments.push({post:S().posts[i].id,author:S().user?S().user.name:t('guest'),text:v});Store.save();community()}
function follow(a){if(!S().follows.includes(a))S().follows.push(a);Store.save();toast('Following '+a)}
function reportPost(i){S().reports.unshift({type:'post',text:S().posts[i].text,at:Date.now()});Store.save();toast('Reported ✓')}
function delPost(i){S().posts.splice(i,1);Store.save();community()}
function aiPage(){
 app().innerHTML=`<h1 class="page-title">CINEX AI</h1><p class="muted">${S().lang==='ar'?'مساعد توصيات محلي يفهم ذوقك من قائمتك وتقييماتك، ويشرح سبب كل اقتراح. ليس نموذجاً خارجياً.':'Local recommendation assistant based on your list and ratings, explaining each pick. Not an external AI model.'}</p>
 <div class="panel"><div class="chat" id="chat"><div class="msg">${S().lang==='ar'?'قل لي ماذا تريد مشاهدته، مثال: أريد أنمي فيه بطل قوي وقصة انتقام':'Tell me what you want, e.g. strong hero revenge anime'}</div></div>
 <div style="display:flex;gap:8px;margin-top:10px"><input class="input" id="ai-q" placeholder="..."><button class="btn btn-primary" onclick="App.aiAsk()">Send</button></div></div>
 <div id="ai-res" class="grid"></div>`;
}
async function aiAsk(){const q=$('#ai-q').value.trim();if(!q)return;
 $('#chat').innerHTML+=`<div class="msg me">${esc(q)}</div>`;
 const genreMap={انتقام:'Action',قوي:'Action',كوميدي:'Comedy',رعب:'Horror',رومانسي:'Romance',غموض:'Mystery',خيال:'Fantasy',دراما:'Drama',revenge:'Action',comedy:'Comedy',horror:'Horror',romance:'Romance'};
 const wantAnime=/أنمي|انمي|anime/i.test(q);
 let items=[];try{items=wantAnime?await API.animePopular():await API.tvShows(0)}catch(e){}
 const g=Object.keys(genreMap).find(k=>q.toLowerCase().includes(k));
 let picks=g?items.filter(i=>(i.genres||[]).includes(genreMap[g])):items;
 if(picks.length<4)picks=items;
 picks=picks.filter(i=>!S().lib.watched.includes(i.id)).slice(0,8);
 const chat=$('#chat');if(!chat)return;chat.innerHTML+=`<div class="msg">${S().lang==='ar'?'اخترت لك هذه لأنها تناسب':'Picked for you because they match'} ${g?genreMap[g]:''} ${wantAnime?'anime':''}:</div>`;
 const ar=$('#ai-res');if(ar)ar.innerHTML=picks.map(card).join('')||`<div class="empty">${t('empty')}</div>`}
async function calendar(){
 app().innerHTML=`<h1 class="page-title">${t('calendar')}</h1>${skel()}`;
 try{const today=new Date().toISOString().slice(0,10);const rows=await API.schedule(today);
  app().innerHTML=`<h1 class="page-title">${t('calendar')} — ${today}</h1>
  ${rows.map(r=>`<div class="ep"><img loading="lazy" src="${esc(r.show?r.show.poster:'')}" onerror="this.src='logo.svg'">
  <div><strong>${esc(r.show?r.show.title:'')}</strong><div class="card-meta">S${r.season} E${r.number} • ${esc(r.epName||'')} • ${esc(r.airtime||'')}</div></div>
  <button class="btn btn-dark btn-sm" style="margin-inline-start:auto" onclick="App.remind('${esc(r.show?r.show.title:'')}')">🔔</button></div>`).join('')||`<div class="empty">${t('empty')}</div>`}`;
 }catch(e){app().innerHTML=errBox()}}
function remind(title){Store.notify('Reminder: '+title);toast('🔔 '+title)}
function notifications(){
 app().innerHTML=`<h1 class="page-title">${t('notifications')}</h1>
 <label class="panel" style="display:flex;justify-content:space-between"><span>${t('notifications')}</span>
 <input type="checkbox" ${S().settings.notif?'checked':''} onchange="Store.s.settings.notif=this.checked;Store.save()"></label>
 ${S().notifications.map(n=>`<div class="post">${esc(n.text)}<div class="muted">${new Date(n.at).toLocaleString()}</div></div>`).join('')||`<div class="empty">${t('empty')}</div>`}`;
 S().notifications.forEach(n=>n.read=true);Store.save();header();
}
function kidsPage(){
 const pin=S().settings.kidsPin;
 app().innerHTML=`<div class="kids"><h1 class="page-title">${t('kids')} Mode</h1>
 <p class="muted">${S().lang==='ar'?'محتوى مناسب للعائلة فقط، بدون مجتمع.':'Family-safe content only, no community.'}</p>
 <div id="kids-grid" class="grid">${skel()}</div>
 <div class="panel"><h3>Parental PIN</h3>
 <input class="input" id="pin" type="password" inputmode="numeric" placeholder="PIN">
 <button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="App.setPin()">${pin?'Change':'Set'} PIN</button></div></div>`;
 API.tvShows(0).then(shows=>{const items=[...shows.filter(s=>s.genres.includes('Children')||s.genres.includes('Family')),
  ...API.classics().filter(c=>c.genres.includes('Kids')||c.genres.includes('Animation'))];
  const el=$('#kids-grid');if(el)el.innerHTML=items.map(card).join('')}).catch(()=>{});
}
function setPin(){const v=$('#pin').value.trim();if(v.length<4){toast('PIN 4+');return}
 S().settings.kidsPin=v;S().settings.parental=true;Store.save();toast('PIN ✓')}
function downloads(){
 app().innerHTML=`<h1 class="page-title">${t('downloads')}</h1><p class="muted">Legal public-domain downloads only.</p>
 ${S().downloads.map((d,i)=>`<div class="ep"><div><strong>${esc(d.title)}</strong><div class="card-meta">${new Date(d.at).toLocaleDateString()}</div></div>
 <span style="margin-inline-start:auto"></span><a class="btn btn-primary btn-sm" href="${esc(d.src)}" target="_blank" rel="noopener">Open</a>
 <button class="btn btn-dark btn-sm" onclick="App.delDownload(${i})">✕</button></div>`).join('')||`<div class="empty">${t('empty')}</div>`}`;
}
function delDownload(i){S().downloads.splice(i,1);Store.save();downloads()}
function party(){
 const p=S().party;
 app().innerHTML=`<h1 class="page-title">CINEX Party</h1>
 <p class="muted">${S().lang==='ar'?'غرفة مشاهدة جماعية تجريبية محلياً؛ المزامنة بين الأجهزة تعمل بعد ربط Supabase.':'Local demo watch party; cross-device sync activates with Supabase.'}</p>
 ${p?`<div class="panel"><strong>Room: ${esc(p.code)}</strong><div class="muted">Participants: ${p.members.map(esc).join(', ')}</div>
 <div class="chat" id="party-chat">${p.chat.map(m=>`<div class="msg"><strong>${esc(m.by)}:</strong> ${esc(m.text)}</div>`).join('')}</div>
 <div style="display:flex;gap:8px"><input class="input" id="party-msg"><button class="btn btn-primary btn-sm" onclick="App.partySend()">Send</button></div>
 <button class="btn btn-dark btn-sm" style="margin-top:10px" onclick="App.partyLeave()">Leave</button></div>`
 :`<div class="panel"><button class="btn btn-primary" onclick="App.partyCreate()">Create Room</button>
 <div style="display:flex;gap:8px;margin-top:12px"><input class="input" id="party-code" placeholder="CODE">
 <button class="btn btn-ghost" onclick="App.partyJoin()">Join</button></div></div>`}`;
}
function partyCreate(){S().party={code:Math.random().toString(36).slice(2,8).toUpperCase(),
 members:[S().user?S().user.name:t('guest')],chat:[]};Store.save();party()}
function partyJoin(){const c=$('#party-code').value.trim().toUpperCase();if(!c)return;
 S().party={code:c,members:[S().user?S().user.name:t('guest')],chat:[]};Store.save();party()}
function partySend(){const v=$('#party-msg').value.trim();if(!v||!S().party)return;
 S().party.chat.push({by:S().user?S().user.name:t('guest'),text:v});Store.save();party()}
function partyLeave(){S().party=null;Store.save();party()}
function plans(){
 const P=[['FREE',0,['Watch public-domain classics','Trailers & discovery','Library & community','Ads: none currently']],
 ['PREMIUM','—',['Everything in Free','Licensed catalog when provider connected','Offline licensed downloads','No ads']],
 ['FAMILY','—',['Multiple profiles','Kids Mode + PIN','Family collections']]];
 app().innerHTML=`<h1 class="page-title">${t('plans')}</h1><p class="muted">${S().lang==='ar'?'الدفع الحقيقي غير مفعّل حتى ربط بوابة دفع معتمدة. كل المميزات الأساسية مجانية الآن.':'Real payment is not enabled until an approved gateway is connected. Core features are free now.'}</p>
 <div class="plans">${P.map((p,i)=>`<div class="plan ${i===1?'hot':''}"><h3>${p[0]}</h3><div style="font-size:28px;font-weight:900">${p[1]}</div>
 <ul>${p[2].map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
 <button class="btn ${i?'btn-ghost':'btn-primary'}" onclick="App.toast('${i?'Coming with payment gateway':'Active ✓'}')">${i?'Soon':'Active'}</button></div>`).join('')}</div>`;
}
function admin(){
 if(S().role==='user'){app().innerHTML=`<h1 class="page-title">${t('admin')}</h1>
 <div class="empty">${S().lang==='ar'?'لوحة الإدارة للمدير فقط. سجّل دخولاً ببريد يبدأ بـ admin@ في النسخة المحلية للتجربة.':'Admin only. Sign in with an admin@ email in this local build to preview.'}</div>`;return}
 app().innerHTML=`<h1 class="page-title">${t('admin')} <span class="badge">${esc(S().role)}</span></h1>
 <div class="grid">
 <div class="panel"><strong>${S().posts.length}</strong><div class="muted">Posts</div></div>
 <div class="panel"><strong>${S().reports.length}</strong><div class="muted">Reports</div></div>
 <div class="panel"><strong>${S().profiles.length}</strong><div class="muted">Profiles</div></div>
 <div class="panel"><strong>${Object.keys(S().itemsCache).length}</strong><div class="muted">Cached titles</div></div></div>
 <div class="panel"><h3>Announcement</h3><input class="input" id="ann"><button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="App.announce()">Publish</button></div>
 <div class="panel"><h3>Add local content</h3><input class="input" id="ac-title" placeholder="Title">
 <input class="input" id="ac-src" placeholder="Licensed MP4/HLS URL" style="margin-top:8px">
 <button class="btn btn-primary btn-sm" style="margin-top:10px" onclick="App.addContent()">Add</button>
 ${S().adminContent.map(c=>`<p class="muted">${esc(c.title)}</p>`).join('')}</div>
 <div class="panel"><h3>Reports</h3>${S().reports.map(r=>`<p class="muted">${esc(r.text)}</p>`).join('')||t('empty')}</div>
 <div class="panel"><h3>Provider</h3><p class="muted">${VideoProvider.configured()?'Configured':'Not configured — see SETUP.md'}</p>
 <label>Role <select class="input" style="width:auto" onchange="Store.s.role=this.value;Store.save();App.render()">
 ${['super','content','moderator','support'].map(r=>`<option ${S().role===r?'selected':''}>${r}</option>`).join('')}</select></label></div>`;
}
function announce(){const v=$('#ann').value.trim();if(!v)return;S().announcements.unshift(v);Store.notify(v);Store.save();toast('✓')}
function addContent(){const title=$('#ac-title').value.trim(),src=$('#ac-src').value.trim();if(!title||!src)return;
 const it={id:'lc-'+Date.now(),source:'local',kind:'movie',title,poster:'logo.svg',backdrop:'logo.svg',year:new Date().getFullYear(),
 rating:null,genres:['Local'],summary:'Added by admin (licensed source).',language:'',country:'',runtime:null,status:'Released',
 external:'',availability:'playable',playable:{src,provider:'admin'}};
 S().adminContent.unshift(it);Store.cacheItem(it);Store.save();admin()}
function settings(){
 const st=S().settings;
 app().innerHTML=`<h1 class="page-title">${t('settings')}</h1>
 <div class="panel"><h3>Language</h3><div class="chips">${[['ar','العربية'],['en','English'],['fr','Français']].map(l=>`<button class="chip ${S().lang===l[0]?'on':''}" onclick="App.setLang('${l[0]}')">${l[1]}</button>`).join('')}</div>
 <label style="display:block;margin:12px 0">Quality <select class="input" style="width:auto" onchange="Store.s.settings.quality=this.value;Store.save()">
 ${['auto','360p','480p','720p','1080p'].map(q=>`<option ${st.quality===q?'selected':''}>${q}</option>`).join('')}</select></label>
 <label style="display:flex;justify-content:space-between;margin:12px 0"><span>Autoplay next</span><input type="checkbox" ${st.autoplay?'checked':''} onchange="Store.s.settings.autoplay=this.checked;Store.save()"></label>
 <label style="display:flex;justify-content:space-between;margin:12px 0"><span>${t('notifications')}</span><input type="checkbox" ${st.notif?'checked':''} onchange="Store.s.settings.notif=this.checked;Store.save()"></label></div>
 <div class="panel"><h3>Privacy & Terms</h3><p class="muted">CINEX stores your library and progress locally on this device until you connect an account backend. No secret keys are stored in the app. Content metadata comes from TVMaze/Kitsu/Internet Archive; playback is public-domain or licensed-provider only.</p>
 <button class="btn btn-dark btn-sm" onclick="App.exportData()">Export my data</button>
 <button class="btn btn-dark btn-sm" onclick="App.deleteAccount()">Delete account & data</button></div>`;
}
function setLang(l){S().lang=l;Store.save();header();render()}
function exportData(){const blob=new Blob([JSON.stringify(S(),null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cinex-data.json';a.click()}
function deleteAccount(){if(!confirm('Delete local account and data?'))return;
 localStorage.removeItem('cinex_v1');location.hash='#/home';location.reload()}
function setFilter(k,v,kind){secState[k]=v;section(kind)}
function render(){
 header();
 const parts=(location.hash||'#/home').slice(2).split('/');
 const page=parts[0]||'home';
 window.scrollTo(0,0);
 ({home,explore,search:searchPage,library,profile,community,ai:aiPage,calendar,notifications,kids:kidsPage,
   downloads,party,plans,admin,settings,
   section:()=>section(parts[1]||'series'),details:()=>details(parts[1])}[page]||home)();
}
window.addEventListener('hashchange',render);
document.addEventListener('DOMContentLoaded',()=>{render();
 setTimeout(()=>{const sp=$('#splash');if(sp){sp.style.opacity='0';setTimeout(()=>sp.remove(),550)}},900);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
});
return{render,toast,watch,trailer,toggleLib,share,rate,review,download,doSearch,newCollection,shareCollection,
 showSeason,setFilter,auth,google,logout,switchProfile,addProfile,post,likePost,comment,follow,reportPost,delPost,
 aiAsk,remind,setPin,delDownload,partyCreate,partyJoin,partySend,partyLeave,announce,addContent,setLang,exportData,deleteAccount};
})();
