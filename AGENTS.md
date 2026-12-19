# AGENTS.md

This file is for coding agents working in this repository. It describes the project, how to run it, and conventions to follow.

## Project overview

**Searchbar Demo** is a small React + TypeScript (Vite) demo for a fake medical practice. The UI is centered around a prominent search bar that can find actions, patients, and a stubbed chatbot entry point.

Key product behaviors:
- Landing page with greeting: "Good morning, {name}. What do you want to do?"
- Prominent search bar with placeholder: "Search patients and actions, or ask Chatbot anything"
- Search dropdown shows **Actions** and **Chatbot** sections on focus; typing also surfaces matching **Patients**
- Top toolbar navigation: Schedule, Patients, Documentation (Notes), Record (red)
- Top-left global search button opens the floating search modal on non-home pages; on the home page it focuses the existing home search bar
- Account settings (top-right) let the user change the display name
- Patients page is a patient list with quick filters; clicking a patient opens a separate patient chart page
- Patient chart shows encounters, appointments, notes, and editable patient details
- Appointments can be created from Schedule; appointments can launch Record directly
- Pressing Record creates an encounter and links it to an appointment (existing or newly created)
- Account name, patient edits, appointments, and encounters persist in `localStorage` (via the service layer)

## Tech stack

- React 19 + TypeScript
- Vite
- No router library (page state is managed in `src/App.tsx`)
- No UI component library; styling is plain CSS (`src/index.css`, `src/App.css`)
- Vercel-compatible serverless function in `api/data.js` for mock starting data

## Commands

Run from the project root:

```bash
npm install
npm run dev      # start local dev server
npm run build    # typecheck + production build
npm run preview  # preview production build
npm run lint     # run oxlint
```

## Project structure

```text
api/
  data.js                # Vercel serverless function returning mock data
src/
  components/            # Reusable UI components (one component per file)
    SearchBox.tsx
    StatusPill.tsx
    ModalFrame.tsx
    ChatbotPanel.tsx
    AccountSettings.tsx
  pages/                 # Page components (one page per file)
    HomePage.tsx
    SchedulePage.tsx
    PatientsPage.tsx
    PatientChartPage.tsx
    NotesPage.tsx
    RecordPage.tsx
  lib/                   # Pure helpers (dates, patient display, ids, data normalization)
  data/
    fallback.ts          # Bundled fallback mock data
  services/
    backend.ts           # "backend" service layer (localStorage-backed for demo)
  App.tsx                # Composition root: app state, navigation, and wiring
  App.css                # App/component styles
  index.css              # Base styles and theme tokens
  main.tsx               # React entry point
  types.ts               # Shared TypeScript types
index.html               # HTML shell / page title
```

## Data & persistence conventions

- Initial mock data is fetched from `/api/data` on load.
- If the API fetch fails (common in plain local Vite dev without Vercel functions), the app falls back to bundled mock data in `src/data/fallback.ts`.
- **Do not call `localStorage` directly from UI components/pages.** Use the async functions in `src/services/backend.ts` so persistence reads/writes are shaped like backend service calls.
  - `getAccount()` / `updateAccount()`
  - `getPatients()` / `savePatients()`
  - `getAppointments()` / `saveAppointments()`
  - `getEncounters()` / `saveEncounters()`
  - `resetDemoData()`
- When adding new persisted fields, extend `src/services/backend.ts` and keep the UI talking to that service layer.
- Patients have a user-facing numeric `patientId` (e.g. `0001`); the internal `id` remains the key used by appointments/encounters/notes. Use `patientId` instead of DOB for partial identification in search and lists.
- Patient coverage is one of `Insurance`, `Needs review`, `Self pay`, or `No coverage`; keep this value in sync across mock data, the patient chart, and new patient creation.
- Patient status is only `Active` or `Inactive` (no `New`); normalize older mock/persisted values to `Active`.
- Appointment visit types come from `src/lib/appointmentTypes.ts` so Schedule and Record show the same options.

## UI/behavior notes

- The search experience is the core feature; keep the landing search prominent.
- The global floating search should behave the same as the landing search.
- "Ask Chatbot anything" is a stub only: open the chatbot panel with a "Chatbot not connected" message.
- The Record page is a demo recording flow (MediaRecorder when available). It must not upload audio.
- Recording should create an encounter and ensure it corresponds to an appointment.
- Keep the app self-contained and easy to deploy on Vercel.

## Code style

- Use TypeScript types from `src/types.ts`.
- Prefer small, readable components and plain React state.
- **One component or page per file.** Put reusable UI in `src/components/` and full pages in `src/pages/`; shared pure logic belongs in `src/lib/`.
- Every component/page file must begin with a short comment describing what it is used for.
- Reuse common components (e.g. `StatusPill`, `ModalFrame`, `SearchBox`) instead of duplicating UI logic. Keep `src/App.tsx` as a composition root for state/navigation/wiring rather than defining page components there.
- Keep styling consistent with the existing calm clinical visual language (teal accent, red for Record).
- Preserve accessibility basics: labeled inputs/buttons, keyboard support for search (arrows/enter/escape), visible focus states.
- **Commit changes on completion** (do not leave finished work uncommitted). Use clear commit messages.

## Verification checklist

Before finishing changes, run:

```bash
npm run build
```

Then manually sanity-check:
- Search dropdown opens on focus and shows Actions + Chatbot
- Typing filters actions and shows matching patients
- Selecting actions/patients/chatbot does the expected thing
- Floating search (top-left button and Ctrl/Cmd+K) works on all pages; on home it focuses the home search
- Account name change updates greeting and persists after reload
- Patient edits persist after reload
- Creating appointments works and persists
- Recording creates/links encounter + appointment and persists
- Schedule/Notes/Chart reflect edited patient names
