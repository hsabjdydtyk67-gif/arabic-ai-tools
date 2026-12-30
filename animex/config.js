/* ANIME X configuration template.
   Copy to config.js and fill in OWNER credentials to enable cloud features.
   NEVER put a Supabase service-role key or any secret here — anon key only. */
window.ANIMEX_CONFIG = {
  SUPABASE_URL: "",        // e.g. https://YOURPROJECT.supabase.co
  SUPABASE_ANON_KEY: "",   // public anon key (RLS protects data)
  /* Licensed streaming/manga providers (require your own agreements/keys):
     Add provider entries only for services you are authorized to use. */
  PROVIDERS: [
    // { name: "Example Licensed Provider", type: "streaming", apiKey: "", baseUrl: "" }
  ]
};
