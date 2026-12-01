# Bill Splitter

A Next.js app that splits a bill and tip evenly between people. Log in with email and password to save splits and see them later on the History page. Data is stored in Supabase.

## Features

- Enter the bill amount, choose a tip (or type a custom percent), and set the number of people.
- All math is done in whole cents, so the shares always add up to the exact total. When the total can't be divided evenly, a few people pay one cent more and the app says so.
- The moon/sun button switches between light and dark mode. The app follows your computer's setting until you pick one, then remembers your choice.
- **Log in** (`/login`): email and password, no email confirmation.
- **Save to history**: saves the current split, with an optional note.
- **History** (`/history`): your saved splits, newest first. You can delete one. Each user only ever sees their own splits.

## Run it on your computer

1. Install packages: `npm install`
2. Set up Supabase (once):
   - Create a Supabase project.
   - In **SQL Editor**, run everything in [`supabase/schema.sql`](supabase/schema.sql). It creates the `splits` table and its row-level security rules.
   - In **Authentication → Sign In / Providers → Email**, turn off **Confirm email**.
3. Copy `.env.example` to `.env.local` and paste in your **Project URL** and **publishable key** from the Supabase project overview.
4. Start the app: `npm run dev`, then open http://localhost:3000.

## Deploy on Vercel

Import the GitHub repo into Vercel (framework: Next.js) and add the same two environment variables, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, in the project's settings. If you add or change them after a deploy, redeploy.

## About the keys

The Supabase URL and publishable key are meant to be public: they are built into the page every visitor downloads. The data is protected by row-level security in the database, which only lets a signed-in user read, save, or delete their own rows. `.env.local` is still kept out of Git. Never use the **secret** (service role) key in this app: it skips those rules.
