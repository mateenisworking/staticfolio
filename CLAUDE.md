# Staticfolio

A portfolio builder where the JSON document is the source of truth and published sites are fully static, hosted by Staticfolio on Cloudflare R2.

## What This Is

Users sign in, pick a designed portfolio template, edit their content in a live editor that renders the real static output, and publish a complete static website to `/{username}`. Public visits are served directly from an R2 custom domain through Cloudflare's CDN — no Worker, no Pages project, no application server and no database query on the visitor path.

## Tech Stack

- **Vite + React 19 + TypeScript**, Tailwind CSS v4, Zustand-free React state
- **Express + PostgreSQL** (`server/`), tsx for TypeScript execution
- **@dnd-kit** for section reordering, **sonner** for toasts, **lucide-react** icons
- Shared framework-free renderer in `shared/portfolio/` used by editor preview, export and publishing
- Hand-rolled S3/SigV4 client for Cloudflare R2 (`server/r2.ts`) — no AWS SDK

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
shared/portfolio/   types, document normalization, themes, section renderers, templates,
                    render.ts (one document), site.ts (published pages + hashed assets)
server/             Express app, auth/session/CSRF, identity sign-in, R2 client,
                    hosting pipeline (publish/verify/rollback), usernames, Stripe, PostgreSQL
src/routes/         Landing, Login, Dashboard, Templates, Editor, Publish, Settings
src/editor/         usePortfolioEditor (autosave/undo/conflict), PreviewFrame, SidePanels, content editors
```

## Conventions

- The portfolio document is the single source of truth: `content` (portable) + `presentation` (template/theme/sections).
- Never render user content without `esc()`; never accept a non-`http(s)` URL.
- The published site must stay static: no `/api` calls, no runtime backend, no framework JS.
- The public delivery path must never include a Worker. Routing is an R2 custom domain (all plans) or an Enterprise Origin Rule. Do not add a Worker as a fallback.
- `/{username}` maps directly to the R2 object key `{username}`; nested pages are `{username}/{section}`. Never introduce a runtime router.
- Keep drafts in PostgreSQL; the public bucket holds only published output.
- Every portfolio query must be scoped by `user_id`.
- Usernames are case-insensitive, validated, and must never shadow an application route (`server/username.ts`). Keep the reserved list in sync with `src/App.tsx`.
- Add a template by adding one file in `shared/portfolio/templates/` and registering it in `templates/index.ts`.
- Design tokens live in `src/index.css` (app) and `shared/portfolio/theme.ts` (published sites).

## Verification

- `npm test` covers renderer output, nested pages and hashed assets, exact object-key mapping, link validation, the publish/verify/restore pipeline, username validation, normalization, crypto, webhook signatures and zip export.
- `npm run build` must pass before shipping.
- Publishing needs real R2 credentials; without them the UI reports that publishing is temporarily unavailable rather than faking a deploy. Real R2 delivery and zero-Worker metrics are verified in the Cloudflare account (see `docs/CLOUDFLARE_SETUP.md`).
