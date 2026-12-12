# Staticfolio

A portfolio builder where the JSON document is the source of truth and published sites are fully static.

## What This Is

Users sign in with Cloudflare, pick a designed portfolio template, edit their content in a live editor that renders the real static output, and publish to a Cloudflare Pages project in their own account.

## Tech Stack

- **Vite + React 19 + TypeScript**, Tailwind CSS v4, Zustand-free React state
- **Express + PostgreSQL** (`server/`), tsx for TypeScript execution
- **@dnd-kit** for section reordering, **sonner** for toasts, **lucide-react** icons
- Shared framework-free renderer in `shared/portfolio/` used by both editor preview and deployment

## Commands

```bash
npm run dev             # Vite dev server on :5173 (proxies /api)
npm run dev:api         # API on :8787
npm run build           # tsc -b + vite build
npm run typecheck:server
npm test                # vitest
npm run lint
docker compose -f docker-compose.base44.yml up -d --build
```

## Structure

```
shared/portfolio/   types, document normalization, themes, section renderers, templates, static renderer
server/             Express app, auth/session/CSRF, Cloudflare OAuth + Pages deploy, Stripe, PostgreSQL
src/routes/         Landing, Login, Dashboard, Templates, Editor, Publish, Settings
src/editor/         usePortfolioEditor (autosave/undo/conflict), PreviewFrame, SidePanels, content editors
```

## Conventions

- The portfolio document is the single source of truth: `content` (portable) + `presentation` (template/theme/sections).
- Never render user content without `esc()`; never accept a non-`http(s)` URL.
- The published site must stay static: no `/api` calls, no runtime backend, no framework JS.
- Every portfolio query must be scoped by `user_id`.
- Add a template by adding one file in `shared/portfolio/templates/` and registering it in `templates/index.ts`.
- Design tokens live in `src/index.css` (app) and `shared/portfolio/theme.ts` (published sites).

## Verification

- `npm test` covers renderer output, normalization, crypto, OAuth URL, webhook signatures and zip export.
- `npm run build` must pass before shipping.
- Cloudflare publishing needs a real OAuth client; without it the UI reports the missing configuration rather than faking a deploy.
