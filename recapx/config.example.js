/* Copy to config.js. Public values only — no secret keys in frontend code. */
window.RECAPX_CONFIG = {
  version: "1.0.0",
  kitsuBase: "https://kitsu.io/api/edge",
  supabaseUrl: "",        // e.g. https://YOURPROJECT.supabase.co
  supabaseAnonKey: "",    // anon public key only, with RLS enabled
  ffmpegServerUrl: ""     // optional render server base URL
};
