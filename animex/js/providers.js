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
async function resolvePlayback(media,episode){
  for(const p of configured()){
    try{
      const src=await resolveWithProvider(p,media,episode);
      if(src)return src;
    }catch(e){Store.logError('Provider '+p.id+' resolve failed: '+e.message);}
  }
  return null;
}
window.Providers={configured,resolvePlayback,testSource,TEST_STREAM};
})();
