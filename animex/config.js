/* ANIME X configuration — everything that CAN work without an account
   is pre-configured below and works automatically for guests.
   Only two things need the owner's own credentials (see the simple
   step-by-step guides in SUPABASE-SETUP.md and README.md):
     1. Supabase (Google/email cloud accounts + sync + watch-together)
     2. A licensed streaming provider (real anime episodes in-app)
   NEVER put a Supabase service-role key or any server secret here —
   public anon/client keys only. */
window.ANIMEX_CONFIG = {
  /* ---- Free metadata APIs (no key, already working) ---- */
  ANILIST_URL: "https://graphql.anilist.co",   // primary metadata
  KITSU_URL: "https://kitsu.io/api/edge",      // verified fallback
  JIKAN_URL: "https://api.jikan.moe/v4",       // last fallback
  ARCHIVE_URL: "https://archive.org",          // public-domain classics
  TRAILER_EMBED_HOST: "https://www.youtube-nocookie.com", // official trailers

  /* ---- Owner credentials (fill after SUPABASE-SETUP.md) ---- */
  SUPABASE_URL: "",        // e.g. https://YOURPROJECT.supabase.co
  SUPABASE_ANON_KEY: "",   // public anon key (RLS protects data)

  /* Authorized streaming providers.
     Add an entry ONLY for a service you hold a licensing agreement /
     API key for that permits in-app playback. ANIME X never scrapes
     unauthorized sources and never fakes episode URLs: with no provider
     configured, "Watch" shows legal external provider links, the
     official trailer, and the free public-domain classics instead.
     type 'api'  : ANIME X GETs baseUrl+resolvePath (see js/providers.js
                   for the expected JSON response) with X-Api-Key header.
     type 'sdk'  : owner's official SDK integration goes in js/providers.js.
     type 'embed': owner's permitted embed integration goes in js/providers.js.
     A provider counts as integrated only after playback is tested. */
  PROVIDERS: [
    // { id: "my-provider", name: "My Licensed Provider", type: "api",
    //   enabled: true, apiKey: "", baseUrl: "https://provider.example/api",
    //   resolvePath: "/playback/{anilistId}/{episode}" }
  ]
};
