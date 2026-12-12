# Architecture

Staticfolio is a portfolio builder with Staticfolio-managed static hosting. The portfolio document is the source of truth; publishing renders it into a complete static website and writes it to Cloudflare R2. Public visits are served by R2 through Cloudflare's CDN with **zero Worker invocations**.

## Repository layout

```
shared/portfolio/        framework-free document + renderer (used by editor, export and publishing)
  types.ts               PortfolioDocument, sections, summary types
  document.ts            normalization, template switching, sample detection
  theme.ts               palettes, font pairs, design tokens
  sections.ts            section renderers (escaped, safe URLs, privacy-conscious embeds)
  templates/*.ts         designs: layout map, palettes, fonts, scoped CSS
  render.ts              one HTML document, SEO, JSON-LD, editor preview bridge
  site.ts                published site: homepage + nested pages + hashed assets + sitemap

server/                  Express API + PostgreSQL
  auth.ts                sessions (hashed tokens), CSRF double-submit, user attach
  identity.ts            OAuth sign-in (identity scopes only)
  r2.ts                  minimal S3/SigV4 client for R2 (PUT, HEAD, COPY, DELETE, LIST)
  hosting.ts             namespace/key mapping, validation, publish, rollback, deletion, purge
  username.ts            reserved routes, validation, race-safe claims, suggestions
  billing.ts             Stripe Checkout/portal + webhook signature verification
  routes/*.ts            auth, portfolios, onboarding, username, billing
  zip.ts                 store-only zip writer for static export

src/                     React app
  routes/                Landing, Login, Dashboard, Templates, Editor, Publish, Settings
  editor/                document store + autosave, preview iframe, section/design panels
```

The editor and the publisher share `renderPage`/`renderPortfolio`; the published site adds `renderSite` for nested pages and versioned assets. Preview and published output cannot drift.

## Data model

- `users` — identity (`cf_user_id`), email, name, **username** (case-insensitive unique), profession, onboarding.
- `sessions` — SHA-256 hash of a random 32-byte token, expiry, user agent, IP.
- `portfolios` — owner, name, `document JSONB`, `revision` (optimistic concurrency), `public_slug`, `active_deployment_id`, published URL/time.
- `portfolio_versions` — last 20 saved revisions per portfolio.
- `deployments` — every publish attempt: provider (`r2`), version id, archive prefix, status, URL, file count, bytes, manifest, previous deployment, kind (`publish`/`rollback`), error.
- `portfolio_usage` — file count and bytes per published portfolio.
- `subscriptions` — Stripe customer/subscription, plan, status, period end.
- `login_events` — auth audit trail.
- `cloudflare_accounts`, `custom_domains` — legacy BYOC tables, retained but unused.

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
        └── publish: renderSite(doc, { publicBaseUrl, namespace, branding })
                 └── pages + hashed assets + sitemap
                      └── archive upload → verify → copy to public keys → verify → purge → activate
```

`content` is reusable across templates; `presentation` holds template id, theme (palette, accent, font pair, density) and the ordered/enabled section list. Switching templates keeps content, filters unsupported sections and adopts the new template's default theme.

## Rendering

- The homepage is a complete single-page portfolio: inlined design tokens + base CSS + template CSS, Google Fonts, minimal runtime JS (mobile nav, video lightbox, reveal, year).
- Each enabled section also gets a standalone page at `/{username}/{section}` with its own canonical URL and page-to-page navigation.
- Published pages link external, content-hashed assets instead of inlining them: `assets/site-<hash>.css`, `assets/site-<hash>.js`, `assets/favicon-<hash>.svg`.
- SEO: title, description, canonical, Open Graph/Twitter, `theme-color`, Person JSON-LD with `sameAs`, and a per-portfolio `sitemap.xml`.
- Sections with no content are omitted; disabled sections are not rendered.
- All user text is HTML-escaped; URLs must be `http(s)`; videos are embedded only through `youtube-nocookie.com` or `player.vimeo.com` (`dnt=1`).

## Hosting

See [`HOSTING.md`](HOSTING.md) for the delivery path, object keys, pipeline, rollback, caching, cost notes and Worker verification, and [`CLOUDFLARE_SETUP.md`](CLOUDFLARE_SETUP.md) for the one-time administrator configuration.

Key invariants:

- `/username` maps directly to the R2 object key `username`; nested pages map to `username/about`.
- The public bucket contains only published output; the archive bucket is private.
- A version is verified in the archive and again in public before it is activated.
- A failed publish restores the previous version; it never reports success.
- The public request path contains no Worker, no Pages Function, no application server and no database query.

## Security

- OAuth authorization code + PKCE; `state` in an HttpOnly cookie and compared in constant time. Scopes are filtered to `openid profile email`.
- Session cookie HttpOnly, SameSite=Lax, Secure when `APP_URL` is HTTPS; only token hashes are stored.
- CSRF: double-submit cookie + `X-CSRF-Token` on every mutating request (Stripe webhook excluded, it is signature-verified).
- Rate limits on OAuth, dev sign-in, portfolio creation, saves, publishing, rollback, username checks and billing.
- Object keys are generated server-side from a validated username/slug; traversal, absolute keys and control characters are rejected.
- Username uniqueness is enforced by a unique index on `lower(username)`; claims catch the unique violation, so concurrent claims cannot both win.
- Publishing, rollback and deletion are owner-scoped.
- Input normalization caps strings/arrays, strips NUL, validates emails and URLs, and re-sanitizes on every save and every render.
- Entitlements (portfolio count, publishing bytes/files, branding) are enforced server-side; limits are configurable with `PLAN_*` variables.

## Preview mode (`BASE44_PREVIEW_MODE=1`)

The sandbox has no identity provider or R2 credentials. When — and only when — `BASE44_PREVIEW_MODE` is exactly `"1"`, `POST /api/auth/dev` creates a normal database user and session so the app can be reviewed. The button is labelled "Development sign-in (preview only)". With the flag unset or any other value the endpoint returns 404 and the button is hidden.

The flag also extends the Vite dev-server host allowlist with `.<BASE44_SANDBOX_HOST_DOMAIN>`. Application behaviour is otherwise identical with the flag unset.

Publishing and billing require real credentials. Without them the UI reports that publishing is temporarily unavailable instead of simulating a deploy.
