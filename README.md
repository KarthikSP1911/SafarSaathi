# CBC D-02 — Travel Assistant Platform

A full‑stack travel assistant that provides destination discovery, safety insights, carbon footprint tools, chat/voice utilities, and real‑time features.

## Features

- **Travel services**
  - Destination discovery and recommendations
  - Optimized local search with text + spatial indices
  - Ticket/itinerary endpoints (backend scaffolding present)
- **Safety**
  - Submit and fetch safety incident reports: crowd insights, incident types, geolocated markers
  - Dedicated safety pages and map visualization in the frontend
- **Carbon footprint**
  - Flight/car/train emissions estimates using predefined factors and airport coordinates
  - Carbon data persisted in local SQLite
- **Users & leaderboard**
  - Create/get user, set home location, track points, basic leaderboard
- **Real‑time & chat**
  - Socket.IO for live profile updates/pings
  - Chatbot/voice UI pages (frontend) and supporting backend services
- **Rich frontend app (Next.js 15)**
  - Multiple app routes: dashboard, tickets, travel services, carbon offset, crowd analyzer, memory, AR views, safety analysis, voice, chatbot, preferences
  - Map rendering (Leaflet/React‑Leaflet)
  - Modern UI components and themes

## Tech Stack

- **Backend**
  - Flask 3, Flask‑CORS, Flask‑SocketIO (eventlet)
  - SQLAlchemy and SQLite databases (`database.db`, `crowdsource.db`, `carbon_footprint.db`)
  - LangChain (+ Groq client), Transformers, FAISS (optional features)
  - Requests/BS4, Pillow/Qrcode, Markdown/html2text utilities
- **Frontend**
  - Next.js 15 (App Router, Turbopack), React 19, TypeScript
  - UI: Radix primitives, shadcn‑style components, NextUI (legacy), `sonner` toasts
  - Maps: Leaflet + React‑Leaflet
  - Realtime: `socket.io-client`
- **Tooling**
  - Node (>= 18 recommended, 20+ ideal), npm
  - Python 3.11+ (project tested on Python 3.13)

## Project Structure

- `backend/`
  - `app_new.py`: main Flask entry (Socket.IO + blueprints)
  - `config.py`: configuration, environment variables, API keys
  - `models.py`: SQLAlchemy and DB helpers, init routines
  - `routes/`: modular blueprints (`travel_routes.py`, `carbon_routes.py`)
  - `utils.py`, `services.py`, `search_optimization.py`, etc.
  - `requirements.txt`: backend dependencies
- `frontend/`
  - `app/`: Next.js app‑router pages (dashboard, safety, tickets, etc.)
  - `components/`: shared UI components, maps, layout shell
  - `services/`: API and voice service clients
  - `package.json`: scripts and dependencies

## Prerequisites

- Python 3.11+ (recommended 3.13 on Apple Silicon)
- Node.js 18+ (recommended 20+)
- macOS/Linux/WSL environment; Windows should work with equivalents

## Environment Variables

Create a `.env` in `backend/` (the backend loads via `python‑dotenv`). Missing keys degrade only specific features; the app still runs.

- **Core**
  - `SECRET_KEY` (optional; defaults to dev value)
  - `DEBUG` (optional: `true`/`false`)
  - `GROQ_API_KEY` (optional for LLM features)
  - `GEOAPIFY_API_KEY` (optional for geocoding/maps enrichment)
- **Travel**
  - `AMADEUS_CLIENT_ID`, `AMADEUS_CLIENT_SECRET` (optional)
  - `AVIATION_STACK_API_KEY`, `SERPAPI_API_KEY` (optional)
- **Location/Weather**
  - `RADAR_PUBLISHABLE_KEY`, `RADAR_LIVE_KEY` (optional)
  - `WEATHER_API_KEY`, `EXCHANGE_RATE_API_KEY` (optional)
- **AI/Translation**
  - `SARVAM_API_KEY` (optional)
- **Storage/Media**
  - `PINATA_JWT` (optional)

Frontend can also use a `.env.local` (see Next.js docs) if you expose public keys as needed (e.g. `NEXT_PUBLIC_*`).

## Getting Started

### 1) Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
# (optional) create backend/.env and add keys from the list above
python app_new.py
```

Expected output includes a health URL like:
- Local: `http://localhost:<port>` (the app auto‑selects an available port; example: 5001)
- Health: `http://localhost:<port>/api/health`

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

- Local: `http://localhost:3000`

## How to Run the Whole Project (one‑shot)

From the repository root:

```bash
# Start backend (background) and capture logs
cd backend && source .venv/bin/activate && nohup python app_new.py > ../logs/backend.log 2>&1 & echo $! > ../logs/backend.pid
# Start frontend (background)
cd ../frontend && nohup npm run dev > ../logs/frontend.log 2>&1 & echo $! > ../logs/frontend.pid
```

- Backend health (auto‑ports 5000‑9000): probe quickly
```bash
for p in $(seq 5000 1 9000); do curl -sSf http://127.0.0.1:$p/api/health && break; done
```

- Stop services
```bash
kill $(cat logs/backend.pid)
kill $(cat logs/frontend.pid)
```

## API Overview (selected)

- **Core**
  - `GET /` — API status summary
  - `GET /api/health` — health, DB status, key presence
- **Users**
  - `POST /api/users` — create/get user by `username`, `role`, optional `firebase_uid`
  - `GET /api/users/<username>` — fetch user details
  - `POST /api/users/home` — set home location (`username`, `home_lat`, `home_lon`)
  - `GET /api/leaderboard` — simple points leaderboard
- **Safety**
  - `GET /api/safety/reports` — list incident reports
  - `POST /api/safety/reports` — add incident (`type`, `latitude`, `longitude`, optional `description`, `username`)
- **Travel and Carbon (via blueprints)**
  - `routes/travel_routes.py` — travel search/services endpoints
  - `routes/carbon_routes.py` — emissions calculations and related utilities

Socket.IO events (server): `connect`, `disconnect`, `update_profile`, `ping`.

## Frontend Highlights

- App routes under `frontend/app/`: `dashboard`, `safety`, `tickets`, `travel-services`, `carbon-offset`, `crowd-analyzer`, `chatbot`, `voice`, `ar`, `ar-guide`, `preferences`, `memory`, `split`, `groups`, `api-test`, `native`
- Components: `SafetyMap`, `SafetyInfoCard`, `featured-destinations`, `travel/destination-card`, etc.
- Services: `services/apiService.ts`, `utils/api.ts` centralize backend calls

## Troubleshooting

- **Ports already in use**
  - Backend picks a free port; check `logs/backend.log` or probe 5000‑9000 for `/api/health`
  - Frontend defaults to 3000 (see `logs/frontend.log`)
- **Missing API keys**
  - The app logs: `Missing essential environment variables: GROQ_API_KEY, GEOAPIFY_API_KEY`
  - Most features still work; provide keys to unlock full functionality
- **Node/Next warnings**
  - You may see: "Invalid next.config.js options detected: Unrecognized key(s): swcMinify" — safe to ignore in dev
- **Apple Silicon build times**
  - Heavy Python wheels (torch, scipy, faiss) may take a moment; prebuilt wheels are used where available

## Production Notes (brief)

- Use a proper ASGI/Wsgi server and reverse proxy
- Serve Next.js via `next start` or a platform deployment
- Persist SQLite or use Postgres with SQLAlchemy URI override
- Configure CORS and secrets properly; set `DEBUG=false`

---

© 2025 CBC D-02 Team — For hackathon/demo use. License per repository policy.
# SIH
