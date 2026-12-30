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
    /* v3 */ parental:'off',notifSeasons:true,notifChapters:true},
  admin:{featuredIds:[],announcement:'',hiddenGenres:[],providers:[]},
  searchHistory:[],guest:false,cloudSession:null,
  favCharacters:{},recentlyViewed:[],feedback:[],watchTogether:null,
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
    pushHist('watch',media);save();
  },
  saveRead(media,chapter,page){
    state.readProgress[media.id]={chapter,page,snapshot:snap(media),updatedAt:Date.now()};
    pushHist('read',media);save();
  },
  toggleFavCharacter(c){
    if(state.favCharacters[c.id])delete state.favCharacters[c.id];
    else state.favCharacters[c.id]={id:c.id,name:c.name,image:c.image||'',role:c.role||'',at:Date.now()};
    save();return !!state.favCharacters[c.id];
  },
  pushViewed(media){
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
  logError(msg){state.errors.unshift({msg:String(msg).slice(0,300),at:Date.now()});state.errors=state.errors.slice(0,50);save();}
};
function snap(m){return{id:m.id,type:m.type,title:m.title,cover:m.cover,coverMedium:m.coverMedium||'',banner:m.banner,score:m.score,year:m.year,genres:m.genres,status:m.status,episodes:m.episodes,chapters:m.chapters,format:m.format,country:m.country,ageRating:m.ageRating||null,classic:m.classic||null};}
function pushHist(kind,m){
  state.history=state.history.filter(h=>!(h.kind===kind&&h.id===m.id));
  state.history.unshift({kind,id:m.id,title:(m.title&&(m.title.english||m.title.romaji))||'',at:Date.now()});
  state.history=state.history.slice(0,60);
}
window.addEventListener('error',e=>{try{Store.logError(e.message);}catch(_){}});
})();
