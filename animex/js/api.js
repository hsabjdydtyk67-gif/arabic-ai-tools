/* ANIME X API v3 — real metadata, no fabricated content.
   Source chain (all free, no API key, pre-configured in config.js):
     1. AniList GraphQL  — richest data (streaming episodes, provider links,
        characters, trailers). Works from user devices; some datacenter IPs
        are blocked by its Cloudflare (HTTP 403).
     2. Kitsu JSON:API   — verified live; automatic fallback with mapping to
        the same card/detail model (covers, ratings, genres, age rating,
        YouTube trailer id, characters).
     3. Jikan (MyAnimeList) — last fallback.
   Responses cached in localStorage (30 min). Retries use backoff.
   Metadata access does not grant streaming/manga rights. */
(function(){
const CFG=window.ANIMEX_CONFIG||{};
const ANILIST=CFG.ANILIST_URL||'https://graphql.anilist.co';
const KITSU=CFG.KITSU_URL||'https://kitsu.io/api/edge';
const JIKAN=CFG.JIKAN_URL||'https://api.jikan.moe/v4';
const CACHE_KEY='animex_cache_v3',TTL=30*60*1000;
let cache={};try{cache=JSON.parse(localStorage.getItem(CACHE_KEY)||'{}');}catch(e){}
function cacheGet(k){const c=cache[k];return c&&Date.now()-c.at<TTL?c.v:null;}
function cacheSet(k,v){cache[k]={at:Date.now(),v};const keys=Object.keys(cache);
  if(keys.length>80)delete cache[keys[0]];
  try{localStorage.setItem(CACHE_KEY,JSON.stringify(cache));}catch(e){}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function fetchT(url,opts,ms){
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),ms||9000);
  try{return await fetch(url,Object.assign({},opts,{signal:ctl.signal}));}
  finally{clearTimeout(t);}
}
async function fetchRetry(url,opts,tries){
  let lastErr;
  for(let i=0;i<(tries||3);i++){
    try{
      const r=await fetchT(url,opts,9000);
      if(r.status===429||r.status>=500){lastErr=new Error('http '+r.status);await sleep(600*(i+1));continue;}
      return r;
    }catch(e){lastErr=e;await sleep(500*(i+1));}
  }
  throw lastErr||new Error('fetch failed');
}
/* Parental controls: settings.parental 'off'|'pg'|'r'.
   pg = only G/PG age ratings; r = block R18. Unknown rating passes
   (AniList list is already isAdult:false). */
function clientFilter(items,opts){
  if(!opts)return items;
  let out=items;
  if(opts.studio)out=out.filter(m=>(m.studios||[]).some(x=>x.toLowerCase().includes(String(opts.studio).toLowerCase())));
  if(opts.maxEpisodes)out=out.filter(m=>m.episodes&&m.episodes<=opts.maxEpisodes);
  if(opts.minEpisodes)out=out.filter(m=>m.episodes&&m.episodes>=opts.minEpisodes);
  return out;
}
function parentalFilter(items,opts){items=clientFilter(items,opts);
  const mode=window.Store&&Store.state.settings.parental;
  if(!mode||mode==='off')return items;
  const allow=mode==='pg'?['G','PG']:['G','PG','R'];
  return items.filter(m=>!m.ageRating||allow.includes(m.ageRating));
}

const MEDIA_FIELDS=`id type format status countryOfOrigin season seasonYear episodes chapters duration averageScore genres isAdult
title{romaji english native} coverImage{extraLarge large medium} bannerImage description(asHtml:false)
studios(isMain:true){nodes{name}} externalLinks{site url type} trailer{id site thumbnail}
nextAiringEpisode{episode airingAt} updatedAt`;
const LIST_Q=`query($page:Int,$perPage:Int,$type:MediaType,$sort:[MediaSort],$search:String,$genre:String,$year:Int,$status:MediaStatus,$format:MediaFormat,$country:CountryCode,$minScore:Int,$season:MediaSeason){
Page(page:$page,perPage:$perPage){media(type:$type,sort:$sort,search:$search,genre:$genre,seasonYear:$year,status:$status,format:$format,countryOfOrigin:$country,averageScore_greater:$minScore,season:$season,isAdult:false){${MEDIA_FIELDS}}}}`;
const DETAIL_Q=`query($id:Int){Media(id:$id){${MEDIA_FIELDS}
streamingEpisodes{title thumbnail url site}
    staff(perPage:10){edges{role node{name{full}}}}
    characters(perPage:12,sort:ROLE){edges{role node{id name{full} image{medium}}}}
relations{edges{relationType node{${MEDIA_FIELDS}}}}
recommendations(perPage:12){nodes{mediaRecommendation{${MEDIA_FIELDS}}}}}}`;
const AIRING_Q=`query($from:Int,$to:Int){Page(page:1,perPage:50){airingSchedules(airingAt_greater:$from,airingAt_lesser:$to,sort:TIME){episode airingAt media{${MEDIA_FIELDS}}}}}`;

function norm(m){
  if(!m)return null;
  return{id:m.id,source:'anilist',type:m.type,format:m.format,status:m.status,country:m.countryOfOrigin,
    title:m.title||{},cover:(m.coverImage&&(m.coverImage.extraLarge||m.coverImage.large))||'',coverMedium:(m.coverImage&&m.coverImage.medium)||'',banner:m.bannerImage||'',
    score:m.averageScore||null,year:m.seasonYear||null,season:m.season||null,episodes:m.episodes||null,
    chapters:m.chapters||null,duration:m.duration||null,genres:m.genres||[],
    description:(m.description||'').replace(/<[^>]+>/g,'').trim(),
    studios:((m.studios&&m.studios.nodes)||[]).map(s=>s.name),
    externalLinks:m.externalLinks||[],nextAiring:m.nextAiringEpisode||null,streamingEpisodes:m.streamingEpisodes||[],
    trailer:(m.trailer&&m.trailer.site==='youtube'&&m.trailer.id)?{youtubeId:m.trailer.id,thumbnail:m.trailer.thumbnail||''}:null,
    ageRating:m.isAdult?'R18':null,updatedAt:m.updatedAt||null,
    authors:((m.staff&&m.staff.edges)||[]).filter(e=>/story|art|original|author/i.test(e.role||''))
      .map(e=>e.node&&e.node.name&&e.node.name.full).filter(Boolean),
    characters:((m.characters&&m.characters.edges)||[]).map(e=>({id:'anilist-'+(e.node&&e.node.id),
      name:e.node&&e.node.name&&e.node.name.full,image:(e.node&&e.node.image&&e.node.image.medium)||'',role:e.role||''})).filter(c=>c.name),
    relations:((m.relations&&m.relations.edges)||[]).map(e=>({relation:e.relationType,media:norm(e.node)})).filter(r=>r.media),
    recommendations:((m.recommendations&&m.recommendations.nodes)||[]).map(n=>norm(n.mediaRecommendation)).filter(Boolean)};
}
async function gql(query,variables){
  const r=await fetchT(ANILIST,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({query,variables})},7000);
  if(!r.ok)throw new Error('anilist '+r.status);
  const j=await r.json();if(j.errors)throw new Error('anilist gql');return j.data;
}

