# AI Lead Engine

Live demo: AI scores real Hannover businesses across three industries (dental, salon/spa, restaurant) as sales prospects and drafts a personalized outreach message for each — in one click. Switch industries with the toggle at the top of the page.

Also includes a public "Analyze my business, free" widget — any visitor, anywhere in the world, can try it on their own business (one free analysis per visitor). It auto-detects the visitor's browser language and writes the assessment in that language; the seed Hannover leads always get German pitches since those are real German-speaking businesses.

## Stack
- React + TypeScript + Vite + Tailwind + Framer Motion
- Supabase (Postgres) — for persisting leads (optional for the demo, required if you want saved history)
- Vercel Edge Function (`/api/score-lead`) — calls the Anthropic API server-side so your key stays secret
- Claude (Anthropic API) — does the scoring + pitch generation

## Local setup

```bash
npm install
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
npm run dev
```

The Analyze button calls `/api/score-lead`, which needs `ANTHROPIC_API_KEY` — Vercel dev/deploy only (see below). For local testing without deploying, run `vercel dev` instead of `npm run dev` once you've set env vars via `vercel env pull`.

## Supabase setup (5 min)
1. supabase.com → New project → region: Frankfurt (closest to Hannover)
2. SQL Editor → paste the contents of `supabase_schema.sql` → Run
3. Project Settings → API → copy the Project URL and `anon public` key into `.env`

## Deploy to Vercel (10 min)
1. Push this folder to a new GitHub repo
2. vercel.com → New Project → import the repo
3. In Vercel project settings → Environment Variables, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `ANTHROPIC_API_KEY` (get one at console.anthropic.com if you don't have one — pay-as-you-go, this demo costs fractions of a cent per analysis)
4. Deploy

## What's real vs. what's demo-scoped
- The 15 seed businesses are real Hannover businesses across dental, salon/spa, and restaurant (names/locations pulled from public directories).
- The AI scoring is a **live model call**, not pre-baked — every score and pitch is genuinely generated when you click Analyze.
- The AI does not currently browse the live website content (no scraping yet) — it reasons from business name, location, and industry patterns. Before using this for real outreach, either (a) manually skim each site and paste 2-3 notes into the prompt for grounding, or (b) wire in a scraping step (Firecrawl or similar) that feeds real page content into the same prompt.
- Don't send the generated pitches verbatim without reading them first — treat them as a strong first draft.

## Next steps to extend
- Add a Supabase `insert` after each analysis so results persist across reloads
- Add a "Generate 10 more leads" flow using n8n + a business-directory API
- Add CSV export for the lead list
- Set your real booking link in `src/lib/config.ts` (`BOOKING_URL`) — the "Book a call" buttons all point there
- Language is currently detected from the visitor's browser locale (`navigator.language`), not true IP geolocation — good enough for the vast majority of visitors, free, and doesn't need a third-party geo-IP service. Swap in a geo-IP lookup later if you want true location-based detection instead
