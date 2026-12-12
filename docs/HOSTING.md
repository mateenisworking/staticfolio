# Hosting architecture

Staticfolio owns and operates portfolio hosting. Customers edit content; Staticfolio publishes a complete static website and serves it from Cloudflare R2 through Cloudflare's CDN. **No Worker runs on a public portfolio request.**

## Delivery path

```
Visitor
  │  GET https://portfolio.example.com/johndoe
  ▼
Cloudflare edge (DNS + TLS + cache)
  │  R2 custom domain is attached directly to the public bucket
  ▼
R2 public bucket
  └── object key: johndoe        Content-Type: text/html; charset=utf-8
```

There is no Worker, no Pages project, no origin server and no database query between the visitor and the object.

### Two supported URL modes

| Mode | Customer URL | Cloudflare requirement | Zero Worker |
| --- | --- | --- | --- |
| Dedicated hostname (recommended) | `https://portfolio.example.com/{username}` | Attach an R2 custom domain to the public bucket | Yes, on every plan |
| Main-domain path | `https://example.com/{username}` | Enterprise Origin Rule (Host + DNS override) | Yes, Enterprise only |

Cloudflare Origin Rules can override the Host header and DNS origin **only on Enterprise** (Free/Pro/Business do not support those two overrides). The application therefore does not assume the apex-path mode: `PORTFOLIO_BASE_URL` is configuration, and `PORTFOLIO_APEX_ROUTING=1` acknowledges that an Enterprise Origin Rule is in place. Without it, the app warns at startup if the portfolio hostname equals the app hostname.

Both modes use the same object keys, so switching modes is a configuration and DNS change, not a data migration.

## Buckets and object keys

Two buckets, one public and one private:

| Bucket | Visibility | Contents |
| --- | --- | --- |
| `R2_PUBLIC_BUCKET` | Public via an R2 custom domain | Only intentionally published website output |
| `R2_ARCHIVE_BUCKET` | Private (no custom domain) | Versioned copies used for verification and rollback |

### Public keys

The username is the object key prefix. Nothing is rewritten at the edge.

| Public URL | Object key | Content-Type |
| --- | --- | --- |
| `/johndoe` | `johndoe` | `text/html; charset=utf-8` |
| `/johndoe/` | `johndoe/` | `text/html; charset=utf-8` |
| `/johndoe/about` | `johndoe/about` | `text/html; charset=utf-8` |
| `/johndoe/projects` | `johndoe/projects` | `text/html; charset=utf-8` |
| `/johndoe/assets/site-<hash>.css` | `johndoe/assets/site-<hash>.css` | `text/css; charset=utf-8` |
| `/johndoe/assets/site-<hash>.js` | `johndoe/assets/site-<hash>.js` | `text/javascript; charset=utf-8` |
| `/johndoe/assets/favicon-<hash>.svg` | `johndoe/assets/favicon-<hash>.svg` | `image/svg+xml` |
| `/johndoe/sitemap.xml` | `johndoe/sitemap.xml` | `application/xml; charset=utf-8` |

A non-primary portfolio lives under the same username: `/{username}/{portfolio-slug}` and `/{username}/{portfolio-slug}/about`.

R2 does not interpret a directory as `index.html`. Every page is an exact object key. The homepage is stored twice (`johndoe` and `johndoe/`) for trailing-slash compatibility.

### Archive keys

```
portfolios/{user_id}/{portfolio_id}/versions/{version_id}/index.html
portfolios/{user_id}/{portfolio_id}/versions/{version_id}/about.html
portfolios/{user_id}/{portfolio_id}/versions/{version_id}/assets/site-<hash>.css
```

The archive is never public. A failed publish is restored from it.

## Pages and assets

- The homepage is the full single-page portfolio.
- Each enabled section also gets a standalone page (`about`, `projects`, `contact`, …) with the same design, a page-specific canonical URL and navigation that links between pages.
- CSS, JavaScript and the favicon are extracted into content-hashed files (`assets/site-<hash>.css`). Their URLs change whenever their content changes, so they are served with `Cache-Control: public, max-age=31536000, immutable`.
- HTML is served with `Cache-Control: public, max-age=60, must-revalidate` and is purged by URL after each successful publish.
- Fonts use Google Fonts' CDN (also zero Worker). The `assets/` namespace is reserved for self-hosted fonts and images if the product adds uploads later.
- User-supplied image URLs are referenced directly; they are not copied into the bucket today.

## Application routes excluded from portfolio delivery

Derived from `src/App.tsx`, the API and the production build:

```
/                     /login          /dashboard      /templates
/editor/*             /publish/*      /settings       /onboarding
/api/*                /auth/*         /admin/*        /assets/*
/static/*             /favicon.svg    /robots.txt     /sitemap.xml
/index.html
```