/* ---------------- Kitsu (verified live fallback) ---------------- */
const KITSU_STATUS={current:'RELEASING',finished:'FINISHED',upcoming:'NOT_YET_RELEASED',
  unreleased:'NOT_YET_RELEASED',tba:'NOT_YET_RELEASED'};
function normKitsu(item,type,included){
  const a=item.attributes||{};
  const cats=[];
  const relCats=item.relationships&&item.relationships.categories&&item.relationships.categories.data;
  if(relCats&&included)for(const rc of relCats){
    const c=included.find(i=>i.type==='categories'&&i.id===rc.id);
    if(c&&c.attributes&&c.attributes.title)cats.push(c.attributes.title);
  }
  const subtype=(a.subtype||'').toLowerCase();
  const country=type==='MANGA'?(subtype==='manhwa'?'KR':subtype==='manhua'?'CN':'JP'):null;
  const poster=a.posterImage||{},cover=a.coverImage||{};
  return{id:'kitsu-'+item.id,source:'kitsu',type,
    format:subtype?subtype.toUpperCase().replace(' ','_'):(type==='MANGA'?'MANGA':'TV'),
    status:KITSU_STATUS[a.status]||(a.status||'').toUpperCase(),country,
    title:{romaji:a.canonicalTitle||'',english:(a.titles&&(a.titles.en||a.titles.en_us))||a.canonicalTitle||'',
      native:(a.titles&&(a.titles.ja_jp||a.titles.en_jp))||''},
    cover:poster.large||poster.original||poster.medium||'',coverMedium:poster.small||poster.tiny||poster.medium||'',
    banner:cover.large||cover.original||'',
    score:a.averageRating?Math.round(parseFloat(a.averageRating)):null,
    year:a.startDate?Number(String(a.startDate).slice(0,4)):null,
    season:a.season?String(a.season).toUpperCase():null,
    episodes:a.episodeCount||null,chapters:a.chapterCount||null,
    duration:a.episodeLength||null,genres:cats,
    description:(a.synopsis||a.description||'').trim(),
    studios:[],externalLinks:[{site:'Kitsu',url:'https://kitsu.io/'+(type==='MANGA'?'manga':'anime')+'/'+(a.slug||item.id),type:'INFO'}],
    nextAiring:a.nextRelease?{episode:null,airingAt:Math.floor(new Date(a.nextRelease).getTime()/1000)}:null,
    streamingEpisodes:[],
    trailer:a.youtubeVideoId?{youtubeId:a.youtubeVideoId,thumbnail:''}:null,
    ageRating:a.ageRating||null,
    updatedAt:a.updatedAt?Math.floor(new Date(a.updatedAt).getTime()/1000):null,
    authors:[],characters:[],relations:[],recommendations:[]};
}
function kitsuSort(sort){
  const s=(sort&&sort[0])||'TRENDING_DESC';
  return{TRENDING_DESC:'-userCount',POPULARITY_DESC:'-userCount',SCORE_DESC:'-averageRating',
    START_DATE_DESC:'-startDate',UPDATED_AT_DESC:'-updatedAt'}[s]||'-userCount';
}
async function kitsuList(opts){
  const type=opts.type||'ANIME';
  const kind=type==='MANGA'?'manga':'anime';
  const trending=(opts.sort&&opts.sort[0]==='TRENDING_DESC')&&!opts.search&&!opts.genre&&!opts.status&&!opts.season;
  const params=new URLSearchParams();
  params.set('page[limit]',String(Math.min(opts.perPage||24,20)));
  params.set('include','categories');
  if(!trending){
    params.set('sort',kitsuSort(opts.sort));
    if(opts.search)params.set('filter[text]',opts.search);
    if(opts.genre)params.set('filter[categories]',opts.genre.toLowerCase().replace(/ /g,'-'));
    if(opts.status)params.set('filter[status]',
      {RELEASING:'current',FINISHED:'finished',NOT_YET_RELEASED:'upcoming'}[opts.status]||'current');
    if(opts.season)params.set('filter[season]',opts.season.toLowerCase());
    if(opts.year)params.set('filter[seasonYear]',String(opts.year));
    if(type==='MANGA'&&opts.country)
      params.set('filter[subtype]',{JP:'manga',KR:'manhwa',CN:'manhua'}[opts.country]||'manga');
    if(opts.format&&type==='ANIME')params.set('filter[subtype]',opts.format.toLowerCase());
  }
  const url=trending?`${KITSU}/trending/${kind}?limit=${Math.min(opts.perPage||24,20)}&include=categories`
                    :`${KITSU}/${kind}?${params.toString()}`;
  const r=await fetchRetry(url,{headers:{Accept:'application/vnd.api+json'}});
  if(!r.ok)throw new Error('kitsu '+r.status);
  const j=await r.json();
  let out=(j.data||[]).map(m=>normKitsu(m,type,j.included));
  if(opts.minScore)out=out.filter(m=>(m.score||0)>=opts.minScore);
  if(opts.country&&type==='MANGA'&&trending)out=out.filter(m=>m.country===opts.country);
  return out;
}
async function kitsuDetail(id){
  const kid=String(id).slice(6);
  for(const kind of['anime','manga']){
    const r=await fetchRetry(`${KITSU}/${kind}/${kid}?include=categories,characters.character`,
      {headers:{Accept:'application/vnd.api+json'}},2);
    if(!r.ok)continue;
    const j=await r.json();
    const out=normKitsu(j.data,kind==='manga'?'MANGA':'ANIME',j.included);
    const chars=(j.included||[]).filter(i=>i.type==='characters');
    out.characters=chars.map(c=>({id:'kitsu-char-'+c.id,
      name:(c.attributes&&(c.attributes.canonicalName||(c.attributes.names&&c.attributes.names.en)))||'',
      image:(c.attributes&&c.attributes.image&&(c.attributes.image.original||c.attributes.image.medium))||'',
      role:''})).filter(c=>c.name).slice(0,12);
    /* recommendations: same-genre popular titles (real data, labeled similar) */
    if(out.genres.length){
      try{out.recommendations=(await kitsuList({type:out.type,genre:out.genres[0],
        sort:['POPULARITY_DESC'],perPage:12})).filter(m=>m.id!==out.id).slice(0,12);}catch(e){}
    }
    return out;
  }
  throw new Error('not found');
}

