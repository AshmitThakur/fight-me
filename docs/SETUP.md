# From your laptop to the internet

Do these in order. Every step works without the next one.

## 1. An AI key (5 minutes)

1. Copy `.env.example` to a new file called `.env.local`.
2. Get a key at https://aistudio.google.com/apikey, in a **new** project, and paste it after `GEMINI_API_KEY=`.
3. Run `npm run doctor`. It checks everything on this page and tells you how to fix what is wrong. TO DO is fine for now, FAIL is not.
4. Run `npm run dev`, type a topic, and watch your first map.

`GROQ_API_KEY` from https://console.groq.com/keys is the backup for when Gemini is busy. It allows less text per minute, so it can rescue single steps but not make whole maps by itself.

Never put a key in the code, in a chat or on GitHub. `.env.local` is ignored by git.

## 2. The database (10 minutes)

Without it, maps are gone when the server stops.

**This is done.** The database was made on Vercel (project `fight-me`, Storage), on the free plan and in Washington, where Vercel runs the site. Vercel fills in `SUPABASE_URL` and `SUPABASE_SECRET_KEY` for the real site by itself. The SQL files have been run. For your laptop, copy the same two values from Supabase, Project Settings, API Keys. It is the same database, so a map you make on your laptop is also on the site.

To start over with a new one:

1. Make a project at https://supabase.com.
2. Open the SQL Editor. Paste all of `supabase/migrations/001_init.sql` and press Run. Then do the same with `002_functions.sql`. The order matters.
3. In Project Settings, API Keys, copy the project URL and a **secret** key into `.env.local` as `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
4. Run `npm run doctor` again. "Connected" means the tables are right.
5. Restart `npm run dev` and make a map. Stop the server, start it again, and open the same address. The map should still be there.

## 3. Measure the AI (1 hour, worth it)

1. Run `npm run label` and sort all 100 posts. It saves after every key, so you can stop and go on later. 30 of them are quietly kept aside.
2. Run `npm run eval`. It tests the other 70 and shows where you and the AI disagree. Improve the prompts and run it again, as often as you like.
3. When you are done with the prompts, run `npm run eval -- --final`. That is the 30, and it works only once. If the AI is too busy to finish, that doesn't count.
4. The About page shows both scores.

## 4. Put it online (10 minutes)

It is online already: https://fight-me-seven.vercel.app. Every push to `main` on GitHub runs all tests and puts the new version online by itself.

1. On https://vercel.com, open the project `fight-me`, then Settings, then Environment Variables. The database is already there. Add `GEMINI_API_KEY`, and `GROQ_API_KEY` as the backup.
2. Keys only count from the next version on. So open Deployments, and choose Redeploy on the newest one.
3. Open `/posts?topic=tipping` on the live site. Bluesky answered on the first day. If it ever says it isn't working, make an app password on Bluesky and add `BLUESKY_HANDLE` and `BLUESKY_APP_PASSWORD`.
4. On your laptop, run `npm run make-maps -- 10`. It fills the database, so the first visitors get maps at once.

**Before an interview, open the Supabase dashboard.** Free projects are paused after about a week with little activity, and you have to press Resume yourself. The site keeps working without the database, but the saved maps are gone until then. The free plan allows two active projects, and PrepPilot may already use one.
