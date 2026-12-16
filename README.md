# SafarSaathi: Travel Assistant Platform

A travel assistant with destination search and booking, safety reports, carbon footprint tools, group expenses, photo memories, monument recognition, chat and voice.

One Next.js app in [frontend/](frontend/): pages in `app/`, API route handlers in `app/api/`, server code in `lib/`.

## Run locally

Needs Node.js 24 and Docker.

```bash
cd frontend
npm install
docker compose up -d
cp .env.example .env.local
# in .env.local set DATABASE_URL=postgresql://sih:sih@127.0.0.1:5433/sih and add the keys you have
DATABASE_URL=postgresql://sih:sih@127.0.0.1:5433/sih npm run db:migrate
npm run dev
```

PowerShell: set the variable first with `$env:DATABASE_URL = "postgresql://sih:sih@127.0.0.1:5433/sih"`, then run `npm run db:migrate`.

Open http://localhost:3000. `/api/health` shows the database state and which keys are set.

## Keys

All are server-side and listed in [frontend/.env.example](frontend/.env.example). A missing key only disables its feature, which then returns a 503 naming the variable.

| Variable | Feature |
|---|---|
| `GROQ_API_KEY` | chat, voice answers, monument recognition |
| `SARVAM_API_KEY` | speech and translation |
| `GEOAPIFY_API_KEY`, `RADAR_PUBLISHABLE_KEY`, `MAPQUEST_API_KEY` | geocoding, maps, routes, crowd density |
| `WEATHER_API_KEY` | weather and local time |
| `AVIATION_STACK_API_KEY` | flights, routes, airlines |
| `SERPAPI_API_KEY` | hotels |
| `PINATA_JWT`, `PINATA_GATEWAY` | photo memories (private upload, signed links) |

## Limits

- **No authentication.** Anyone can act as any username, and a public deployment lets anyone spend your API quota. Add sign-in or rate limiting before sharing a public URL.
- Car rental and transfer results are simulated sample data.
- The Amadeus tabs are unavailable: Amadeus shut down its Self-Service APIs on 17 July 2026.

## Checks

```bash
npm run lint
npm run build
npm test
```

## Deploy (Vercel)

Set the root directory to `frontend/`, set `DATABASE_URL` to a Neon pooled connection string plus the keys above, and run `npm run db:migrate` once against that database.
