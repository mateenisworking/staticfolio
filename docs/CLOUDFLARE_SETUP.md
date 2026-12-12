# Cloudflare hosting setup

Staticfolio publishes portfolios to Staticfolio-managed Cloudflare R2 and serves them directly from an R2 custom domain. This is the one-time administrator setup. The application never creates buckets, DNS records or rules, and it never runs a Worker in front of visitor traffic.

> **Plan limitation, read first.** Cloudflare Origin Rules can override the **Host header** and **DNS record** only on the **Enterprise** plan. Free, Pro and Business plans cannot route `example.com/{username}` to R2 without a Worker. Use the dedicated portfolio hostname (Option A) on those plans. Do not add a Worker as a workaround.

## 1. Create the buckets

In **R2 object storage → Create bucket**:

| Bucket | Purpose | Public |
| --- | --- | --- |
| `staticfolio-public` | Published website output | Yes, only through a custom domain |
| `staticfolio-archive` | Versioned copies for verification and rollback | No |

Do **not** enable the `r2.dev` development URL in production. It is not a supported delivery origin.

## 2. Create an R2 API token

**R2 → Manage R2 API Tokens → Create API token**

- Permission: **Object Read & Write**
- Scope: the two buckets above
- Save the **Access Key ID** and **Secret Access Key**.

Copy the **Account ID** from the R2 overview page.

Application variables:

```
R2_ACCOUNT_ID=<account id>
R2_ACCESS_KEY_ID=<access key id>
R2_SECRET_ACCESS_KEY=<secret access key>
R2_PUBLIC_BUCKET=staticfolio-public
R2_ARCHIVE_BUCKET=staticfolio-archive
```

`R2_ENDPOINT` is optional and defaults to `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`. Do not set it in production unless you use a different S3-compatible endpoint.

## 3. Attach a custom domain to the public bucket

The zone must be in the same Cloudflare account as the bucket.

**R2 → staticfolio-public → Settings → Custom Domains → Connect Domain**

- **Option A (all plans):** `portfolio.example.com`
- **Option B (Enterprise apex mode):** `r2-origin.example.com`

Cloudflare creates the proxied DNS record automatically. Wait for the status to become **Active** before publishing.

## 4A. Option A — dedicated portfolio hostname (recommended, every plan)

Set:

```
PORTFOLIO_BASE_URL=https://portfolio.example.com
R2_PUBLIC_BASE_URL=https://portfolio.example.com
# PORTFOLIO_APEX_ROUTING stays unset
```

No Origin Rule is needed. The entire `portfolio.example.com` hostname is the bucket, so `https://portfolio.example.com/johndoe` maps directly to the R2 object key `johndoe`.

Add a **Cache Rule** (Rules → Cache Rules) for the portfolio hostname:

- If incoming requests match: `http.host eq "portfolio.example.com"`
- Cache eligibility: **Eligible for cache**
- Edge TTL: **Use origin cache-control**
- Browser TTL: **Respect origin**

This caches HTML for 60 seconds (then revalidates) and hashed assets for a year.

## 4B. Option B — main-domain path (Enterprise only)

Use this only if the account is on Enterprise and the customer URL must be `https://example.com/{username}`.

1. Attach `r2-origin.example.com` to the public bucket (step 3).
2. In the `example.com` zone, create an **Origin Rule** (Rules → Origin Rules → Create rule):
   - **If incoming requests match** (Expression Editor):

     ```
     (http.host eq "example.com" and not (
       http.request.uri.path eq "/" or
       http.request.uri.path in {"/favicon.svg" "/favicon.ico" "/robots.txt" "/sitemap.xml" "/index.html"} or
       http.request.uri.path matches "^/(api|auth|admin|dashboard|editor|settings|templates|pricing|login|signup|register|logout|onboarding|publish|assets|static)(/|$)"
     ))
     ```

   - **Set origin parameters:**
     - Host header → **Rewrite to** `r2-origin.example.com`
     - DNS record → **Override to** `r2-origin.example.com`

3. Add a **Cache Rule** with the same expression, eligible for cache, Edge TTL **Use origin cache-control**, Browser TTL **Respect origin**.

The visitor URL stays `https://example.com/{username}`; the path is preserved, so R2 receives the exact object key `{username}`. Application routes never match the rule and continue to reach the Node application.

Set:

```
PORTFOLIO_BASE_URL=https://example.com
PORTFOLIO_APEX_ROUTING=1
R2_PUBLIC_BASE_URL=https://r2-origin.example.com
```

If the rule cannot be created (plan or expression limit), use Option A. Do not introduce a Worker.

## 5. Cache purge token (optional but recommended)

**My Profile → API Tokens → Create Token → Custom token**

- Permissions: **Zone → Cache Purge → Purge**
- Zone resources: the `example.com` zone

```
CLOUDFLARE_ZONE_ID=<zone id>
CLOUDFLARE_API_TOKEN=<cache purge token>
```

