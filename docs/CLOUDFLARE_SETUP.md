# Cloudflare OAuth & Pages setup

Staticfolio signs users in with Cloudflare and publishes to their own Cloudflare Pages account. Both use the same OAuth client.

## 1. Create an OAuth client

Cloudflare OAuth clients are created through the API with an account-scoped API token that can manage OAuth clients (Cloudflare dashboard → My Profile → API Tokens).

```bash
curl -X POST "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/oauth_clients" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_TOKEN" \
  -d '{
    "client_name": "Staticfolio",
    "grant_types": ["authorization_code"],
    "redirect_uris": ["https://YOUR_APP_ORIGIN/api/auth/cloudflare/callback"],
    "scopes": ["openid", "profile", "email", "offline_access", "account:read", "pages:write"],
    "response_types": ["code"],
    "token_endpoint_auth_method": "client_secret_basic"
  }'
```

Notes:

- `redirect_uris` must match `APP_URL` exactly. In the Base44 sandbox, `APP_URL` is `https://3000-<public host suffix>`; the suffix changes if the sandbox is recreated, so register the new callback URL when that happens.
- OAuth scope labels follow Cloudflare's OAuth scope list (`GET /oauth/scopes`). The defaults above are what Staticfolio requests; the list is configurable with `CLOUDFLARE_OAUTH_SCOPES` and must match the scopes registered on the client. `account:read` identifies the account, `pages:write` allows Pages project and deployment creation, `offline_access` provides a refresh token.
- `openid profile email` are only used for identity (`/oauth2/userinfo`). If they are not registered, sign-in still works using the account name as identity.

Store the returned `client_id` and `client_secret` as `CLOUDFLARE_CLIENT_ID` and `CLOUDFLARE_CLIENT_SECRET` in the app's secret store. They are read server-side only.

## 2. What Staticfolio does with the token

Endpoints used (all against `https://api.cloudflare.com/client/v4`):

| Purpose | Endpoint | Permission |
| --- | --- | --- |
| List accounts | `GET /accounts` | `account:read` |
| Reuse/create the Pages project | `GET/POST /accounts/{id}/pages/projects` | Pages write |
| Upload a deployment | `POST /accounts/{id}/pages/projects/{project}/deployments` (multipart: `manifest` + file blobs named by hash) | Pages write |
| Add / check / remove a domain | `.../pages/projects/{project}/domains[/{domain}]` | Pages write |

Deployment files are generated server-side by `renderPortfolio()` and uploaded as a Direct Upload manifest: each file is hashed (32 hex chars of SHA-256) and the manifest maps `/path` → hash. The Pages project name is derived once per portfolio (`<slug>-<portfolio id prefix>`) and stored, so redeploying updates the same project instead of creating duplicates.

The live URL is `https://<project>.pages.dev`. The deployment hash URL is also recorded in deployment history.

## 3. Custom domains

Custom domains are a Pro feature. After the portfolio is published, `POST .../domains` registers the domain on the Pages project. Cloudflare reports `initializing`/`pending` until DNS is pointed at the project; the Publish page shows the required CNAME and a "Check domain status" action that re-reads the status from Cloudflare. A domain is only shown as connected when Cloudflare reports `active`.

## 4. Billing (optional)

1. Create a recurring price in Stripe (e.g. $19/month) and copy its `price_...` id to `STRIPE_PRICE_ID`.
2. Set `STRIPE_SECRET_KEY`.
3. Add a webhook endpoint at `${APP_URL}/api/billing/webhook` for `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` and `invoice.payment_failed`. Copy the signing secret to `STRIPE_WEBHOOK_SECRET`.

Entitlements are enforced server-side; nothing is unlocked client-side.

## 5. Troubleshooting

| Symptom | Cause |
| --- | --- |
| "Cloudflare sign-in is not configured" | `CLOUDFLARE_CLIENT_ID` / `CLOUDFLARE_CLIENT_SECRET` missing. |
| OAuth redirects to an error page | `redirect_uris` on the client does not match `APP_URL/api/auth/cloudflare/callback`. |
| "The Cloudflare sign-in attempt expired" | State cookie missing/expired (10 minutes), or cookies blocked. |
| Publish returns 403 | Token lacks Pages write, or the user declined the scope. Reconnect. |
| Publish returns 401 | Refresh token revoked or expired. Reconnect Cloudflare. |
| No accounts listed after sign-in | The Cloudflare user has no account membership, or `account:read` was not granted. |
| Domain stuck on `pending` | DNS not pointed at `<project>.pages.dev` yet, or Cloudflare has not verified it. |
