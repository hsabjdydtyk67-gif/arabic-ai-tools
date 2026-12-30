window.API=(()=>{
const cache=new Map();
async function getJSON(url,ttl=30*60e3){
 const c=cache.get(url);if(c&&Date.now()-c.at<ttl)return c.data;
 let last;for(let i=0;i<3;i++){try{const r=await fetch(url);if(!r.ok)throw new Error(r.status);const d=await r.json();cache.set(url,{at:Date.now(),data:d});return d}catch(e){last=e;await new Promise(r=>setTimeout(r,600*(i+1)))}}
 throw last;
}
const strip=h=>String(h||'').replace(/<[^>]+>/g,'').trim();
function tvItem(sh,kind){
 if(!sh||!sh.id)return null;
 const it={id:'tv-'+sh.id,rawId:sh.id,source:'tvmaze',kind:kind||'series',title:sh.name,
  poster:sh.image?sh.image.medium:'',backdrop:sh.image?sh.image.original:'',
  year:sh.premiered?+sh.premiered.slice(0,4):null,rating:sh.rating&&sh.rating.average?sh.rating.average:null,
  genres:sh.genres||[],summary:strip(sh.summary),language:sh.language||'',
  country:sh.network&&sh.network.country?sh.network.country.name:(sh.webChannel&&sh.webChannel.country?sh.webChannel.country.name:''),
  runtime:sh.averageRuntime||sh.runtime||null,status:sh.status||'',type:sh.type||'',
  external:sh.officialSite||sh.url||'',availability:'metadata'};
 Store.cacheItem(it);return it;
}
function kitsuItem(d){
 const a=d.attributes||{};const it={id:'kt-'+d.id,rawId:d.id,source:'kitsu',kind:'anime',
  title:(a.titles&&(a.titles.en||a.titles.en_jp))||a.canonicalTitle||'Anime',
  poster:a.posterImage?a.posterImage.medium:'',backdrop:a.coverImage?a.coverImage.original:(a.posterImage?a.posterImage.original:''),
  year:a.startDate?+a.startDate.slice(0,4):null,rating:a.averageRating?+(a.averageRating/10).toFixed(1):null,
  genres:[],summary:a.synopsis||'',language:'Japanese',country:'Japan',runtime:a.episodeLength||null,
  status:a.status||'',episodes:a.episodeCount||null,ageRating:a.ageRating||'',
  trailerYt:a.youtubeVideoId||'',external:'https://kitsu.io/anime/'+(a.slug||d.id),
  availability:a.youtubeVideoId?'trailer':'metadata'};
 Store.cacheItem(it);return it;
}
/* Public-domain playable catalog. Every item verified 2026-12-30 on archive.org:
   public-domain/CC0 license in metadata + MP4 file present. */
const DL='https://archive.org/download/',IMG='https://archive.org/services/img/';
const CURATED=[
["his_girl_friday","his_girl_friday_512kb.mp4","His Girl Friday",1940,"Comedy",92],
["Detour","Detour_512kb.mp4","Detour",1945,"Thriller",68],
["GulliversTravels720p_652","GulliversTravels_512kb.mp4","Gulliver's Travels",1939,"Animation",73],
["Sita_Sings_the_Blues","Sita_Sings_the_Blues_small.mp4","Sita Sings the Blues",2008,"Animation",82],
["Princess_Iron_Fan_1941_divx5_denoised","Princess_Iron_Fan_1941_divx5_denoised_512kb.mp4","Princess Iron Fan",1941,"Animation",75],
["hanawa-hekonai-meito-no-maki-1917","Hanawa Hekonai meitô no maki (1917).mp4","Namakura Gatana (early anime)",1917,"Animation",4],
["destruction_inc","destruction_inc_512kb.mp4","Superman: Destruction Inc.",1942,"Animation",8],
["popeye-the-sailor-1933_202405","Popeye the Sailor (1933).mp4","Popeye the Sailor",1933,"Animation",8],
["bb_snow_white","bb_snow_white_512kb.mp4","Betty Boop: Snow White",1933,"Animation",7],
["SteamboatWillie","Steamboat Willie.mp4","Steamboat Willie",1928,"Animation",7],
["TheFriendlyGhost","TheFriendlyGhost_512kb.mp4","Casper: The Friendly Ghost",1945,"Kids",9],
["pantry-panic","Pantry Panic (1941).mp4","Woody Woodpecker: Pantry Panic",1941,"Kids",7]];
function classicItem(c){
 const it={id:'ar-'+c[0],rawId:c[0],source:'archive',kind:'movie',title:c[2],poster:IMG+c[0],backdrop:IMG+c[0],
  year:c[3],rating:null,genres:[c[4]],summary:'Public-domain classic, legally playable inside CINEX. Source: Internet Archive.',
  language:'English',country:'',runtime:c[5],status:'Released',external:'https://archive.org/details/'+c[0],
  availability:'playable',playable:{src:DL+c[0]+'/'+encodeURIComponent(c[1]),provider:'archive.org'}};
 Store.cacheItem(it);return it;
}
const classics=()=>CURATED.map(classicItem);
async function tvShows(page){const d=await getJSON('https://api.tvmaze.com/shows?page='+(page||0));return d.filter(s=>s.image&&s.rating&&s.rating.average).sort((a,b)=>b.rating.average-a.rating.average).map(s=>tvItem(s))}
async function tvSearch(q){const d=await getJSON('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q));return d.map(x=>tvItem(x.show)).filter(Boolean)}
async function tvDetail(id){
 const d=await getJSON('https://api.tvmaze.com/shows/'+id+'?embed[]=cast&embed[]=episodes&embed[]=crew');
 const it=tvItem(d);it.cast=((d._embedded&&d._embedded.cast)||[]).slice(0,14).map(c=>({name:c.person.name,character:c.character?c.character.name:'',img:c.person.image?c.person.image.medium:''}));
 const crew=(d._embedded&&d._embedded.crew)||[];
 it.director=(crew.find(c=>/director/i.test(c.type))||{}).person?.name||'';
 it.writer=(crew.find(c=>/writer|creator/i.test(c.type))||{}).person?.name||'';
 it.episodeList=((d._embedded&&d._embedded.episodes)||[]).map(e=>({season:e.season,number:e.number,name:e.name,summary:strip(e.summary),runtime:e.runtime,airdate:e.airdate,img:e.image?e.image.medium:''}));
 Store.cacheItem(it);return it;
}
async function schedule(date){const d=await getJSON('https://api.tvmaze.com/schedule?country=US&date='+date);return d.slice(0,40).map(e=>({show:tvItem(e.show),epName:e.name,season:e.season,number:e.number,airtime:e.airtime,airdate:e.airdate}))}
async function kitsu(path){const d=await getJSON('https://kitsu.io/api/edge/'+path);return (d.data||[]).map(kitsuItem)}
const animeTrending=()=>kitsu('trending/anime?limit=20');
const animePopular=()=>kitsu('anime?sort=-userCount&page[limit]=20');
const animeSearch=q=>kitsu('anime?filter[text]='+encodeURIComponent(q)+'&page[limit]=20');
async function kitsuDetail(id){const d=await getJSON('https://kitsu.io/api/edge/anime/'+id);return kitsuItem(d.data)}
/* TMDB adapter: activates only with owner API key in config.js */
async function tmdbMovies(){
 const key=(window.CINEX_CONFIG||{}).TMDB_API_KEY;if(!key)return null;
 const d=await getJSON('https://api.themoviedb.org/3/movie/popular?api_key='+encodeURIComponent(key));
 return (d.results||[]).map(m=>{const it={id:'tm-'+m.id,rawId:m.id,source:'tmdb',kind:'movie',title:m.title,
  poster:m.poster_path?'https://image.tmdb.org/t/p/w342'+m.poster_path:'',backdrop:m.backdrop_path?'https://image.tmdb.org/t/p/w780'+m.backdrop_path:'',
  year:m.release_date?+m.release_date.slice(0,4):null,rating:m.vote_average||null,genres:[],summary:m.overview||'',
  language:m.original_language||'',country:'',runtime:null,status:'Released',external:'https://www.themoviedb.org/movie/'+m.id,availability:'metadata'};
  Store.cacheItem(it);return it});
}
return{tvShows,tvSearch,tvDetail,schedule,animeTrending,animePopular,animeSearch,kitsuDetail,classics,tmdbMovies,getJSON};
})();
