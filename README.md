# DyCvs

CV builder with a live preview, nine professional templates and PDF and Word export. It works on mobile, tablet and desktop, in English and Spanish, with light and dark mode.

## Demo

https://bilyalvarez.github.io/DyCvs/

The demo is static: drafts are saved in the browser and you can export with the browser's print dialog or as JSON. Server-side PDF and Word export are available when the backend is running.

## Features

- **Home screen:** create a new CV, start from a sample, import a JSON file (upload it or paste its content), browse the templates and continue your drafts. The draft search lives in the top bar.
- **Named drafts** saved in the browser, with search (ignores case and accents), thumbnail, rename, duplicate and delete. Five are shown and the rest behind `Show more`.
- **Language and theme preferences** saved in the browser.
- **Live A4 preview** with zoom and automatic fit to the available width.
- **Nine templates:** Modern, Elegant, Classic (black and white, ATS friendly), Minimal, Executive, Compact, Creative, Technical and Chronological. They all share the same markup and are defined in `frontend/src/templates.ts` and `backend/services/templates.js`.
- **Sample data** always uses standard placeholders (`Bily Alvarez`, `000 000 0000`, `000-0000000-0`, `Job 1`, `Company 1`), never real or random data.
- **Eight palettes** and custom colors, with a WCAG contrast warning (4.5:1).
- **Three font families:** sans serif, serif and monospace.
- **Step-by-step wizard** with required fields per step, and **tabbed editing** with scroll arrows when the tabs do not fit.
- **Input masks** for phone, ID number, years, email and web addresses, with an example in every field.
- **Swap colors** between primary and accent with one button.
- **Notifications and confirmations** in toasts and modal dialogs.
- **CV progress:** completeness percentage and a check on every finished section.
- **Sortable lists:** experience, education, skills, languages and certifications can be moved up, down and removed.
- **Validation** of email, phone and web addresses when leaving the field.
- **Undo and redo** (data and design) with the buttons or Ctrl+Z and Ctrl+Y (or Ctrl+Shift+Z).
- **Autosave** in the browser, with a status indicator.
- **JSON import and export**, to back up a CV or move it to another device.
- **Sample CV** to get started quickly.
- **Export:**
  - browser print or save as PDF, no server needed;
  - server-generated PDF, identical to the preview;
  - editable Word (.docx).
- **Icons** from Bootstrap Icons.
- **Metadata** for search engines and social networks (Open Graph, Twitter, JSON-LD), web manifest and icons to install it on mobile.
- **Accessibility:** keyboard navigation, ARIA labels, visible focus, skip link and `prefers-reduced-motion` support.

## Responsive layout

| Width | Layout |
|---|---|
| Under 1024 px (mobile and tablet) | One column and a bottom bar with **Edit**, **Design** and **Preview** |
| 1024 to 1319 px | Editor and sticky preview side by side |
| 1320 px and up | Section index with progress, editor and preview |

The interface uses `dvh` units and respects mobile safe areas (`env(safe-area-inset-bottom)`).

## Structure

```
DyCvs/
├── frontend/                React 18 + Vite 5 + TypeScript
│   ├── public/              icons, manifest and social image
│   ├── src/
│   │   ├── components/
│   │   │   ├── design/      template, font and palette panel
│   │   │   ├── editor/      form, wizard and section fields
│   │   │   ├── home/        home screen, drafts and import
│   │   │   ├── layout/      top bar, section index and tabs
│   │   │   ├── preview/     CV and preview pane with zoom
│   │   │   └── ui/          field, menu, notifications, icons and lists
│   │   ├── i18n/            English and Spanish strings
│   │   ├── state/           history (undo) and media queries
│   │   ├── styles/          tokens, interface and CV styles
│   │   └── utils/           API, storage, migration, formatting and completeness
│   └── tests/               unit and integration tests (Vitest)
├── backend/                 Express + Puppeteer + docx
│   ├── services/            PDF, Word, normalization, migration and labels
│   ├── src/                 app and server
│   └── tests/               API and rendering (node:test)
└── .github/workflows/       CI and GitHub Pages
```

The server PDF uses the same stylesheet as the preview (`frontend/src/styles/cv.css`), so what you see is what you download.

## Requirements

- Node.js 20 or later.
- For the server PDF, Chrome or Chromium. Puppeteer downloads its own on install; if that step is blocked, point to an installed browser with `PUPPETEER_EXECUTABLE_PATH`.

## Quick start

Backend (port 3000):

```bash
cd backend
npm install
npm start
```

Frontend (port 5173):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development Vite proxies `/api` to the backend, so no CORS setup is needed. To try it on a phone on the same network, use the Network address Vite prints.

## Environment variables

| Variable | Where | Purpose | Default |
|---|---|---|---|
| `VITE_API_URL` | frontend | Backend base URL; when empty, server PDF and Word are hidden | `/api` |
| `VITE_BASE` | frontend | Site base path (`/DyCvs/` on GitHub Pages) | `/` |
| `BACKEND_URL` | frontend (Vite) | Target of the `/api` proxy | `http://localhost:3000` |
| `PORT` | backend | Server port | `3000` |
| `CORS_ORIGIN` | backend | Allowed origins, comma separated | all |
| `PUPPETEER_EXECUTABLE_PATH` | backend | Browser used to render the PDF | Puppeteer's |
| `CV_CSS_PATH` | backend | Alternative path to `cv.css` | `../frontend/src/styles/cv.css` |

Examples live in `frontend/.env.example` and `backend/.env.example`.

## Scripts

| Folder | Command | What it does |
|---|---|---|
| frontend | `npm run dev` | Development server |
| frontend | `npm run build` | Type check and build into `dist/` |
| frontend | `npm run typecheck` | Type check only |
| frontend | `npm test` | Vitest tests |
| backend | `npm start` | Start the API |
| backend | `npm test` | Tests with node:test and supertest |

## API

| Method | Route | Body | Response |
|---|---|---|---|
| GET | `/health` | | `{ "status": "ok" }` |
| POST | `/generate/pdf` | `{ data, palette, settings }` | `application/pdf` |
| POST | `/generate/word` | `{ data, palette, settings }` | `.docx` |

`settings` accepts `template` (`modern`, `elegant`, `classic`, `minimal`, `executive`, `compact`, `creative`, `technical` or `chronological`), `font` (`sans`, `serif` or `mono`) and `lang` (`en` or `es`). The file name is built from the person's name, for example `CV-bily-alvarez.pdf`. Payloads that still use the Spanish keys of version 2.0 are accepted.

The server cleans and limits the incoming data, accepts only hex colors, escapes HTML and renders the PDF with JavaScript disabled and no network access. The browser is reused between requests and closed when the server stops.

## GitHub Pages deployment

The `.github/workflows/pages.yml` workflow tests, builds and publishes the frontend on every push to `main` that touches `frontend/`, or manually from the Actions tab. To enable it, go to **Settings → Pages** and choose **Source: GitHub Actions**.

## Data and privacy

Drafts and preferences are stored only in the browser's `localStorage`. The server, when used, receives the data only to download a PDF or Word file and does not store it. Data saved by earlier versions, including drafts and JSON files with Spanish keys, is migrated automatically.
