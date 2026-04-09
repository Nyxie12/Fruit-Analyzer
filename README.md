# Fruit Analyzer

A web app that uses your device camera to identify fruit, detect its ripeness (unripe / ripe / overripe / rotten), and show biological details. Powered by Claude Opus 4.6 vision.

## Setup

```bash
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY
npm install
npm run dev
```

Then open `http://localhost:5173` in Chrome or Safari and grant camera permission.

## How it works

- **Frontend** (`web/`): Vite + TypeScript. Captures camera frames via `getUserMedia`.
- **Backend** (`server/`): Express proxy that holds your Anthropic API key.
- **Auto-detect loop**: Every ~1.5s, the browser sends a low-res frame to `/api/detect`. When Claude says fruit is in frame, the browser captures a higher-res frame and sends it to `/api/analyze` for full identification + ripeness.

## Mobile testing

`getUserMedia` requires HTTPS on mobile (localhost is exempt on desktop). To test on a phone, run the app behind a tunnel like `ngrok http 5173`.

## Scripts

- `npm run dev` — run server + vite dev server in parallel
- `npm run build` — build the web app and typecheck the server
- `npm run start` — run compiled server (serves `web/dist`)
