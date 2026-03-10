# Poetry Share

A simple poetry sharing site built with Next.js, Tailwind CSS, and InstantDB. Users sign in with magic code (email) and can post poems. The home page lists all poems, newest first.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

   If you see lockfile or install errors, try a clean install: delete `node_modules` and `package-lock.json`, then run `npm install` again.

2. Copy `.env.example` to `.env.local` and set your InstantDB App ID:

   ```
   NEXT_PUBLIC_INSTANT_APP_ID=your-app-id
   ```

3. Push the schema to your InstantDB app (one-time, from project root):

   ```bash
   npx instant-cli login
   npx instant-cli init
   npx instant-cli push
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Import the project in [Vercel](https://vercel.com).
2. In **Project Settings → Environment Variables**, add:
   - **Name:** `NEXT_PUBLIC_INSTANT_APP_ID`
   - **Value:** your InstantDB App ID (e.g. `e5b558ed-fb58-40e8-99a4-27e2c5cb048f`)
3. Deploy. The default Next.js build is used; no extra config needed.
4. After the first deploy, run `npx instant-cli push` from your machine (or in a one-off step) so your Instant app has the same schema as `instant.schema.ts`.

## Tech

- [Next.js](https://nextjs.org) (App Router)
- [Tailwind CSS](https://tailwindcss.com)
- [InstantDB](https://instantdb.com) (database + magic code auth)
