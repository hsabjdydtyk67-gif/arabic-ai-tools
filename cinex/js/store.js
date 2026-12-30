window.Store=(()=>{
const KEY='cinex_v1';
const def={lang:'ar',user:null,profiles:[{id:'p1',name:'ضيف',avatar:'C',kids:false}],activeProfile:'p1',
lib:{watchlist:[],favorites:[],watched:[],progress:{},ratings:{},reviews:[],collections:[]},
posts:[],comments:[],follows:[],reports:[],blocked:[],notifications:[],searchHistory:[],
settings:{notif:true,quality:'auto',subLang:'ar',audioLang:'original',autoplay:true,kidsPin:'',parental:false},
downloads:[],party:null,adminContent:[],featured:[],announcements:[],role:'user',itemsCache:{}};
let s;try{s=Object.assign({},def,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){s=def}
s.lib=Object.assign({},def.lib,s.lib);s.settings=Object.assign({},def.settings,s.settings);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const t=k=>(window.I18N[s.lang]||window.I18N.ar)[k]||k;
return{get s(){return s},save,t,
 cacheItem(it){if(it&&it.id){s.itemsCache[it.id]=it;const ks=Object.keys(s.itemsCache);if(ks.length>300)delete s.itemsCache[ks[0]];save()}},
 toggle(list,id){const a=s.lib[list];const i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);save();return i<0},
 notify(text){s.notifications.unshift({id:Date.now()+Math.random(),text,at:Date.now(),read:false});save()}};
})();
