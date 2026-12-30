/* RECAP X STUDIO — anime metadata (Kitsu live, no key required) */
(function(){
"use strict";
const BASE=(window.RECAPX_CONFIG&&window.RECAPX_CONFIG.kitsuBase)||"https://kitsu.io/api/edge";
const cache=new Map();
async function get(path){
  if(cache.has(path))return cache.get(path);
  const r=await fetch(BASE+path,{headers:{Accept:"application/vnd.api+json"}});
  if(!r.ok)throw new Error("Kitsu HTTP "+r.status);
  const j=await r.json();cache.set(path,j);return j;
}
function mapAnime(item,included){
  const a=item.attributes||{};
  const genres=[];
  if(included&&item.relationships&&item.relationships.categories&&item.relationships.categories.data){
    item.relationships.categories.data.forEach(ref=>{const c=included.find(x=>x.type==="categories"&&x.id===ref.id);if(c&&c.attributes)genres.push(c.attributes.title)});
  }
  return{
    id:item.id,slug:a.slug||"",
    title:(a.titles&&(a.titles.en||a.titles.en_jp))||a.canonicalTitle||"بدون عنوان",
    titleJp:(a.titles&&(a.titles.ja_jp||a.titles.en_jp))||"",
    synopsis:a.synopsis||a.description||"",
    poster:(a.posterImage&&(a.posterImage.large||a.posterImage.medium||a.posterImage.original))||"",
    cover:(a.coverImage&&(a.coverImage.large||a.coverImage.original))||"",
    year:a.startDate?a.startDate.slice(0,4):"",
    rating:a.averageRating?Math.round(parseFloat(a.averageRating))/10:null,
    episodesCount:a.episodeCount||null,
    episodeLength:a.episodeLength||null,
    status:a.status||"",subtype:a.subtype||"",
    ageRating:a.ageRating||"",genres,
    youtubeId:a.youtubeVideoId||""
  };
}
async function searchAnime(q,limit){
  const j=await get("/anime?filter[text]="+encodeURIComponent(q)+"&page[limit]="+(limit||12)+"&include=categories");
  return (j.data||[]).map(d=>mapAnime(d,j.included));
}
async function trending(limit){
  const j=await get("/trending/anime?limit="+(limit||12));
  return (j.data||[]).map(d=>mapAnime(d,j.included));
}
async function animeDetails(id){
  const j=await get("/anime/"+id+"?include=categories,characters.character,productions.company");
  const anime=mapAnime(j.data,j.included);
  const chars=[],studios=[];
  (j.included||[]).forEach(x=>{
    if(x.type==="characters"&&x.attributes)chars.push({name:x.attributes.canonicalName||(x.attributes.names&&x.attributes.names.en)||"",image:(x.attributes.image&&x.attributes.image.original)||""});
    if(x.type==="companies"&&x.attributes)studios.push(x.attributes.name);
  });
  anime.characters=chars.filter(c=>c.name).slice(0,24);
  anime.studios=[...new Set(studios)].slice(0,4);
  return anime;
}
async function episodes(animeId,limit){
  try{
    const j=await get("/anime/"+animeId+"/episodes?page[limit]="+(limit||50)+"&sort=number");
    return (j.data||[]).map(e=>({number:e.attributes.number,title:e.attributes.canonicalTitle||"",synopsis:e.attributes.synopsis||"",airdate:e.attributes.airdate||"",length:e.attributes.length||null,thumbnail:(e.attributes.thumbnail&&e.attributes.thumbnail.original)||""}));
  }catch(e){return[]}
}
async function health(){
  const t0=performance.now();
  try{await fetch(BASE+"/anime?page[limit]=1",{headers:{Accept:"application/vnd.api+json"}});return{ok:true,ms:Math.round(performance.now()-t0)}}
  catch(e){return{ok:false,ms:Math.round(performance.now()-t0)}}
}
RX.api={searchAnime,trending,animeDetails,episodes,health};
})();
