# My Virtual Wardrobe — starter project

A mobile-first cream-and-brown wardrobe website. This first stage includes the interface, private email/password authentication, cloud photo uploads, and a user-isolated wardrobe using Supabase.

## Important
- The website is not live on the internet yet.
- Login and cloud saving stay disabled until you connect your own Supabase project.
- AI try-on is not implemented in this first stage. It will need a secure server-side AI integration; never paste an AI provider secret into `config.js` or browser JavaScript.
- Supabase free-tier quotas and retention rules can change. Review the provider's current terms before uploading personal photos.

## Step 1 — Create your private backend
1. Create a project at https://supabase.com/ and keep its database password private.
2. In the Supabase dashboard, open **SQL Editor**.
3. Paste and run the contents of `supabase/schema.sql`.
4. Open **Project Settings → API**. Copy the Project URL and the `anon` / publishable client key.
5. Open `config.js` and replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY`.
   - Never use the `service_role` key in this website.
6. In **Authentication → URL Configuration**, add your eventual website URL to the allowed redirect URLs. For local testing, add `http://localhost:8000/**`.
7. In **Authentication → Providers → Email**, keep email/password enabled. For real use, keep email confirmation enabled.

## Step 2 — Preview locally
You need Python installed. In this folder, run:
```bash
python -m http.server 8000
```
Then open http://localhost:8000 in your browser. Do not double-click `index.html`; use the local server.

## Step 3 — Publish
You can publish the static front end with GitHub Pages:
1. Create a private GitHub repository for the source code.
2. Upload these project files.
3. Enable GitHub Pages in the repository settings.
4. Add the published URL to Supabase Authentication's allowed redirect URLs.

Note: a public GitHub Pages website means the front-end code is publicly readable. That is expected; privacy comes from Supabase authentication, row-level security, and the private storage bucket. Never put secret keys in front-end files.

## Current features
- Mobile-first cream/brown layout
- Sign up, sign in, sign out
- Private clothing image storage
- Add, filter and remove wardrobe items
- Each account can access only its own records and photos

## Next stage
Add:
1. A private full-body model-photo upload and management screen.
2. Outfit selection (choose one or more wardrobe items).
3. A server-side Edge Function that calls a chosen virtual try-on model/API.
4. Private storage for generated results, with per-user access policies.

Before enabling AI, compare the provider's image retention, model-training, deletion and regional-processing terms. Do not promise unlimited free generation; AI services commonly impose quotas or charges.
