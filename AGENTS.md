# AGENTS.md

## Cursor Cloud specific instructions

### Product overview

Single-page **Compound Interest Calculator** (React + Vite + TypeScript). Fully client-side — no backend, database, or Docker services.

### Required service for development

| Service | Command | URL |
|---------|---------|-----|
| Vite dev server | `npm run dev -- --host 0.0.0.0` | `http://localhost:5173/compound-interest-calculator/` |

The app uses a GitHub Pages base path (`/compound-interest-calculator/`). Vite redirects `/` to that path. Always open the full base-path URL when testing in a browser.

### Common commands

See `README.md` and `package.json` for the canonical list:

- **Install:** `npm ci` (matches CI; use `npm install` if no lockfile changes)
- **Dev:** `npm run dev`
- **Test:** `npm test`
- **Typecheck:** `npm run typecheck`
- **Build:** `npm run build` (set `BASE_PATH=/your-repo/` for non-default deploy paths)
- **Preview production build:** `npm run preview`

There is no ESLint or Prettier script in this repo.

### Gotchas

- **Base path:** `vite.config.ts` defaults `base` to `/compound-interest-calculator/`. Local dev and preview both serve under that path, not at `/`.
- **Node version:** CI uses Node 20; Node 22 also works in Cloud Agent VMs.
- **Long-running dev server:** Use tmux for `npm run dev` so the session persists across agent turns.