/* ---------------- Jikan (last fallback) ---------------- */
function normJikan(m,type){
  return{id:'mal-'+m.mal_id,source:'jikan',type,format:(m.type||'').toUpperCase(),status:(m.status||'').toUpperCase().replace(/ /g,'_'),
    country:type==='MANGA'?'JP':null,
    title:{romaji:m.title,english:m.title_english||m.title,native:m.title_japanese||''},
    cover:(m.images&&m.images.jpg&&(m.images.jpg.large_image_url||m.images.jpg.image_url))||'',
    coverMedium:(m.images&&m.images.jpg&&m.images.jpg.small_image_url)||'',banner:'',
    score:m.score?Math.round(m.score*10):null,year:m.year||(m.aired&&m.aired.prop&&m.aired.prop.from&&m.aired.prop.from.year)||(m.published&&m.published.prop&&m.published.prop.from&&m.published.prop.from.year)||null,
    season:(m.season||'').toUpperCase()||null,episodes:m.episodes||null,chapters:m.chapters||null,duration:null,
    genres:(m.genres||[]).map(g=>g.name),description:(m.synopsis||'').trim(),
    studios:(m.studios||[]).map(s=>s.name),
    externalLinks:(m.streaming||[]).map(s=>({site:s.name,url:s.url,type:'STREAMING'})),
    nextAiring:null,streamingEpisodes:[],
    trailer:(m.trailer&&m.trailer.youtube_id)?{youtubeId:m.trailer.youtube_id,thumbnail:''}:null,
    ageRating:/^R\+|Rx/.test(m.rating||'')?'R18':(/^R /.test(m.rating||'')?'R':(/^PG-13/.test(m.rating||'')?'PG':'G')),
    updatedAt:null,authors:(m.authors||[]).map(a=>a.name),characters:[],relations:[],recommendations:[]};
}
async function jikanList(type,search){
  const kind=type==='MANGA'?'manga':'anime';
  const url=search?`${JIKAN}/${kind}?q=${encodeURIComponent(search)}&limit=24&sfw=true`
                  :`${JIKAN}/top/${kind}?limit=24`;
  const r=await fetchRetry(url,{},2);if(!r.ok)throw new Error('jikan '+r.status);
  const j=await r.json();return (j.data||[]).map(m=>normJikan(m,type));
}

