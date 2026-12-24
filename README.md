# Patchbook

Audio patch documentation by campus, venue and event. Served with GitHub Pages; data and sign-in are in Supabase.

**This repo is public. It holds code only. Never commit patch sheets or the seed file.**

## Setup (once)
1. Supabase > SQL Editor: paste `setup.sql`, change `you@example.com` to your email, Run.
2. Supabase > Authentication > Users > Add user: your email and a password (tick Auto Confirm).
3. Supabase > Authentication > Sign In / Providers: turn off "Allow new users to sign up".
4. GitHub > Settings > Pages: Deploy from a branch, `main`, `/ (root)`.
5. Open the site, sign in, and choose `patchbook-seed.json`.

## Adding an engineer
1. Add the user in Authentication > Users.
2. Add their email (lower case) to the `members` table.

To remove someone, delete their `members` row.

## What syncs
Special Music and Stage Box Labels. The patch sheets are read only for now. Column order is per browser.
Earlier versions of every edit are kept in the `history` table.

## Changing the app
Edit `src/`, then run `python3 build_web.py` inside `src/`. `sync.js` is edited directly.
