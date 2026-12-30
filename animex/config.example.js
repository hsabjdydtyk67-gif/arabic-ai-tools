/* ANIME X owner configuration template.
   Copy to config.js and fill in OWNER credentials to enable cloud features
   and authorized streaming providers.
   NEVER put a Supabase service-role key or any server secret here —
   public anon/client keys only. */
window.ANIMEX_CONFIG = {
  SUPABASE_URL: "",        // e.g. https://YOURPROJECT.supabase.co
  SUPABASE_ANON_KEY: "",   // public anon key (RLS protects data)

  /* Authorized streaming providers.
     Add an entry ONLY for a service you hold a licensing agreement /
     API key for that permits in-app playback. ANIME X never scrapes
     unauthorized sources and never fakes episode URLs: with no provider
     configured, "Watch" shows legal external provider links instead.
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