`/pricing`, `/signup`, `/register`, `/logout`, `/about`, `/contact` are also reserved as usernames so they can never become a portfolio namespace.

With the dedicated-hostname mode these exclusions are unnecessary: the whole portfolio hostname belongs to R2. They matter only in Enterprise apex-path mode, where the Origin Rule expression must exclude them.

## Publishing pipeline

1. Load the saved document from PostgreSQL and normalize it.
2. Render the site (`renderSite`) into pages, versioned assets and a sitemap.
3. Validate: every page is HTML with a title and `data-section`, no `/api` or `javascript:` references, every internal link stays inside the portfolio namespace, every key is safe (no traversal).
4. Enforce plan limits server-side (bytes and file count; configurable with `PLAN_*`).
5. Upload every file to the private archive at `portfolios/{user}/{portfolio}/versions/{version}/…`.
6. `HEAD` every archived object.
7. Server-side copy each object to its public key.
8. `HEAD` every public object and compare `Content-Length`.
9. Optionally `HEAD` the public HTML through `R2_PUBLIC_BASE_URL` (the bucket's custom domain).
10. Purge the HTML URLs natively (`POST /zones/{zone}/purge_cache`).
11. In one transaction: record the deployment (version id, archive prefix, manifest, bytes, file count, previous version), make it active, update the published URL and usage.

If any step fails, the previous version is copied back from the archive. A first publish that fails removes the partial public keys. A failed publish never reports success.

### Rollback

Every successful deployment keeps its archive prefix and manifest. `POST /api/portfolios/:id/rollback` copies that version's objects to the public keys, verifies them, purges HTML and records a new active deployment of kind `rollback`.

### Username changes

Changing an address while a portfolio is published republishes every published portfolio to the new namespace first. Only after all of them verify is the username committed and the old namespace deleted. If anything fails, the old address remains live.

## Security

- The public bucket contains only published output; drafts stay in PostgreSQL.
- Publishing, rollback and deletion are owner-scoped (`user_id`) and UUID-validated.
- Object keys are generated server-side from a validated username/slug; path traversal is rejected.
- The archive bucket is private and never referenced by public HTML.
- One customer's namespace cannot read or overwrite another's keys.

## Worker verification

The repository contains no Worker, no Pages Function and no edge proxy. To verify the deployed zone:

1. **Workers routes** — dashboard → Workers & Pages, or `GET /zones/{zone}/workers/routes`. Expect no route matching portfolio paths.
2. **Worker custom domains** — no Worker bound to the portfolio hostname.
3. **Pages Functions** — no Pages project serves portfolios.
4. **Analytics** — Cloudflare GraphQL `workersInvocationsAdaptive` for the zone over a test window; visit `/username`, nested pages and assets, then confirm zero invocations. `workersInvocationsAdaptive` returns no rows when no Worker runs.
5. **Response headers** — `curl -sI https://portfolio.example.com/johndoe` returns `content-type: text/html; charset=utf-8` and a `cf-cache-status`; no Worker-specific headers.
6. **Origin Rules simulator** — in Enterprise apex mode, confirm the rule matches `/johndoe` and does not match `/dashboard` or `/api/health`.

These checks require the production Cloudflare account. They cannot be run from the application sandbox.

## Cost notes

R2 pricing (verify current rates before committing to a price):

- Storage: about $0.015 per GB-month.
- Class A operations (writes/copies): about $4.50 per million.
- Class B operations (reads): about $0.36 per million.
- Egress: free.

A 15-file portfolio is a few hundred kilobytes. One publish performs roughly 15 archive writes, 15 archive HEADs, 15 copies and 15 public HEADs — about 60 Class A operations, or roughly $0.0003 per publish. Ten thousand publishes a month is a few dollars. Reads are cached at the edge and free of Worker charges. Archive retention grows with every publish; prune old versions if storage becomes material.

Cloudflare Free/Pro/Business plans include unlimited static requests for normal use. Enterprise is required only for the apex-path Origin Rule mode.

## What was removed

- Customer Cloudflare account linking and OAuth hosting scopes (`account:read`, `pages:write`, `offline_access`).
- Cloudflare Pages project creation, Direct Upload deployments and customer domain attachment.
- Customer-facing hosting setup screens and DNS instructions.
- The `_headers` file (a Pages feature); cache policy is now object metadata.

Sign-in still uses the existing OAuth identity provider with identity-only scopes (`openid profile email`); it never receives hosting permissions.

## Remaining manual setup

See [`CLOUDFLARE_SETUP.md`](CLOUDFLARE_SETUP.md) for the exact bucket, custom-domain, Origin Rule, cache-rule and token steps. The application cannot create Cloudflare infrastructure with the customer's account because it no longer has that access by design.
