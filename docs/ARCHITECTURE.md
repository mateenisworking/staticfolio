# Architecture

## Layers

```
shared/portfolio/        Framework-free domain code (types, document, theme, sections, templates, renderer)
  types.ts               PortfolioDocument = meta + content + presentation
  document.ts            create / normalize / validate / applyTemplate / sample detection
  theme.ts               palettes, font pairs, resolved design tokens
  sections.ts            semantic section renderers (hero, projects, about, …) and safe URL/video helpers
  templates/*.ts         six designs: layout map, palettes, fonts, scoped CSS
  render.ts              full HTML document, SEO, JSON-LD, static file set, editor preview bridge

server/                  Express API + PostgreSQL
  auth.ts                sessions (hashed tokens), CSRF double-submit, user attach
  cloudflare.ts          OAuth exchange/refresh, accounts, Pages projects, Direct Upload, domains
  billing.ts             Stripe Checkout/portal + webhook signature verification
  routes/*.ts            auth, portfolios, templates, billing
  zip.ts                 store-only zip writer for static export

src/                     React app
  routes/                Landing, Login, Dashboard, Templates, Editor, Publish, Settings
  editor/                document store + autosave, preview iframe, section/design panels, content forms
```

The editor and the deployment pipeline share one renderer (`renderPortfolio`). What the editor previews is byte-for-byte what gets uploaded, so preview and published output cannot drift.

## Data model

- `users` — Cloudflare identity (`cf_user_id`), email, name.
- `sessions` — SHA-256 hash of a random 32-byte token, expiry, user agent, IP.
- `cloudflare_accounts` — one row per Cloudflare account per user; access/refresh tokens encrypted with AES-256-GCM.
- `portfolios` — owner, name, `document JSONB`, `revision` (optimistic concurrency), Pages project name, published URL/time.
- `portfolio_versions` — last 20 saved revisions per portfolio.
- `deployments` — every publish attempt with status, URL, Cloudflare deployment id and error.
- `custom_domains` — domain + last status reported by Cloudflare.
- `subscriptions` — Stripe customer/subscription, plan, status, period end.
- `login_events` — auth audit trail.

All portfolio queries are scoped by `user_id`; identifiers are UUID-validated before querying. Cross-user access returns 404 rather than leaking existence.

## Document flow

```
createDocument(template) → PortfolioDocument
        │
        ├── editor mutates content/presentation (undo history in memory)
        │        └── autosave: PUT /api/portfolios/:id { document, revision }
        │                 └── 409 + server copy on conflict, never silent overwrite
        │
        ├── preview: renderPortfolio(doc, { preview: true }) → iframe srcDoc
        │
        └── publish: renderPortfolio(doc, { siteUrl, branding }) → static files
                 └── Cloudflare Pages Direct Upload (manifest of path → sha256 hash)
```

`content` is reusable across templates; `presentation` holds template id, theme (palette, accent, font pair, density) and the ordered/enabled section list. Switching templates keeps content, filters unsupported sections and adopts the new template's default theme.

## Rendering

- One self-contained `index.html`: inlined design tokens + base CSS + template CSS, Google Fonts stylesheet, minimal inline JS (mobile nav, video lightbox, reveal, year).
- Semantic sections with `data-section` anchors, skip link, `aria-label`s, lazy images with graceful fallbacks.
- SEO: title, description, canonical (when published), Open Graph/Twitter, `theme-color`, Person JSON-LD with `sameAs`.
- `404.html`, `favicon.svg` (generated from initials + accent), `robots.txt`, `_headers`, and `sitemap.xml` once a canonical URL exists.
- Sections with no content are omitted entirely; disabled sections are not rendered.
- All user text is HTML-escaped; URLs must be `http(s)`; videos are embedded only through `youtube-nocookie.com` or `player.vimeo.com` (`dnt=1`).

## Editor

- `usePortfolioEditor` owns the document, undo/redo (60 snapshots), save status and conflict handling.
- Autosave debounces 900 ms, skips writes when nothing changed, retries on demand and warns before unload.
- The preview iframe is `sandbox="allow-scripts"` and re-renders on a 150 ms debounce, restoring scroll via a `postMessage` bridge. Clicking a section selects it for editing.
- Section reordering uses dnd-kit on the ordered section list.

## Security

- OAuth authorization code + PKCE; `state` in an HttpOnly cookie and compared in constant time.
- Session cookie HttpOnly, SameSite=Lax, Secure when `APP_URL` is HTTPS; only token hashes are stored.
- CSRF: double-submit cookie + `X-CSRF-Token` on every mutating request (Stripe webhook excluded, it is signature-verified).
- Rate limits on OAuth, dev sign-in, portfolio creation, saves, deployments and billing.
- Tokens encrypted at rest; never returned by any endpoint; logs never include them.
- Input normalization caps strings/arrays, strips NUL, validates emails and URLs, and re-sanitizes on every save and every render.
- Entitlements (portfolio count, custom domains, branding) are enforced server-side.

## Preview mode (`BASE44_PREVIEW_MODE=1`)

The sandbox has no Cloudflare OAuth client. When — and only when — `BASE44_PREVIEW_MODE` is exactly `"1"`, `POST /api/auth/dev` creates a normal database user and session so the app can be reviewed end to end. The button is labelled "Development sign-in (preview only)". With the flag unset or any other value the endpoint returns 404 and the button is hidden.

The flag also extends the Vite dev-server host allowlist with `.<BASE44_SANDBOX_HOST_DOMAIN>` (the preview proxy rotates the sandbox hostname). Application behaviour is otherwise identical with the flag unset.

Cloudflare publishing and Stripe billing require real credentials; without them the UI states exactly what is missing instead of simulating success.
