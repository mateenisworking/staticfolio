# Staticfolio

**Create your portfolio. Publish it at your own link.**

Staticfolio is a focused portfolio builder. Pick a designed template, replace the sample work with your own, and publish a fast, fully static portfolio. Staticfolio manages hosting end to end: customers never connect a Cloudflare account or configure DNS.

- **Application:** Vite + React 19 + TypeScript + Tailwind v4 frontend, Node/Express + PostgreSQL backend.
- **Published portfolios:** a complete static website — homepage, nested section pages, hashed CSS/JS/favicon — with no backend, no runtime framework and no calls to Staticfolio.
- **Hosting:** Staticfolio-managed Cloudflare R2, served directly through an R2 custom domain. **No Worker runs on a public portfolio request.**
- **Customer URL:** `https://portfolio.example.com/{username}` (dedicated hostname, every plan) or `https://example.com/{username}` (Enterprise Origin Rule). The username is the R2 object key.

## Quick start

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

The web app is on port 3000; the API runs on 8787 inside the compose network and is proxied at `/api`.

Without Docker:

```bash
npm install
DATABASE_URL=postgres://… APP_URL=http://localhost:3000 npm run dev:api   # API on :8787
npm run dev                                                              # web on :5173
```

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string (compose provides one). |
| `APP_URL` | yes | Public origin of the app, used for OAuth redirects and cookie security. |
| `SESSION_SECRET` | yes | HMAC key for session cookies and OAuth state. |
| `TOKEN_ENCRYPTION_KEY` | yes | Key for encrypted values at rest. |
| `CLOUDFLARE_CLIENT_ID` / `CLOUDFLARE_CLIENT_SECRET` | for sign-in | OAuth client used to identify users. Identity scopes only (`openid profile email`). |
| `PORTFOLIO_BASE_URL` | for publishing | Customer-facing portfolio origin, e.g. `https://portfolio.example.com`. |
| `PORTFOLIO_APEX_ROUTING` | no | Set to `1` only when an Enterprise Origin Rule serves portfolios on the main domain. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | for publishing | R2 S3 credentials with Object Read & Write on both buckets. |
| `R2_PUBLIC_BUCKET`, `R2_ARCHIVE_BUCKET` | for publishing | Public website output and private version archive. |
| `R2_PUBLIC_BASE_URL` | no | The public bucket's custom domain, used for post-publish verification. |
| `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_API_TOKEN` | no | Native cache purge after publishing (no Worker). |
| `PLAN_FREE_SITE_BYTES`, `PLAN_PRO_SITE_BYTES`, `PLAN_MAX_SITE_FILES` | no | Configurable publishing limits, enforced server-side. |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` | for billing | Enables Pro subscriptions. |
| `BASE44_PREVIEW_MODE` | no | Platform-provided. When exactly `1`, enables the preview-only development sign-in. Never set in production. |

See [`docs/CLOUDFLARE_SETUP.md`](docs/CLOUDFLARE_SETUP.md) for the one-time bucket, custom-domain, Origin Rule, cache-rule and token setup, [`docs/HOSTING.md`](docs/HOSTING.md) for the delivery architecture and zero-Worker verification, and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the document, renderer and publishing pipeline.

## How it works

1. **Sign in.** The identity provider is used only to identify the person; no hosting account is connected and no hosting permissions are requested.
2. **Choose a template.** Twenty-four designs across professions, from photography and engineering to design, video and writing.
3. **Edit in the live editor.** Content (profile, projects, skills, experience, education, services, testimonials, achievements) is separate from presentation (template, palette, typography, section order). Every change autosaves to PostgreSQL with optimistic concurrency.
4. **Publish.** The server renders the site with the same renderer the editor previews with, uploads a version to a private archive, verifies it, copies it to the public object keys, verifies the public objects, purges HTML cache and only then marks the version active. Previous versions remain available to restore.

### What a published site contains

- `/{username}` — the homepage (also `/{username}/` for trailing slashes)
- `/{username}/{section}` — standalone pages for enabled sections (`about`, `projects`, `contact`, …)
- `/{username}/assets/site-<hash>.css`, `site-<hash>.js`, `favicon-<hash>.svg`
- `/{username}/sitemap.xml`

HTML is cacheable (`max-age=60, must-revalidate`) and purged on publish; hashed assets are immutable for a year.

## Templates

| Template | Category | Character |
| --- | --- | --- |
| Atelier | Design | Editorial, serif display, offset imagery |
| Signal | Engineering | Precise grid, mono accents, numbered work list |
| Aperture | Photography | Full-bleed imagery, square corners, gallery captions |
| Reel | Video | Cinematic dark canvas, showreel hero, wide frames |
| Studio | Creative | Warm sand, oversized statement hero, rounded blocks |
| Folio | Personal | Quiet, typographic, almost no chrome |

…and profession-specific designs for content creators, developers, marketers, motion designers, writers, automation specialists, social media managers, UI/UX designers, video editors and freelancers. Adding a template means adding one file in `shared/portfolio/templates/` that declares its sections, layout variants, palettes, fonts and CSS.

## Scripts

```bash
npm run dev             # Vite dev server (proxies /api)
npm run dev:api         # Express API with tsx watch
npm run build           # Type-check + production frontend build
npm run typecheck:server
npm test                # Vitest: renderer, site generation, publishing, usernames, crypto, zip
npm run lint
```

## Tests

`npm test` covers static generation for every template (SEO metadata, no backend references, escaped content, section ordering, empty-state handling, safe embeds), nested page and asset generation, exact public object-key mapping, link validation, the publish/verify/restore pipeline against an in-memory object store, username validation and reserved routes, document normalization, template switching, Stripe webhook signatures and the zip export.

Real R2 delivery and zero-Worker metrics require the production Cloudflare account; [`docs/CLOUDFLARE_SETUP.md`](docs/CLOUDFLARE_SETUP.md) lists the exact checks.

## Billing

Pro is a single all-access subscription. `server/billing.ts` creates Stripe Checkout sessions, a billing portal and verifies webhook signatures; entitlements are enforced server-side (free: one portfolio, Staticfolio badge, free publishing allowance; Pro: unlimited portfolios, larger publishing allowance, no badge). Without Stripe credentials the billing UI says billing is not connected and the free plan stays fully usable.

## Deployment

Build the frontend (`npm run build`) and run the API (`npm start`) behind TLS with PostgreSQL, set `APP_URL` to the app origin, complete the hosting setup, then set `PORTFOLIO_BASE_URL` to the customer-facing portfolio origin. The app logs a warning at startup if hosting is not configured or if the portfolio origin shares the app hostname without `PORTFOLIO_APEX_ROUTING=1`.
