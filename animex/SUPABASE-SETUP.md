# ANIME X — Simple setup guide (for the owner, no coding)

ANIME X already works for guests with **zero setup**: browsing, search,
trailers, free public-domain classics, local accounts, lists and progress.

Only **Google sign-in + cloud sync + real watch-together** need your own
free Supabase project. Follow these numbered steps once (~10 minutes).

## Part 1 — Create the free Supabase project

1. Open https://supabase.com and click **Start your project**.
2. Sign in with GitHub or email.
3. Click **New project**.
4. Name: `animex`. Choose a database password (save it somewhere safe).
   Region: choose the closest to you. Click **Create new project**.
5. Wait ~2 minutes until the project finishes setting up.

## Part 2 — Create the database tables

6. In the left menu click **SQL Editor**.
7. Click **New query**.
8. Open the file `supabase/schema.sql` from this project, copy **all** of
   it, and paste it into the editor.
9. Click **Run**. You should see “Success”.

## Part 3 — Turn on Email + Google sign-in

10. In the left menu click **Authentication**, then **Providers**.
11. **Email** is on by default — leave it on.
12. Click **Google** and turn it **On**. It asks for a Google
    **Client ID** and **Client Secret** — get them in Part 4, then paste
    them here and click **Save**.

## Part 4 — Get Google Client ID + Secret (free)

13. Open https://console.cloud.google.com and sign in with your Google
    account.
14. Top bar → project dropdown → **New Project** → name `ANIME X` →
    **Create**, then select it.
15. Left menu → **APIs & Services** → **OAuth consent screen**.
    Choose **External**, click **Create**. App name: `ANIME X`, your email
    in both email fields, then **Save and Continue** through the steps.
16. Left menu → **APIs & Services** → **Credentials** →
    **+ Create Credentials** → **OAuth client ID**.
17. Application type: **Web application**. Name: `ANIME X Web`.
18. Under **Authorized redirect URIs** click **+ Add URI** and paste the
    callback URL shown on the Supabase Google provider page (Part 3,
    step 12). It looks like:
    `https://YOURPROJECT.supabase.co/auth/v1/callback`
19. Click **Create**. Copy the **Client ID** and **Client Secret**.
20. Go back to Supabase (Part 3, step 12), paste both, click **Save**.

## Part 5 — Tell Supabase your app address

21. In Supabase: **Authentication** → **URL Configuration**.
22. **Site URL**: paste
    `https://hsabjdydtyk67-gif.github.io/arabic-ai-tools/animex/`
23. Under **Redirect URLs** click **Add URL** and paste the same address.
24. Click **Save**.

## Part 6 — Connect ANIME X (paste 2 values)

25. In Supabase: **Project Settings** (gear icon) → **API**.
26. Copy **Project URL** and the **anon public** key.
    ⚠️ Never copy the `service_role` key into the app.
27. Open `config.js` in this project and paste:
    ```js
    SUPABASE_URL: "https://YOURPROJECT.supabase.co",
    SUPABASE_ANON_KEY: "eyJ...your anon key...",
    ```
28. Publish the updated `config.js` (ask Muse to redeploy, or push it to
    the `animex/` folder of the GitHub repo yourself).

Done. “Sign in with Google”, email cloud accounts, sync of lists /
progress / favorites / collections / settings, and real watch-together
rooms now work. Guest data migrates into the account automatically.

---

# Licensed streaming provider (real anime episodes in-app)

This is separate from Supabase and **cannot be automated**: streaming
real anime legally requires a licensing agreement with a provider
(e.g. a regional distributor / aggregator) that permits in-app playback
through its official API/SDK/embed.

1. Sign the agreement and get your API key / SDK credentials.
2. In `config.js`, add one entry to `PROVIDERS` (example is in the file).
3. Ask Muse to implement + test that provider's official integration
   in `js/providers.js`. Only after a real episode plays is it marked
   integrated. Until then ANIME X honestly shows legal provider links,
   official trailers, and the free public-domain classics.
