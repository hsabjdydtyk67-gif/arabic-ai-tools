/* ANIME X store — local state (auth, lists, progress, collections, settings).
   Cloud sync via Supabase requires owner credentials in config.js; until then
   everything is local-only and labeled as such in the UI. */
(function(){
const KEY='animex_state_v1';
const defaults={
  users:[],session:null,
  lists:{},            // mediaId -> {status, snapshot, addedAt}
  favorites:{},        // mediaId -> snapshot
  watchProgress:{},    // mediaId -> {episode, position, duration, snapshot, updatedAt}
  readProgress:{},     // mediaId -> {chapter, page, snapshot, updatedAt}
  bookmarks:{},        // mediaId -> {chapter,page}
  collections:[],      // {id,name,items:[mediaId]}
  history:[],          // {kind,id,title,at}
  settings:{spoiler:true,autoNext:true,subLang:'ar',subSize:100,subColor:'#ffffff',subBg:'rgba(0,0,0,.65)',subPos:90,readerMode:'vertical',readerDark:true,notif:false,
    /* v2 streaming settings */
    quality:'auto',audioLang:'ja',autoSkipIntro:false,rememberPos:true,defaultSpeed:1,
    theme:'dark',accent:'purple',density:'comfortable',dataSaver:false,
    brightness:100,volume:100,notifEpisodes:true,notifNews:false,textSize:100,readerDir:'rtl',readerBrightness:100,
    /* v3 */ parental:'off',notifSeasons:true,notifChapters:true,subOffset:0,privacyHistory:true},
  admin:{featuredIds:[],announcement:'',hiddenGenres:[],providers:[]},
  searchHistory:[],guest:false,cloudSession:null,
  favCharacters:{},recentlyViewed:[],feedback:[],watchTogether:null,lastSeason:{},
  userRatings:{},comments:{},activityDays:[],
  profiles:[{id:'default',name:'Guest',avatar:'👤',pinHash:null}],activeProfile:'default',profileData:{},
  errors:[]
};
let state;
try{state=Object.assign(JSON.parse(JSON.stringify(defaults)),JSON.parse(localStorage.getItem(KEY)||'{}'));}
catch(e){state=JSON.parse(JSON.stringify(defaults));}
state.settings=Object.assign({},defaults.settings,state.settings||{});
state.admin=Object.assign({},defaults.admin,state.admin||{});
if(!Array.isArray(state.searchHistory))state.searchHistory=[];
if(state.guest===undefined)state.guest=false;
if(!state.favCharacters)state.favCharacters={};
if(!Array.isArray(state.recentlyViewed))state.recentlyViewed=[];
if(!Array.isArray(state.feedback))state.feedback=[];
if(!state.lastSeason)state.lastSeason={};
if(!state.userRatings)state.userRatings={};
if(!state.comments)state.comments={};
if(!Array.isArray(state.activityDays))state.activityDays=[];
if(!Array.isArray(state.profiles)||!state.profiles.length)state.profiles=[{id:'default',name:'Guest',avatar:'👤',pinHash:null}];
if(!state.activeProfile)state.activeProfile='default';
if(!state.profileData)state.profileData={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
async function hash(pw){
  if(crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('animex:'+pw));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=0;for(const c of pw)h=(h*31+c.charCodeAt(0))|0;return 'h'+h;
}
window.Store={
  get state(){return state},save,
  user(){return state.users.find(u=>u.email===state.session)||null},
  async signup(name,email,pw){
    email=email.trim().toLowerCase();
    if(!name.trim()||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||pw.length<6)throw new Error('invalid');
    if(state.users.some(u=>u.email===email))throw new Error('exists');
    const user={name:name.trim(),email,pass:await hash(pw),avatar:'🦊',role:state.users.length===0?'admin':'user',createdAt:Date.now()};
    state.users.push(user);state.session=email;save();return user;
  },
  async login(email,pw){
    email=email.trim().toLowerCase();
    const u=state.users.find(x=>x.email===email);
    if(!u||u.pass!==await hash(pw))throw new Error('bad');
    state.session=email;save();return u;
  },
  logout(){state.session=null;save();},
  resetCode(email){
    email=email.trim().toLowerCase();
    const u=state.users.find(x=>x.email===email);if(!u)throw new Error('nouser');
    u.reset=String(Math.floor(100000+Math.random()*900000));save();return u.reset;
  },
  async resetPassword(email,code,newPw){
    email=email.trim().toLowerCase();
    const u=state.users.find(x=>x.email===email);
    if(!u||!u.reset||u.reset!==code||newPw.length<6)throw new Error('badcode');
    u.pass=await hash(newPw);delete u.reset;save();
  },
  setAvatar(a){const u=this.user();if(u){u.avatar=a;save();}},
  setList(media,status){
    if(!status)delete state.lists[media.id];
    else state.lists[media.id]={status,snapshot:snap(media),addedAt:Date.now()};
    save();
  },
  listStatus(id){return state.lists[id]?state.lists[id].status:null},
  toggleFav(media){
    if(state.favorites[media.id])delete state.favorites[media.id];
    else state.favorites[media.id]=snap(media);
    save();return !!state.favorites[media.id];
  },
  saveWatch(media,episode,position,duration){
    state.watchProgress[media.id]={episode,position,duration,snapshot:snap(media),updatedAt:Date.now()};
    pushHist('watch',media);this.touchActivity();save();
  },
  saveRead(media,chapter,page){
    state.readProgress[media.id]={chapter,page,snapshot:snap(media),updatedAt:Date.now()};
    pushHist('read',media);this.touchActivity();save();
  },
  toggleFavCharacter(c){
    if(state.favCharacters[c.id])delete state.favCharacters[c.id];
    else state.favCharacters[c.id]={id:c.id,name:c.name,image:c.image||'',role:c.role||'',at:Date.now()};
    save();return !!state.favCharacters[c.id];
  },
  pushViewed(media){
    if(state.settings.privacyHistory===false)return;
    const s=snap(media);
    state.recentlyViewed=[s,...state.recentlyViewed.filter(x=>x.id!==s.id)].slice(0,24);
    save();
  },
  addFeedback(entry){
    state.feedback.unshift(Object.assign({at:Date.now()},entry));
    state.feedback=state.feedback.slice(0,100);save();
  },
  addSearch(q){q=(q||'').trim();if(!q)return;
    state.searchHistory=[q,...state.searchHistory.filter(x=>x!==q)].slice(0,12);save();},
  /* --- v4 local profiles: separate history/preferences per profile.
     Active profile's slices live at top level; switching snapshots them. --- */
  profile(){return state.profiles.find(x=>x.id===state.activeProfile)||state.profiles[0];},
  _slices:['lists','favorites','watchProgress','readProgress','bookmarks','collections','history','settings','searchHistory','favCharacters','recentlyViewed','lastSeason','userRatings','comments','activityDays'],
  _snapshot(){const o={};for(const k of this._slices)o[k]=JSON.parse(JSON.stringify(state[k]));return o;},
  async createProfile(name,avatar,pin){
    name=(name||'').trim();if(!name||state.profiles.length>=6)throw new Error('invalid');
    const prof={id:'p'+Date.now(),name,avatar:avatar||'🦊',pinHash:pin?await hash('pin:'+pin):null};
    state.profiles.push(prof);save();return prof;},
  async switchProfile(id,pin){
    const prof=state.profiles.find(x=>x.id===id);if(!prof)throw new Error('nouser');
    if(prof.pinHash&&prof.pinHash!==await hash('pin:'+(pin||'')))throw new Error('badpin');
    state.profileData[state.activeProfile]=this._snapshot();
    state.activeProfile=id;
    const data=state.profileData[id];
    if(data)for(const k of this._slices)if(data[k]!==undefined)state[k]=JSON.parse(JSON.stringify(data[k]));
    else{for(const k of ['lists','favorites','watchProgress','readProgress','bookmarks','favCharacters','lastSeason','userRatings','comments'])state[k]={};
      for(const k of ['collections','history','searchHistory','recentlyViewed','activityDays'])state[k]=[];}
    state.settings=Object.assign({},defaults.settings,state.settings||{});
    save();return prof;},
  async setProfilePin(id,pin){
    const prof=state.profiles.find(x=>x.id===id);if(!prof)throw new Error('nouser');
    prof.pinHash=pin?await hash('pin:'+pin):null;save();},
  deleteProfile(id){
    if(id==='default'||id===state.activeProfile)return false;
    state.profiles=state.profiles.filter(x=>x.id!==id);delete state.profileData[id];save();return true;},
  exportLibrary(){
    return JSON.stringify({app:'ANIME X',version:'4.1.0',exportedAt:new Date().toISOString(),
      profile:this.profile().name,lists:state.lists,favorites:state.favorites,
      watchProgress:state.watchProgress,readProgress:state.readProgress,
      collections:state.collections,settings:state.settings,
      favCharacters:state.favCharacters},null,2);},
  importLibrary(json){
    const d=JSON.parse(json);
    if(!d||d.app!=='ANIME X')throw new Error('invalid');
    for(const k of ['lists','favorites','watchProgress','readProgress','collections','favCharacters'])
      if(d[k]!==undefined)state[k]=d[k];
    if(d.settings)state.settings=Object.assign({},defaults.settings,d.settings);
    save();},
  touchActivity(){
    const day=new Date().toISOString().slice(0,10);
    if(!state.activityDays.includes(day)){state.activityDays.push(day);
      state.activityDays=state.activityDays.slice(-365);}},
  streak(){
    const days=new Set(state.activityDays);let n=0;
    const d=new Date();
    if(!days.has(d.toISOString().slice(0,10)))d.setDate(d.getDate()-1);
    while(days.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1);}
    return n;},
  setUserRating(media,score,review){
    if(!score&&!review)delete state.userRatings[media.id];
    else state.userRatings[media.id]={score:score||null,review:review||'',
      snapshot:snap(media),at:Date.now()};
    this.touchActivity();save();},
  addComment(mediaId,text,episode){
    text=(text||'').trim();if(!text)return null;
    const c={id:'cm'+Date.now(),text:text.slice(0,500),
      episode:episode||null,at:Date.now(),
      author:(this.user()&&this.user().name)||this.profile().name||'Guest'};
    (state.comments[mediaId]=state.comments[mediaId]||[]).unshift(c);
    state.comments[mediaId]=state.comments[mediaId].slice(0,100);
    this.touchActivity();save();return c;},
  deleteComment(mediaId,id){
    if(state.comments[mediaId])
      state.comments[mediaId]=state.comments[mediaId].filter(c=>c.id!==id);
    save();},
  logError(msg){state.errors.unshift({msg:String(msg).slice(0,300),at:Date.now()});state.errors=state.errors.slice(0,50);save();}
};
function snap(m){return{id:m.id,type:m.type,title:m.title,cover:m.cover,coverMedium:m.coverMedium||'',banner:m.banner,score:m.score,year:m.year,genres:m.genres,status:m.status,episodes:m.episodes,chapters:m.chapters,format:m.format,country:m.country,ageRating:m.ageRating||null,classic:m.classic||null};}
function pushHist(kind,m){
  if(state.settings.privacyHistory===false)return;
  state.history=state.history.filter(h=>!(h.kind===kind&&h.id===m.id));
  state.history.unshift({kind,id:m.id,title:(m.title&&(m.title.english||m.title.romaji))||'',at:Date.now()});
  state.history=state.history.slice(0,60);
}
window.addEventListener('error',e=>{try{Store.logError(e.message);}catch(_){}});
})();
