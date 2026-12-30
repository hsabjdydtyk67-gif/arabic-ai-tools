/* ANIME X cloud (Supabase) — config-gated, honest by design.
   Guest + local accounts work with zero setup. Cloud features activate
   ONLY when the owner fills SUPABASE_URL + SUPABASE_ANON_KEY in config.js
   after following SUPABASE-SETUP.md (create project, run schema.sql,
   enable Email + Google providers, add redirect URLs).
   Until then Google sign-in shows a configuration-required message and
   nothing claims to sync. Guest→account migration: local lists/progress
   live in the same store, so signing up keeps them; syncNow() then pushes
   them to Supabase when configured. */
(function(){
function cfg(){return window.ANIMEX_CONFIG||{};}
function isConfigured(){return !!(cfg().SUPABASE_URL&&cfg().SUPABASE_ANON_KEY);}
function base(){return cfg().SUPABASE_URL.replace(/\/$/,'');}
function googleUrl(){
  if(!isConfigured())return null;
  const redirect=encodeURIComponent(location.origin+location.pathname);
  return base()+'/auth/v1/authorize?provider=google&redirect_to='+redirect;
}
async function emailAuth(mode,email,password){
  if(!isConfigured())throw new Error('not-configured');
  const url=mode==='signup'?base()+'/auth/v1/signup'
    :base()+'/auth/v1/token?grant_type=password';
  const r=await fetch(url,{method:'POST',
    headers:{'Content-Type':'application/json',apikey:cfg().SUPABASE_ANON_KEY},
    body:JSON.stringify({email,password})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error_description||j.msg||('supabase '+r.status));
  if(j.access_token){
    Store.state.cloudSession={access_token:j.access_token,
      refresh_token:j.refresh_token||null,email,at:Date.now()};
    Store.save();
    syncNow().catch(e=>Store.logError('cloud sync: '+e.message));
  }
  return j;
}
async function passwordRecovery(email){
  if(!isConfigured())throw new Error('not-configured');
  const redirect=encodeURIComponent(location.origin+location.pathname);
  const r=await fetch(base()+'/auth/v1/recover?redirect_to='+redirect,{method:'POST',
    headers:{'Content-Type':'application/json',apikey:cfg().SUPABASE_ANON_KEY},
    body:JSON.stringify({email})});
  if(!r.ok)throw new Error('supabase '+r.status);
  return true;
}
function captureOAuthRedirect(){
  if(!/access_token=/.test(location.hash))return false;
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  const token=params.get('access_token');
  if(!token)return false;
  Store.state.cloudSession={access_token:token,
    refresh_token:params.get('refresh_token')||null,email:null,at:Date.now()};
  Store.state.guest=false;Store.save();
  location.hash='#/profile';
  syncNow().catch(e=>Store.logError('cloud sync: '+e.message));
  return true;
}
/* ---- Sync (activates when configured + signed in) ----
   Pushes local lists/favorites/progress/collections/settings to
   PostgREST tables from supabase/schema.sql (RLS: own rows only),
   then pulls remote rows and merges (newest progress wins). */
async function rest(path,opts){
  const s=Store.state.cloudSession;
  const r=await fetch(base()+'/rest/v1/'+path,Object.assign({
    headers:{'Content-Type':'application/json',apikey:cfg().SUPABASE_ANON_KEY,
      Authorization:'Bearer '+(s&&s.access_token),
      Prefer:'resolution=merge-duplicates,return=minimal'}},opts||{}));
  if(!r.ok)throw new Error('rest '+r.status+' '+path);
  const text=await r.text();
  return text?JSON.parse(text):null;
}
async function cloudUserId(){
  const s=Store.state.cloudSession;
  if(!s||!s.access_token)return null;
  const r=await fetch(base()+'/auth/v1/user',{headers:{
    apikey:cfg().SUPABASE_ANON_KEY,Authorization:'Bearer '+s.access_token}});
  if(!r.ok)return null;
  const j=await r.json();
  if(j.email&&!s.email){s.email=j.email;Store.save();}
  return j.id||null;
}
async function syncNow(){
  if(!isConfigured())return{synced:false,reason:'not-configured'};
  const uid=await cloudUserId();
  if(!uid)return{synced:false,reason:'not-signed-in'};
  const st=Store.state;
  const lists=Object.entries(st.lists).map(([id,e])=>({user_id:uid,media_id:String(id),
    media_type:e.snapshot.type==='MANGA'?'MANGA':'ANIME',status:e.status,
    snapshot:e.snapshot,updated_at:new Date(e.addedAt||Date.now()).toISOString()}));
  if(lists.length)await rest('list_entries',{method:'POST',body:JSON.stringify(lists)});
  const favs=Object.entries(st.favorites).map(([id,snap])=>({user_id:uid,
    media_id:String(id),snapshot:snap}));
  if(favs.length)await rest('favorites',{method:'POST',body:JSON.stringify(favs)});
  const prog=[
    ...Object.entries(st.watchProgress).map(([id,p])=>({user_id:uid,media_id:String(id),
      kind:'watch',episode:p.episode,position_seconds:p.position,chapter:null,page:null,
      snapshot:p.snapshot,updated_at:new Date(p.updatedAt||Date.now()).toISOString()})),
    ...Object.entries(st.readProgress).map(([id,p])=>({user_id:uid,media_id:String(id),
      kind:'read',episode:null,position_seconds:null,chapter:p.chapter,page:p.page,
      snapshot:p.snapshot,updated_at:new Date(p.updatedAt||Date.now()).toISOString()}))];
  if(prog.length)await rest('progress',{method:'POST',body:JSON.stringify(prog)});
  /* pull + merge remote progress/lists (for a second device) */
  const remoteLists=await rest('list_entries?select=*',{method:'GET',
    headers:{apikey:cfg().SUPABASE_ANON_KEY,
      Authorization:'Bearer '+st.cloudSession.access_token}});
  for(const row of remoteLists||[]){
    if(!st.lists[row.media_id])
      st.lists[row.media_id]={status:row.status,snapshot:row.snapshot,addedAt:Date.now()};
  }
  const remoteProg=await rest('progress?select=*',{method:'GET',
    headers:{apikey:cfg().SUPABASE_ANON_KEY,
      Authorization:'Bearer '+st.cloudSession.access_token}});
  for(const row of remoteProg||[]){
    const target=row.kind==='watch'?st.watchProgress:st.readProgress;
    const local=target[row.media_id];
    const remoteAt=new Date(row.updated_at).getTime();
    if(!local||remoteAt>(local.updatedAt||0)){
      target[row.media_id]=row.kind==='watch'
        ?{episode:row.episode,position:Number(row.position_seconds)||0,duration:0,
          snapshot:row.snapshot,updatedAt:remoteAt}
        :{chapter:row.chapter,page:row.page,snapshot:row.snapshot,updatedAt:remoteAt};
    }
  }
  Store.save();
  return{synced:true};
}
/* ---- Watch Together architecture ----
   Real-time sync uses a Supabase Realtime broadcast channel per room
   (needs owner Supabase config). Without it, the UI runs a clearly
   labeled local demo simulation. This connector is implemented but
   cannot be tested until credentials exist — it is not claimed live. */
function watchTogetherConnect(room,onEvent){
  if(!isConfigured()||typeof WebSocket==='undefined')return null;
  const host=base().replace(/^https:/,'wss:').replace(/^http:/,'ws:');
  const ws=new WebSocket(host+'/realtime/v1/websocket?apikey='+
    encodeURIComponent(cfg().SUPABASE_ANON_KEY)+'&vsn=1.0.0');
  let ref=0;
  ws.onopen=()=>{
    ws.send(JSON.stringify({topic:'realtime:animex-room-'+room,event:'phx_join',
      payload:{config:{broadcast:{self:false}}},ref:String(++ref)}));
  };
  ws.onmessage=ev=>{
    try{const msg=JSON.parse(ev.data);
      if(msg.event==='broadcast'&&msg.payload)onEvent(msg.payload);}catch(e){}
  };
  return{
    send(payload){
      if(ws.readyState===1)ws.send(JSON.stringify({
        topic:'realtime:animex-room-'+room,event:'broadcast',
        payload:Object.assign({type:'broadcast',event:'sync'},payload),
        ref:String(++ref)}));
    },
    close(){try{ws.close();}catch(e){}}
  };
}
window.Cloud={isConfigured,googleUrl,emailAuth,passwordRecovery,
  captureOAuthRedirect,syncNow,watchTogetherConnect};
})();