let lastSource=null;
/* Circuit breaker: if AniList fails (e.g. 403), skip it for 5 minutes
   instead of paying the failure cost on every row. */
let anilistDownUntil=0;
window.API={
  get lastSource(){return lastSource},
  async list(opts){
    const key='list:'+JSON.stringify(opts);
    const hit=cacheGet(key);if(hit)return parentalFilter(hit,opts);
    const errors=[];
    /* 1) AniList */
    if(Date.now()<anilistDownUntil)errors.push('anilist: skipped (recent failure)');
    else try{
      const vars={page:1,perPage:opts.perPage||24,type:opts.type||'ANIME',sort:opts.sort||['TRENDING_DESC']};
      if(opts.search)vars.search=opts.search;
      if(opts.genre)vars.genre=opts.genre;
      if(opts.year)vars.year=opts.year;
      if(opts.status)vars.status=opts.status;
      if(opts.format)vars.format=opts.format;
      if(opts.country)vars.country=opts.country;
      if(opts.minScore)vars.minScore=opts.minScore;
      if(opts.season)vars.season=opts.season;
      const d=await gql(LIST_Q,vars);
      const out=d.Page.media.map(norm).filter(Boolean);
      lastSource='anilist';cacheSet(key,out);return parentalFilter(out,opts);
    }catch(e){anilistDownUntil=Date.now()+5*60*1000;errors.push('anilist: '+e.message);}
    /* 2) Kitsu (verified live) */
    try{
      const out=await kitsuList(opts);
      if(out.length){lastSource='kitsu';cacheSet(key,out);return parentalFilter(out,opts);}
      errors.push('kitsu: empty');
    }catch(e){errors.push('kitsu: '+e.message);}
    /* 3) Jikan */
    try{
      const out=await jikanList(opts.type||'ANIME',opts.search);
      lastSource='jikan';cacheSet(key,out);return parentalFilter(out,opts);
    }catch(e){errors.push('jikan: '+e.message);}
    if(window.Store)Store.logError('All metadata sources failed: '+errors.join(' | '));
    throw new Error('all sources failed');
  },
  async detail(id){
    const key='detail:'+id;const hit=cacheGet(key);if(hit)return hit;
    let out;
    if(String(id).startsWith('kitsu-'))out=await kitsuDetail(id);
    else if(String(id).startsWith('mal-')){
      const mal=String(id).slice(4);
      for(const kind of['anime','manga']){
        try{const r=await fetchRetry(`${JIKAN}/${kind}/${mal}/full`,{},2);
          if(r.ok){const j=await r.json();
            out=normJikan(j.data,kind==='manga'?'MANGA':'ANIME');break;}}catch(e){}
      }
      if(!out)throw new Error('not found');
    }else{
      try{const d=await gql(DETAIL_Q,{id:Number(id)});out=norm(d.Media);}
      catch(e){
        /* AniList id unreachable: search Kitsu by nothing is impossible,
           so surface a clear error instead of fabricated detail. */
        if(window.Store)Store.logError('AniList detail failed: '+e.message);
        throw e;
      }
    }
    cacheSet(key,out);return out;
  },
  async airing(days){
    const from=Math.floor(Date.now()/1000),to=from+(days||7)*86400;
    const key='airing:'+Math.floor(from/3600);const hit=cacheGet(key);if(hit)return hit;
    try{
      const d=await gql(AIRING_Q,{from,to});
      const out=d.Page.airingSchedules.map(s=>({episode:s.episode,airingAt:s.airingAt,media:norm(s.media)}))
        .filter(s=>s.media&&s.media.type==='ANIME');
      cacheSet(key,out);return out;
    }catch(e){
      /* Kitsu fallback: currently-releasing titles with a real nextRelease */
      const items=await kitsuList({type:'ANIME',status:'RELEASING',sort:['UPDATED_AT_DESC'],perPage:20});
      const out=items.filter(m=>m.nextAiring&&m.nextAiring.airingAt>=from&&m.nextAiring.airingAt<=to)
        .map(m=>({episode:m.nextAiring.episode,airingAt:m.nextAiring.airingAt,media:m}))
        .sort((a,b)=>a.airingAt-b.airingAt);
      cacheSet(key,out);return out;
    }
  },
  async recentAiring(days){
    const to=Math.floor(Date.now()/1000),from=to-(days||3)*86400;
    const key='recentAiring:'+Math.floor(to/3600);const hit=cacheGet(key);if(hit)return hit;
    try{
      const d=await gql(AIRING_Q,{from,to});
      const out=d.Page.airingSchedules.map(s=>({episode:s.episode,airingAt:s.airingAt,media:norm(s.media)}))
        .filter(s=>s.media&&s.media.type==='ANIME')
        .sort((a,b)=>b.airingAt-a.airingAt);
      cacheSet(key,out);return out;
    }catch(e){
      const items=await kitsuList({type:'ANIME',status:'RELEASING',sort:['UPDATED_AT_DESC'],perPage:20});
      const out=items.map(m=>({episode:null,airingAt:m.updatedAt||to,media:m}));
      cacheSet(key,out);return out;
    }
  },
  /* Live source probe for the owner setup checklist (no fabrication). */
  async probe(){
    const res={};const t0=Date.now();
    const lat=async fn=>{const a=Date.now();try{const v=await fn();return v+' · '+(Date.now()-a)+'ms';}catch(e){return e.message+' · '+(Date.now()-a)+'ms';}};
    res.anilist=await lat(async()=>{await gql('query{Page(perPage:1){media(type:ANIME){id}}}',{});return 'ok';});
    res.kitsu=await lat(async()=>{const r=await fetchRetry(KITSU+'/trending/anime?limit=1',
      {headers:{Accept:'application/vnd.api+json'}},1);return r.ok?'ok':'http '+r.status;});
    res.archive=await lat(async()=>{const r=await fetchT('https://archive.org/metadata/popeye-the-sailor-1933_202405',{},7000);
      return r.ok?'ok':'http '+r.status;});
    res.jikan=await lat(async()=>{const r=await fetchT(JIKAN+'/top/anime?limit=1',{},7000);
      return r.ok?'ok':'http '+r.status;});
    res.totalMs=Date.now()-t0;
    return res;
  },
  clearCache(){cache={};localStorage.removeItem(CACHE_KEY);}
};
})();
