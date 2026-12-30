/* ANIME X — Free Legal Classics library (public domain / CC0, playable in-app).
   Curated catalog: every item verified 2026-12-30 against archive.org —
   metadata licenseurl is a public-domain mark/CC0, MP4 answers HTTP 206
   (range streaming), thumbnail answers 200. 41 titles (was 6 in v4.0).
   Dynamic search: archive.org advancedsearch restricted to pre-1964
   animation with a public-domain licenseurl; each result's metadata is
   re-verified (license + MP4 file + year) before it is listed. Modern
   titles mislabeled as public domain by uploaders are excluded by the
   year restriction. Attribution: Internet Archive + original studios.
   These are classics, NOT modern anime episodes, and are labeled as such. */
(function(){
const DL='https://archive.org/download/';
const IMG='https://archive.org/services/img/';
const CATEGORIES=['anime','superman','popeye','betty','fleischer','silent','casper','woody','features','classic'];
function item(identifier,file,title,year,category,duration,license,desc){
  return{
    id:'classic-'+identifier,source:'archive',type:'ANIME',format:'MOVIE',
    status:'FINISHED',country:null,
    title:{romaji:title,english:title,native:''},
    cover:IMG+identifier,coverMedium:IMG+identifier,banner:IMG+identifier,
    score:null,year,season:null,episodes:1,chapters:null,duration:duration||null,
    genres:['Classic','Animation'],description:desc||
      (title+' ('+(year||'')+'). Public-domain classic animation, legally playable inside ANIME X via Internet Archive.'),
    studios:[],externalLinks:[{site:'Internet Archive',
      url:'https://archive.org/details/'+identifier,type:'INFO'}],
    nextAiring:null,streamingEpisodes:[],trailer:null,ageRating:'G',
    updatedAt:null,authors:[],characters:[],relations:[],recommendations:[],
    classic:{identifier,file,license,category:category||'classic',
      src:DL+identifier+'/'+encodeURIComponent(file)}
  };
}
/* [identifier, file, title, year, category, durationMin, license] */
const CURATED=[["hanawa-hekonai-meito-no-maki-1917","Hanawa Hekonai meitô no maki (1917).mp4","Hanawa Hekonai — Namakura Gatana (1917)",1917,"anime",4,"https://creativecommons.org/publicdomain/mark/1.0/"],["Princess_Iron_Fan_1941_divx5_denoised","Princess_Iron_Fan_1941_divx5_denoised_512kb.mp4","Princess Iron Fan (1941)",1941,"anime",75,"http://creativecommons.org/licenses/publicdomain/"],["destruction_inc","destruction_inc_512kb.mp4","Superman: Destruction Inc.",1942,"superman",8,"http://creativecommons.org/licenses/publicdomain/"],["showdown","showdown_512kb.mp4","Superman: Showdown",1942,"superman",8,"http://creativecommons.org/licenses/publicdomain/"],["mummy_strikes","mummy_strikes_512kb.mp4","Superman: The Mummy Strikes",1943,"superman",8,"http://creativecommons.org/licenses/publicdomain/"],["billion_dollar_limited","billion_dollar_limited_512kb.mp4","Superman: Billion Dollar Limited",1942,"superman",9,"http://creativecommons.org/licenses/publicdomain/"],["superman-electronic-earthquake","electronic_earthquake.mp4","Superman - Electronic Earthquake",1942,"superman",9,"http://creativecommons.org/publicdomain/zero/1.0/"],["superman_bulleteers","bulleteers.mp4","Superman: The Bulleteers",1942,"superman",8,"http://creativecommons.org/publicdomain/zero/1.0/"],["the-arctic-giant-1942","The Arctic Giant (1942).mp4","The Arctic Giant (1942)",1942,"superman",9,"https://creativecommons.org/publicdomain/mark/1.0/"],["popeye-the-sailor-1933_202405","Popeye the Sailor (1933).mp4","Popeye the Sailor (1933)",1933,"popeye",8,"https://creativecommons.org/publicdomain/mark/1.0/"],["Popeye_meetsSinbadtheSailor","Popeye_meetsSinbadtheSailor_512kb.mp4","Popeye the Sailor meets Sinbad the Sailor",1936,"popeye",16,"http://creativecommons.org/licenses/publicdomain/"],["little_sweepea","little_sweepea_512kb.mp4","Little Swee' Pea",1936,"popeye",7,"http://creativecommons.org/licenses/publicdomain/"],["im_in_the_army_now","im_in_the_army_now_512kb.mp4","I'm in the Army Now",1936,"popeye",6,"http://creativecommons.org/licenses/publicdomain/"],["Popeye_ThePanelessWindowWasher","Popeye_ThePanelessWindowWasher_512kb.mp4","Popeye: The Paneless Window Washer",1937,"popeye",6,"http://creativecommons.org/licenses/publicdomain/"],["spree_lunch","spree_lunch_512kb.mp4","Spree Lunch",1957,"popeye",6,"http://creativecommons.org/licenses/publicdomain/"],["Popeye_Nearlyweds","Popeye_Nearlyweds_512kb.mp4","Popeye the Sailor: Nearlyweds",1956,"popeye",6,"http://creativecommons.org/licenses/publicdomain/"],["shuteye_popeye","shuteye_popeye_512kb.mp4","Shuteye Popeye",1952,"popeye",6,"http://creativecommons.org/licenses/publicdomain/"],["BettyBoopDizzyRedRidingHood1931","DizzyRedRidingHood_mpeg4_512kb.mp4","Betty Boop: Dizzy Red Riding Hood",1931,"betty",6,"http://creativecommons.org/publicdomain/zero/1.0/"],["bb_snow_white","bb_snow_white_512kb.mp4","Betty Boop: Snow White",1933,"betty",7,"http://creativecommons.org/licenses/publicdomain/"],["bb_minnie_the_moocher","bb_minnie_the_moocher_512kb.mp4","Betty Boop: Minnie The Moocher",1932,"betty",8,"http://creativecommons.org/licenses/publicdomain/"],["bb_and_grampy","bb_and_grampy_512kb.mp4","Betty Boop And Grampy",1935,"betty",7,"http://creativecommons.org/licenses/publicdomain/"],["bb_rise_to_fame","bb_rise_to_fame_512kb.mp4","Betty Boop's Rise To Fame",1934,"betty",9,"http://creativecommons.org/licenses/publicdomain/"],["bb_poor_cinderella","bb_poor_cinderella_512kb.mp4","Betty Boop: Poor Cinderella (1934)",1934,"betty",10,"http://creativecommons.org/licenses/publicdomain/"],["bb_big_boss","bb_big_boss_512kb.mp4","Betty Boop's Big Boss",1933,"betty",6,"http://creativecommons.org/licenses/publicdomain/"],["GulliversTravels720p_652","GulliversTravels_512kb.mp4","Gulliver's Travels",1939,"features",73,"http://creativecommons.org/publicdomain/zero/1.0/"],["SOLDIER","SOLDIER_64k.mp4","The Brave Tin Soldier",1934,"fleischer",7,"http://creativecommons.org/licenses/publicdomain/"],["Christmas_Comes_But_Once_A_Year_1936","Christmas_Comes_But_Once_A_Year_1936_512kb.mp4","Christmas Comes But Once A Year",1936,"fleischer",9,"http://creativecommons.org/licenses/publicdomain/"],["RudolphTheRed-nosedReindeer1948","RudolphTheRed-nosedReindeer1948_512kb.mp4","Rudolph The Red-Nosed Reindeer (1948)",1948,"fleischer",8,"http://creativecommons.org/publicdomain/mark/1.0/"],["Sita_Sings_the_Blues","Sita_Sings_the_Blues_small.mp4","Sita Sings the Blues",2008,"features",82,"http://creativecommons.org/publicdomain/zero/1.0/"],["FelixTheCat-FelineFollies1919","FelixTheCat-1919-FelineFollies_512kb.mp4","Felix the Cat - Feline Follies (1919)",1919,"silent",4,"http://creativecommons.org/licenses/publicdomain/"],["Felix_BoldKingCole","Felix_BoldKingCole_512kb.mp4","Felix the Cat in Bold King Cole",1936,"silent",7,"http://creativecommons.org/licenses/publicdomain/"],["Felix_NeptuneNonsense","Felix_NeptuneNonsense_512kb.mp4","Felix the Cat in Neptune Nonsense",1936,"silent",7,"http://creativecommons.org/licenses/publicdomain/"],["FelixTheCat-FelixSavesTheDay1922","FelixTheCat-1922-FelixSavesTheDay_512kb.mp4","Felix the Cat - Felix Saves the Day (1922)",1922,"silent",7,"http://creativecommons.org/licenses/publicdomain/"],["SteamboatWillie","Steamboat Willie.mp4","Steamboat Willie",1928,"silent",7,"http://creativecommons.org/publicdomain/mark/1.0/"],["TheFriendlyGhost","TheFriendlyGhost_512kb.mp4","The Friendly Ghost",1945,"casper",9,"http://creativecommons.org/licenses/publicdomain/"],["CasperPigABoo1952","Casper Pig-A-Boo - 1952.mp4","Casper: Pig-A-Boo",1952,"casper",6,"http://creativecommons.org/publicdomain/mark/1.0/"],["caspers-spree-under-the-sea-1950","Casper's Spree Under the Sea (1950).mp4","Casper's Spree Under the Sea (1950)",1950,"casper",8,"https://creativecommons.org/publicdomain/mark/1.0/"],["pantry-panic","Pantry Panic (1941).mp4","Pantry Panic (1941)",1941,"woody",7,"https://creativecommons.org/publicdomain/mark/1.0/"],["ScrubMeMamaWithABoogieBeat","ScrubMeMamaWithABoogieBeat_512kb.mp4","Scrub Me Mama With A Boogie Beat",1941,"woody",7,"http://creativecommons.org/licenses/publicdomain/"],["A_Bosko_Cartoon_Collection_1930-1932","04_Bosko_Shipwrecked_1931_512kb.mp4","Bosko Shipwrecked (1931)",1931,"silent",5,"http://creativecommons.org/licenses/publicdomain/"],["bugs-bunny-all-this-and-rabbit-stew","BUGS BUNNY - ALL THIS AND RABBIT STEW-CgNjXeU5OTk.mp4","Bugs Bunny - All This and Rabbit Stew",1941,"classic",7,"http://creativecommons.org/publicdomain/mark/1.0/"]];
const CLASSICS=CURATED.map(r=>item(r[0],r[1],r[2],r[3],r[4],r[5],r[6]));
const registry=new Map(CLASSICS.map(c=>[c.id,c]));
/* Persist dynamically discovered classics so detail/continue-watching
   keep working after reload. */
try{
  const saved=JSON.parse(localStorage.getItem('animex_classics_dyn')||'[]');
  for(const r of saved){
    if(!registry.has('classic-'+r[0]))
      registry.set('classic-'+r[0],item(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]));
  }
}catch(e){}
function register(media){
  registry.set(media.id,media);
  try{
    const dyn=[...registry.values()].filter(c=>!CLASSICS.some(x=>x.id===c.id))
      .slice(-60).map(c=>[c.classic.identifier,c.classic.file,c.title.english,
        c.year,c.classic.category,c.duration,c.classic.license,c.description]);
    localStorage.setItem('animex_classics_dyn',JSON.stringify(dyn));
  }catch(e){}
  return media;
}
function byId(id){return registry.get(id)||null;}
function searchLocal(query,category,sort){
  const q=String(query||'').trim().toLowerCase();
  let out=CLASSICS.filter(c=>
    (!category||category==='all'||c.classic.category===category)&&
    (!q||c.title.english.toLowerCase().includes(q)||
      c.classic.category.includes(q)||String(c.year||'').includes(q)));
  if(sort==='year_asc')out=[...out].sort((a,b)=>(a.year||9999)-(b.year||9999));
  else if(sort==='year_desc')out=[...out].sort((a,b)=>(b.year||0)-(a.year||0));
  else if(sort==='title')out=[...out].sort((a,b)=>a.title.english.localeCompare(b.title.english));
  return out; /* 'popular' = curated order */
}
function pickMp4(files){
  const mp4s=(files||[]).filter(f=>/\.mp4$/i.test(f.name||''));
  mp4s.sort((a,b)=>{
    const score=f=>{
      const n=(f.name||'').toLowerCase();let s=Number(f.size||0);
      if(/512kb/.test(n))s*=0.5;
      if(/trailer|sample|preview/.test(n))s*=10;
      return s;};
    return score(a)-score(b);});
  return mp4s[0]||null;
}
const isPdLicense=u=>/publicdomain|licenses\/publicdomain/i.test(String(u||''));
/* Dynamic archive.org discovery with per-item metadata verification. */
async function searchArchive(query){
  const terms=String(query||'cartoon').replace(/[^\w\s-]/g,' ').trim()||'cartoon';
  const cacheKey='animex_archive_'+terms.toLowerCase();
  try{
    const hit=JSON.parse(localStorage.getItem(cacheKey)||'null');
    if(hit&&Date.now()-hit.at<86400000)
      return hit.rows.map(r=>register(item(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7])));
  }catch(e){}
  const q='('+terms+') AND mediatype:movies AND licenseurl:(*publicdomain*)'+
    ' AND date:[1910-01-01 TO 1963-12-31]';
  const params=new URLSearchParams({q,rows:'24',output:'json'});
  ['identifier','title','date','licenseurl','downloads'].forEach(f=>params.append('fl[]',f));
  params.append('sort[]','downloads desc');
  const r=await fetch('https://archive.org/advancedsearch.php?'+params.toString());
  if(!r.ok)throw new Error('archive.org '+r.status);
  const docs=((await r.json()).response||{}).docs||[];
  const out=[];
  for(const doc of docs.slice(0,14)){
    if(out.length>=10)break;
    if(registry.has('classic-'+doc.identifier))continue;
    if(!isPdLicense(doc.licenseurl))continue;
    const year=Number(String(doc.date||'').slice(0,4));
    if(!year||year>1963)continue;
    try{
      const mr=await fetch('https://archive.org/metadata/'+encodeURIComponent(doc.identifier));
      if(!mr.ok)continue;
      const meta=await mr.json();
      const md=meta.metadata||{};
      if(!isPdLicense(md.licenseurl))continue;
      const myear=Number(String(md.date||'').slice(0,4))||year;
      if(myear>1963)continue;
      const f=pickMp4(meta.files);
      if(!f)continue;
      const dur=f.length?Math.max(1,Math.round(Number(f.length)/60)):null;
      const desc=String(md.description||'').replace(/<[^>]+>/g,' ').slice(0,400)||undefined;
      out.push(register(item(doc.identifier,f.name,
        String(md.title||doc.title||doc.identifier),myear,'classic',dur,md.licenseurl,desc)));
    }catch(e){/* skip unverifiable item */}
  }
  try{
    localStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),
      rows:out.map(c=>[c.classic.identifier,c.classic.file,c.title.english,c.year,
        c.classic.category,c.duration,c.classic.license,c.description])}));
  }catch(e){}
  return out;
}
function sourceFor(media,extra){
  const c=media&&media.classic?media:byId(media&&media.id);
  if(!c)return null;
  return Object.assign({src:c.classic.src,type:'mp4',provider:'archive.org',test:false,
    label:'\u25B6 '+I18N.t('classics_badge')+' \u2014 Internet Archive',
    subtitles:null,audioTracks:null,qualities:null,intro:null,outro:null},extra||{});
}
/* Multiple servers/qualities: every MP4 file archive.org holds for this
   public-domain item, largest last. Cached per identifier. */
