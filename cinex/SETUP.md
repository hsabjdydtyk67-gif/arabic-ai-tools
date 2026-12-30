# CINEX — Owner setup (simple steps)

Everything works now as guest/local. These optional links unlock cloud features.
Never paste secret keys in chat; only public/anon keys go in `config.js`.

## 1) Supabase — Google sign-in, cloud sync, real community/party (free)
1. Open https://supabase.com and create a free account + new project.
2. In the project: SQL Editor → paste all of `supabase/schema.sql` → Run.
3. Authentication → Providers → enable Email and Google.
4. For Google: create OAuth credentials at https://console.cloud.google.com/apis/credentials
   and paste Client ID/Secret into Supabase Google provider settings.
5. Authentication → URL Configuration: add redirect URL
   `https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/cinex/`
6. Project Settings → API: copy Project URL + anon public key into `config.js`
   (`SUPABASE_URL`, `SUPABASE_ANON_KEY`), then redeploy that file. Send me the two
   public values and I will wire + redeploy for you.

## 2) TMDB — richer movies metadata (free key)
1. Register at https://www.themoviedb.org/signup
2. Settings → API → request an API key.
3. Put it in `config.js` as `TMDB_API_KEY`, redeploy.

## 3) Licensed video provider — real episodes/movies in-app
Options: Cloudflare Stream https://www.cloudflare.com/products/cloudflare-stream/ or
Mux https://www.mux.com . You need content rights + a provider account.
1. Create the provider account and upload/ingest only content you have rights to.
2. Build a small backend endpoint that returns a short-lived signed playback session
   `{src,type:'hls',qualities:[],subtitles:[],audioTracks:[]}` (contract in js/video-provider.js).
3. Set `VIDEO_PROVIDER.endpoint` in `config.js` to that backend URL. Secret keys stay on the backend.

## 4) Payments (Premium/Family)
Create a merchant account with an approved gateway (e.g. Stripe https://stripe.com),
then connect checkout on your backend. Do not enable real payment before that.
