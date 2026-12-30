/* ANIME X streaming provider architecture.
   LEGAL ONLY: in-app playback happens only when an AUTHORIZED provider,
   configured by the owner in config.js (PROVIDERS) with their own licensing
   agreement / API key, actually returns a playable source for the episode.
   No pirate scraping, no fake episode URLs. A provider is NOT "integrated"
   until its playback has been tested with real credentials.
   Provider entry shape (config.js):
     { id:'my-provider', name:'My Licensed Provider',
       type:'api'|'sdk'|'embed', enabled:true,
       apiKey:'',            // owner key (public/client key only, never secret)
       baseUrl:'https://provider.example/api',
       resolvePath:'/playback/{anilistId}/{episode}' }  // for type 'api'
   For type 'api', resolvePlayback GETs baseUrl+resolvePath with header
   'X-Api-Key: <apiKey>' and expects JSON:
     { src, type:'mp4'|'hls'|'embed', label?, subtitles?:[{lang,label,src}],
       audioTracks?:[{lang,label}], qualities?:[{label,src}],
       intro?:{start,end}, outro?:{start,end} }
   'sdk'/'embed' providers need their official SDK/embed code added by the
   owner in resolveWithProvider() below — until then they return null. */
(function(){
const TEST_STREAM='https://media.w3.org/2010/05/sintel/trailer.mp4';
function configured(){
  const list=(window.ANIMEX_CONFIG&&window.ANIMEX_CONFIG.PROVIDERS)||[];
  return list.filter(p=>p&&p.id&&p.enabled!==false);
}
function testSource(){
  return {src:TEST_STREAM,type:'mp4',provider:'test',test:true,
    label:'TEST — Sintel trailer (Blender Foundation, CC-BY)',
    subtitles:[
      {lang:'ar',label:'العربية (تجريبي)',demo:true},
      {lang:'en',label:'English (demo)',demo:true},
      {lang:'fr',label:'Français (démo)',demo:true}],
    audioTracks:null,qualities:null,intro:null,outro:null};
}
async function resolveWithProvider(p,media,episode){
  if(p.type==='api'&&p.baseUrl&&p.resolvePath){
    const path=p.resolvePath
      .replace('{anilistId}',encodeURIComponent(media.id))
      .replace('{episode}',encodeURIComponent(episode));
    const r=await fetch(p.baseUrl.replace(/\/$/,'')+path,{
      headers:Object.assign({'Accept':'application/json'},
        p.apiKey?{'X-Api-Key':p.apiKey}:{})});
    if(!r.ok)return null;
    const j=await r.json();
    if(!j||!j.src)return null;
    return {src:j.src,type:j.type||'mp4',provider:p.id,test:false,
      label:j.label||p.name,subtitles:j.subtitles||null,
      audioTracks:j.audioTracks||null,qualities:j.qualities||null,
      intro:j.intro||null,outro:j.outro||null};
  }
  /* 'sdk' / 'embed': owner adds the provider's OFFICIAL SDK or permitted
     embed integration here, using their licensed account. Returning null
     keeps the app honest until that integration exists and is tested. */
  return null;
}
/* Returns a playable source object, or null when no authorized provider
   can play this episode in-app. Never fabricates a URL. */
/* Provider fallback chain: providers are tried in config order; a
   failing/unavailable provider falls through to the next authorized one. */
async function resolvePlayback(media,episode){
  for(const p of configured()){
    try{
      const src=await resolveWithProvider(p,media,episode);
      if(src)return src;
    }catch(e){Store.logError('Provider '+p.id+' resolve failed: '+e.message);}
  }
  return null;
}
/* v4 availability status — honest, per title:
   'full'     playable in-app (public-domain classic, or a configured
              licensed provider — provider presence is necessary but the
              per-episode resolve still decides actual playback)
   'trailer'  official trailer embed only
   'metadata' metadata + external legal links only
   'none'     not currently available */
/* Official YouTube episode embeds: only URLs that AniList/Kitsu metadata
   itself lists (streamingEpisodes / externalLinks) pointing at YouTube.
   Embedded via youtube-nocookie inside the app; never scraped. */
function youtubeIdFromUrl(url){
  const s=String(url||'');
  const m=s.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m?m[1]:null;
}
function officialEmbeds(m){
  if(!m)return [];
  const out=[];const seen=new Set();
  const push=(url,site,title,episode)=>{
    const id=youtubeIdFromUrl(url);
    if(!id||seen.has(id))return;
    if(m.trailer&&m.trailer.youtubeId===id)return; /* trailer ≠ episode */
    seen.add(id);
    out.push({youtubeId:id,site:site||'YouTube',title:title||'',
      episode:episode||null,url:'https://www.youtube.com/watch?v='+id});
  };
  for(const e of (m.streamingEpisodes||[])){
    const match=String(e.title||'').match(/episode\s*(\d+)/i)||String(e.title||'').match(/(\d+)\s*$/);
    push(e.url,e.site,e.title,match?Number(match[1]):null);
  }
  for(const l of (m.externalLinks||[])){
    if(/youtube/i.test(l.site||'')||youtubeIdFromUrl(l.url))
      push(l.url,l.site,l.site,null);
  }
  return out.sort((a,b)=>(a.episode||9999)-(b.episode||9999));
}
function availability(m){
  if(!m)return 'none';
  if(m.classic)return 'full';
  if(m.type==='ANIME'&&configured().length)return 'full';
  if(officialEmbeds(m).length)return 'embed';
  if(m.trailer&&m.trailer.youtubeId)return 'trailer';
  if((m.externalLinks||[]).length||m.description)return 'metadata';
  return 'none';
}
/* Language/region availability is only claimed from provider data.
   Returns nulls when no authorized provider declares tracks. */
function languageAvailability(m){
  const provs=configured();
  const audio=[...new Set(provs.flatMap(p=>p.audioLanguages||[]))];
  const subs=[...new Set(provs.flatMap(p=>p.subtitleLanguages||[]))];
  const regions=[...new Set(provs.flatMap(p=>p.regions||[]))];
  return {audio:audio.length?audio:null,subtitles:subs.length?subs:null,
          regions:regions.length?regions:null,
          arabicDub:audio.includes('ar'),arabicSub:subs.includes('ar')};
}
window.Providers={configured,resolvePlayback,testSource,TEST_STREAM,availability,languageAvailability,officialEmbeds,youtubeIdFromUrl};
})();