const sourcesCache={};
async function sources(media){
  const c=media&&media.classic?media:byId(media&&media.id);
  if(!c)return[];
  const id=c.classic.identifier;
  if(sourcesCache[id])return sourcesCache[id];
  try{
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),6000);
    const r=await fetch('https://archive.org/metadata/'+encodeURIComponent(id),{signal:ctrl.signal});
    clearTimeout(timer);
    if(!r.ok)throw new Error(r.status);
    const meta=await r.json();
    const mp4s=(meta.files||[]).filter(f=>/\.mp4$/i.test(f.name||'')&&!/trailer|sample|preview/i.test(f.name));
    const seen=new Set();const out=[];
    mp4s.sort((a,b)=>Number(a.size||0)-Number(b.size||0)).forEach(f=>{
      const src=DL+id+'/'+encodeURIComponent(f.name);
      if(seen.has(src))return;seen.add(src);
      const mb=f.size?Math.round(Number(f.size)/1048576*10)/10:null;
      const tag=/512kb/i.test(f.name)?'512kb':(/64kb/i.test(f.name)?'64kb':(mb?mb+' MB':'MP4'));
      out.push({label:'archive.org · '+tag+(mb?' ('+mb+' MB)':''),src});
    });
    sourcesCache[id]=out.length>1?out:[];
    return sourcesCache[id];
  }catch(e){return[]}
}
async function richSource(media){
  const extra={};
  const qs=await sources(media);
  if(qs.length)extra.qualities=qs;
  if(window.Downloads){
    const url=await Downloads.blobUrl(media);
    if(url){extra.src=url;extra.label='⬇️ '+I18N.t('offline_badge')+' · '+I18N.t('classics_badge');}
  }
  return sourceFor(media,extra);
}
/* Play in the premium player; next/prev moves within the given playlist
   (defaults to the whole curated library). Resume/continue-watching are
   handled by the player + Store.watchProgress. */
async function play(media,playlist){
  const list=(playlist&&playlist.length?playlist:CLASSICS).filter(c=>c&&c.classic);
  const idx=Math.max(0,list.findIndex(c=>c.id===media.id));
  const titles={};list.forEach((c,i)=>{titles[i+1]=UI.title(c);});
  Player.openPlayer(list[idx],idx+1,await richSource(list[idx]),{
    total:list.length,epTitles:titles,
    resolveMedia:async ep=>{
      const c=list[ep-1];if(!c)return null;
      return{media:c,source:await richSource(c)};
    }});
}
window.Classics={list:CLASSICS,categories:CATEGORIES,byId,sourceFor,sources,play,
  searchLocal,searchArchive,register};
})();
