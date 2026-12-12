# Staticfolio

**Create your portfolio. Publish it on your own infrastructure.**

Staticfolio is a focused portfolio builder. Pick a designed template, replace the sample work with your own, and publish a fast, fully static portfolio to your own Cloudflare Pages account.

- **Application:** Vite + React 19 + TypeScript + Tailwind v4 frontend, Node/Express + PostgreSQL backend.
- **Published portfolios:** one self-contained static HTML page (inlined CSS, ~1KB of JS) plus a favicon, robots.txt and 404 page. No backend, no runtime, no calls to Staticfolio.
- **Infrastructure model:** Bring Your Own Cloudflare. Staticfolio creates a Pages project in the user's account and uploads the generated files.

## Quick start

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

The web app is on port 3000; the API runs on 8787 inside the compose network and is proxied at `/api`.

Without a database (for a quick UI-only run):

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
| `TOKEN_ENCRYPTION_KEY` | yes | AES-256-GCM key for Cloudflare tokens at rest. |
| `CLOUDFLARE_CLIENT_ID` / `CLOUDFLARE_CLIENT_SECRET` | for Cloudflare | OAuth client used for sign-in and Pages publishing. |
| `CLOUDFLARE_OAUTH_SCOPES` | no | Space-separated scopes. Default `openid profile email offline_access account:read pages:write`. Must match the scopes registered on the OAuth client. |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` | for billing | Enables Pro subscriptions. |
| `PRICE_MONTHLY_CENTS` | no | Display price, default `1900`. |
| `BASE44_PREVIEW_MODE` | no | Platform-provided. When exactly `1`, enables the preview-only development sign-in. Never set in production. |

See [`docs/CLOUDFLARE_SETUP.md`](docs/CLOUDFLARE_SETUP.md) for the OAuth client and Pages permission setup, and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for how the document, renderer and deployment pipeline fit together.

## How it works

1. **Sign in with Cloudflare** (OAuth 2.0 authorization code + PKCE). Tokens are stored encrypted; the browser never sees them.
2. **Choose a template** from the gallery. Six designs across photography, engineering, design, video, creative and personal portfolios.
3. **Edit in the live editor.** Content (profile, projects, skills, experience, education, services, testimonials, achievements) is separate from presentation (template, palette, typography, section order). Every change autosaves to PostgreSQL with optimistic concurrency.
4. **Publish.** The server renders the portfolio with the same renderer the editor previews with, then uploads the files through the Cloudflare Pages Direct Upload API to the user's account. Deployment history, live URL and custom domains are tracked in the dashboard.

## Templates

| Template | Category | Character |
| --- | --- | --- |
| Atelier | Design | Editorial, serif display, offset imagery |
| Signal | Engineering | Precise grid, mono accents, numbered work list |
| Aperture | Photography | Full-bleed imagery, square corners, gallery captions |
| Reel | Video | Cinematic dark canvas, showreel hero, wide frames |
| Studio | Creative | Warm sand, oversized statement hero, rounded blocks |
| Folio | Personal | Quiet, typographic, almost no chrome |

Adding a template means adding one file in `shared/portfolio/templates/` that declares its sections, layout variants, palettes, fonts and CSS. The editor and renderer pick it up automatically.

## Scripts

```bash
npm run dev             # Vite dev server (proxies /api)
npm run dev:api         # Express API with tsx watch
npm run build           # Type-check + production frontend build
npm run typecheck:server
npm test                # Vitest: renderer, document validation, crypto, zip
npm run lint
```

## Tests

`npm test` covers static generation for every template (SEO metadata, no backend references, escaped content, section ordering, empty-state handling, safe embeds), document normalization and URL validation, template switching without content loss, token encryption, OAuth URL construction, Stripe webhook signature verification and the zip export.

## Billing

Pro is a single all-access subscription. `server/billing.ts` creates Stripe Checkout sessions, a billing portal and verifies webhook signatures; entitlements are enforced server-side (free: one portfolio, Staticfolio badge; Pro: unlimited portfolios, custom domains, no badge). Without Stripe credentials the billing UI states exactly what is missing and the free plan stays fully usable.

## Deployment

There is no Staticfolio hosting layer. To run the platform itself, build the frontend (`npm run build`) and run the API (`npm start`) behind TLS with a PostgreSQL database, then set `APP_URL` to the public origin and register that origin's `/api/auth/cloudflare/callback` URL on the Cloudflare OAuth client.
