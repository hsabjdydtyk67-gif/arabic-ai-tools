/* ANIME X API — real metadata from AniList GraphQL (primary, no key) with
   Jikan/MyAnimeList fallback. Responses cached in localStorage (TTL 30 min).
   Metadata access does not grant streaming/manga rights. */
(function(){
const ANILIST='https://graphql.anilist.co';
const JIKAN='https://api.jikan.moe/v4';
const CACHE_KEY='animex_cache_v2',TTL=30*60*1000;
let cache={};try{cache=JSON.parse(localStorage.getItem(CACHE_KEY)||'{}');}catch(e){}
function cacheGet(k){const c=cache[k];return c&&Date.now()-c.at<TTL?c.v:null;}
function cacheSet(k,v){cache[k]={at:Date.now(),v};const keys=Object.keys(cache);if(keys.length>60)delete cache[keys[0]];try{localStorage.setItem(CACHE_KEY,JSON.stringify(cache));}catch(e){}}

const MEDIA_FIELDS=`id type format status countryOfOrigin season seasonYear episodes chapters duration averageScore genres
title{romaji english native} coverImage{extraLarge large medium} bannerImage description(asHtml:false)
studios(isMain:true){nodes{name}} externalLinks{site url type}
nextAiringEpisode{episode airingAt} updatedAt`;
const LIST_Q=`query($page:Int,$perPage:Int,$type:MediaType,$sort:[MediaSort],$search:String,$genre:String,$year:Int,$status:MediaStatus,$format:MediaFormat,$country:CountryCode,$minScore:Int,$season:MediaSeason){
Page(page:$page,perPage:$perPage){media(type:$type,sort:$sort,search:$search,genre:$genre,seasonYear:$year,status:$status,format:$format,countryOfOrigin:$country,averageScore_greater:$minScore,season:$season,isAdult:false){${MEDIA_FIELDS}}}}`;
const DETAIL_Q=`query($id:Int){Media(id:$id){${MEDIA_FIELDS}
streamingEpisodes{title thumbnail url site}
    staff(perPage:10){edges{role node{name{full}}}}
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
    updatedAt:m.updatedAt||null,
    authors:((m.staff&&m.staff.edges)||[]).filter(e=>/story|art|original|author/i.test(e.role||''))
      .map(e=>e.node&&e.node.name&&e.node.name.full).filter(Boolean),
    relations:((m.relations&&m.relations.edges)||[]).map(e=>({relation:e.relationType,media:norm(e.node)})).filter(r=>r.media),
    recommendations:((m.recommendations&&m.recommendations.nodes)||[]).map(n=>norm(n.mediaRecommendation)).filter(Boolean)};
}
async function gql(query,variables){
  const r=await fetch(ANILIST,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query,variables})});
  if(!r.ok)throw new Error('anilist '+r.status);
  const j=await r.json();if(j.errors)throw new Error('anilist gql');return j.data;
}
/* ---- Jikan fallback (real MAL data, mapped to same shape) ---- */
function normJikan(m,type){
  return{id:'mal-'+m.mal_id,source:'jikan',type,format:(m.type||'').toUpperCase(),status:(m.status||'').toUpperCase().replace(/ /g,'_'),
    country:type==='MANGA'?'JP':null,
    title:{romaji:m.title,english:m.title_english||m.title,native:m.title_japanese||''},
    cover:(m.images&&m.images.jpg&&(m.images.jpg.large_image_url||m.images.jpg.image_url))||'',banner:'',
    score:m.score?Math.round(m.score*10):null,year:m.year||(m.aired&&m.aired.prop&&m.aired.prop.from&&m.aired.prop.from.year)||(m.published&&m.published.prop&&m.published.prop.from&&m.published.prop.from.year)||null,
    season:(m.season||'').toUpperCase()||null,episodes:m.episodes||null,chapters:m.chapters||null,duration:null,
    genres:(m.genres||[]).map(g=>g.name),description:(m.synopsis||'').trim(),
    studios:(m.studios||[]).map(s=>s.name),
    externalLinks:(m.streaming||[]).map(s=>({site:s.name,url:s.url,type:'STREAMING'})),
    nextAiring:null,streamingEpisodes:[],coverMedium:'',updatedAt:null,authors:[],relations:[],recommendations:[]};
}
async function jikanList(type,search){
  const kind=type==='MANGA'?'manga':'anime';
  const url=search?`${JIKAN}/${kind}?q=${encodeURIComponent(search)}&limit=24&sfw=true`
                  :`${JIKAN}/top/${kind}?limit=24`;
  const r=await fetch(url);if(!r.ok)throw new Error('jikan '+r.status);
  const j=await r.json();return (j.data||[]).map(m=>normJikan(m,type));
}

window.API={
  async list(opts){
    const key='list:'+JSON.stringify(opts);
    const hit=cacheGet(key);if(hit)return hit;
    try{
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
      cacheSet(key,out);return out;
    }catch(e){
      Store.logError('AniList list failed, Jikan fallback: '+e.message);
      const out=await jikanList(opts.type||'ANIME',opts.search);
      cacheSet(key,out);return out;
    }
  },
  async detail(id){
    const key='detail:'+id;const hit=cacheGet(key);if(hit)return hit;
    if(String(id).startsWith('mal-')){
      const mal=String(id).slice(4);
      for(const kind of['anime','manga']){
        try{const r=await fetch(`${JIKAN}/${kind}/${mal}/full`);if(r.ok){const j=await r.json();
          const out=normJikan(j.data,kind==='manga'?'MANGA':'ANIME');cacheSet(key,out);return out;}}catch(e){}
      }
      throw new Error('not found');
    }
    const d=await gql(DETAIL_Q,{id:Number(id)});
    const out=norm(d.Media);cacheSet(key,out);return out;
  },
  async airing(days){
    const from=Math.floor(Date.now()/1000),to=from+(days||7)*86400;
    const key='airing:'+Math.floor(from/3600);const hit=cacheGet(key);if(hit)return hit;
    const d=await gql(AIRING_Q,{from,to});
    const out=d.Page.airingSchedules.map(s=>({episode:s.episode,airingAt:s.airingAt,media:norm(s.media)}))
      .filter(s=>s.media&&s.media.type==='ANIME');
    cacheSet(key,out);return out;
  },
  async recentAiring(days){
    const to=Math.floor(Date.now()/1000),from=to-(days||3)*86400;
    const key='recentAiring:'+Math.floor(to/3600);const hit=cacheGet(key);if(hit)return hit;
    const d=await gql(AIRING_Q,{from,to});
    const out=d.Page.airingSchedules.map(s=>({episode:s.episode,airingAt:s.airingAt,media:norm(s.media)}))
      .filter(s=>s.media&&s.media.type==='ANIME')
      .sort((a,b)=>b.airingAt-a.airingAt);
    cacheSet(key,out);return out;
  },
  clearCache(){cache={};localStorage.removeItem(CACHE_KEY);}
};
})();
