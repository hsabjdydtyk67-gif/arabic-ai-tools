/* ANIME X cloud auth (Supabase) — config-gated.
   Works only when the owner sets SUPABASE_URL + SUPABASE_ANON_KEY in
   config.js, runs supabase/schema.sql, and enables Email + Google providers
   in Supabase Auth. Until then the app uses local accounts / guest mode and
   never claims cloud sync. Guest→account migration: local lists/progress
   live in the same store, so signing up keeps them (see authSheet). */
(function(){
function cfg(){return window.ANIMEX_CONFIG||{};}
function isConfigured(){return !!(cfg().SUPABASE_URL&&cfg().SUPABASE_ANON_KEY);}
function googleUrl(){
  if(!isConfigured())return null;
  const redirect=encodeURIComponent(location.origin+location.pathname);
  return cfg().SUPABASE_URL.replace(/\/$/,'')+
    '/auth/v1/authorize?provider=google&redirect_to='+redirect;
}
async function emailAuth(mode,email,password){
  if(!isConfigured())throw new Error('not-configured');
  const base=cfg().SUPABASE_URL.replace(/\/$/,'');
  const url=mode==='signup'?base+'/auth/v1/signup'
    :base+'/auth/v1/token?grant_type=password';
  const r=await fetch(url,{method:'POST',
    headers:{'Content-Type':'application/json',apikey:cfg().SUPABASE_ANON_KEY},
    body:JSON.stringify({email,password})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error_description||j.msg||('supabase '+r.status));
  if(j.access_token){
    Store.state.cloudSession={access_token:j.access_token,
      refresh_token:j.refresh_token||null,email,at:Date.now()};
    Store.save();
  }
  return j;
}
/* Handle Supabase OAuth redirect (#access_token=...&...) without breaking
   the hash router: capture the session, then route to profile. */
function captureOAuthRedirect(){
  if(!/access_token=/.test(location.hash))return false;
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  const token=params.get('access_token');
  if(!token)return false;
  Store.state.cloudSession={access_token:token,
    refresh_token:params.get('refresh_token')||null,email:null,at:Date.now()};
  Store.state.guest=false;Store.save();
  location.hash='#/profile';
  return true;
}
window.Cloud={isConfigured,googleUrl,emailAuth,captureOAuthRedirect};
})();
