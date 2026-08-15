# WavePDF

A fast, free, privacy-first PDF & Office toolkit. No accounts, no watermarks, no waiting.

- **Images → PDF** — drag in PNG/JPG/WebP and combine them
- **Merge PDF** — combine multiple PDFs, optional uniform page size
- **Split PDF** — extract pages, split ranges, or one PDF per page
- **Word → PDF** / **Excel → PDF** — full-fidelity rendering (LibreOffice)
- **PDF → Word** — editable `.docx` with layout preserved
- **PDF → Excel** — tables extracted into `.xlsx`

All files are processed in memory, converted fresh per request, and deleted shortly after — nothing is stored.

## Tech stack

- **Next.js 16** (App Router, Turbopack), React 19, Tailwind CSS v4, TypeScript
- Client-side conversion with `pdf-lib` + `pdfjs-dist` for the three PDF-only tools
- Server-side conversion:
  - LibreOffice headless (`libreoffice-writer`, `libreoffice-calc`) for Office → PDF
  - Python sidecars (`pdf2docx`, `pdfplumber`, `openpyxl`) for PDF → Office

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000. The three client-side tools work out of the box.

The four server tools need **LibreOffice** (Office → PDF) and **Python 3** with
`pdf2docx`, `pdfplumber`, `openpyxl` (PDF → Office):

```bash
pip install -r server/python/requirements.txt
```

Optional overrides via environment variables:

| Variable        | Purpose                              |
| --------------- | ------------------------------------ |
| `SOFFICE_BIN`   | Path to the LibreOffice binary       |
| `PYTHON_PATH`   | Path to the Python interpreter       |
| `MAX_UPLOAD_MB` | Upload size limit (default `50`)     |

## Deployment

The app must run on a container with LibreOffice + Python (not serverless).
The included `Dockerfile` bundles both, so the same image works on any
Docker host.

**Locally with Docker:**

```bash
docker compose up -d --build
```

Served at http://localhost:3000.

### Railway (easiest)

Railway auto-detects the `Dockerfile` — no config needed.

1. Push this repo to GitHub/GitLab.
2. In Railway: **New Project → Deploy from GitHub repo**.
3. Railway injects `PORT` automatically and starts the container.
4. Optional: add a public domain under **Settings → Networking**.

### Render

Two ways:

- **Blueprint (recommended):** connect your GitHub/GitLab repo to Render and
  choose **Blueprint** — it reads `render.yaml` and creates the service.
- **Manual:** *New → Web Service* → connect repo → Environment *Docker*.
  Render injects `PORT` automatically.

### Fly.io

```bash
fly launch        # uses fly.toml + Dockerfile
fly deploy
fly open
```

Your app's URL is printed by `fly launch` (e.g. `https://wavepdf.fly.dev`).

### Notes

- All three platforms run the exact same image; a `PORT` env var is injected
  and the app binds to `0.0.0.0` by default.
- Optional env overrides: `SOFFICE_BIN`, `PYTHON_PATH`, `MAX_UPLOAD_MB`
  (defaults work out of the box).
- First build installs LibreOffice and takes a few minutes; subsequent
  deploys are cached.

## Checks

```bash
npm run lint      # eslint
npx tsc --noEmit  # typecheck
npm run build     # production build (standalone)
```
