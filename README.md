# Searchbar Demo

A small React + TypeScript demo for a medical practice, centered on a prominent search experience. It includes a landing search, schedule, patient directory/charts, notes, and a demo recording flow that creates encounters.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Scripts

```bash
npm run build    # typecheck + production build
npm run preview  # preview the production build
npm run lint     # run oxlint
```

## Data and persistence

- The app fetches starting mock data from `/api/data`.
- In plain Vite dev there is no serverless function, so the app uses the bundled fallback data in `src/data/fallback.ts`.
- Changes (account, patients, appointments, encounters) are stored in `localStorage` through `src/services/backend.ts`.
- The recording flow is demo-only: audio stays in the browser and is never uploaded.

## Deploy

The project is Vercel-compatible. `api/data.js` serves the mock starting data as a serverless function.