After each successful publish the app purges the affected HTML URLs with Cloudflare's native purge API. No Worker is involved. If the token is absent, HTML still refreshes within its 60-second `max-age`.

## 6. Sign-in (identity only)

Sign-in is separate from hosting. Create an OAuth client with **identity scopes only**:

```
scopes: ["openid", "profile", "email"]
redirect_uris: ["https://app.example.com/api/auth/cloudflare/callback"]
```

Set `CLOUDFLARE_CLIENT_ID` and `CLOUDFLARE_CLIENT_SECRET`. The application filters the scope string to `openid profile email`; hosting permissions (`account:read`, `pages:write`, `offline_access`) are never requested or stored.

## 7. Application environment summary

```
APP_URL=https://app.example.com
PORTFOLIO_BASE_URL=https://portfolio.example.com     # or https://example.com (Enterprise)
PORTFOLIO_APEX_ROUTING=                              # 1 only for Enterprise apex mode

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_PUBLIC_BUCKET=staticfolio-public
R2_ARCHIVE_BUCKET=staticfolio-archive
R2_PUBLIC_BASE_URL=https://portfolio.example.com     # or https://r2-origin.example.com
R2_ENDPOINT=                                         # optional

CLOUDFLARE_ZONE_ID=
CLOUDFLARE_API_TOKEN=                                # cache purge

PLAN_FREE_SITE_BYTES=26214400
PLAN_PRO_SITE_BYTES=262144000
PLAN_MAX_SITE_FILES=500
```

The app logs a warning at startup when hosting is not configured, or when the portfolio hostname equals the app hostname without `PORTFOLIO_APEX_ROUTING=1`. Publishing returns a clear customer-facing message instead of faking success.

## 8. Verify

Publish a test portfolio from the app, then:

```bash
# Homepage and nested page, served by R2
curl -sI https://portfolio.example.com/johndoe
curl -s  https://portfolio.example.com/johndoe | head
curl -sI https://portfolio.example.com/johndoe/about

# Versioned assets
curl -sI https://portfolio.example.com/johndoe/assets/site-<hash>.css
```

Expected:

- `200 OK`
- `content-type: text/html; charset=utf-8` for pages
- `cache-control: public, max-age=60, must-revalidate` for HTML
- `cache-control: public, max-age=31536000, immutable` for assets
- `cf-cache-status: MISS` on the first request, `HIT` on the second

Application routes must not be served by R2 (Option B):

```bash
curl -s https://example.com/api/health          # JSON from the app
curl -sI https://example.com/dashboard          # app response / redirect, not R2 HTML
```

Reserved addresses (`/api`, `/dashboard`, `/login`, …) cannot be claimed as usernames; the app rejects them before writing.

### Confirm zero Worker invocations

1. **Workers routes:** Workers & Pages → your zone → Routes. No route should match portfolio paths. API equivalent: `GET /zones/{zone}/workers/routes`.
2. **Worker custom domains:** no Worker bound to the portfolio hostname.
3. **Pages Functions:** no Pages project is used for portfolios.
4. **Analytics:** run a GraphQL query for `workersInvocationsAdaptive` on the zone, visit `/johndoe`, `/johndoe/about` and load its assets, then query again. Expect no rows (zero invocations). The app's codebase contains no Worker and no Pages Function.
5. **Rules simulator:** in Enterprise apex mode, confirm the Origin Rule matches `/johndoe` and does not match `/dashboard`.

These checks require the production Cloudflare account and cannot be executed from the application sandbox.

## 9. Migrating portfolios published to customer Pages accounts

Existing portfolio documents remain in PostgreSQL. For each published portfolio:

1. Keep the old Pages project and its URL until the new one is verified.
2. Publish from the app; it renders from the database and writes to R2 under the customer's username.
3. Verify the new URL (step 8).
4. Update the customer-facing URL and notify the customer.
5. The app cannot delete the customer's Pages project because it no longer holds their account access. The owner can remove it, or leave it as a redirect.

No database reset is required. Legacy `cloudflare_accounts` rows and `custom_domains` rows are retained but unused.

## 10. Troubleshooting

| Symptom | Cause |
| --- | --- |
| `Publishing is temporarily unavailable` | R2 variables missing or the archive bucket does not exist. |
| Publish fails with 403 | API token lacks Object Read & Write for both buckets. |
| Publish fails at verification | `R2_PUBLIC_BASE_URL` custom domain is not Active, or the object was not copied. |
| `/username` returns 404 | Custom domain still initializing, or (apex mode) the Origin Rule does not match / plan is not Enterprise. |
| App pages return R2 HTML | Origin Rule exclusion expression is missing an application route. |
| Stale HTML after publish | Cache purge token/zone missing; wait 60 seconds or fix the token. |
| Worker invocations appear | A Worker route or Pages Function is still bound to the portfolio path. Remove it; do not add a replacement. |
