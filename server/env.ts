import crypto from 'node:crypto'

function env(name: string, fallback = ''): string {
  const value = process.env[name]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

const isProduction = env('NODE_ENV') === 'production'

export const config = {
  isProduction,
  port: Number(env('PORT', '8787')),
  appUrl: env('APP_URL', 'http://localhost:3000').replace(/\/$/, ''),
  databaseUrl: env('DATABASE_URL', 'postgres://staticfolio:staticfolio@db:5432/staticfolio'),
  sessionSecret: env('SESSION_SECRET', 'development-only-session-secret-change-me'),
  tokenKey: env('TOKEN_ENCRYPTION_KEY', 'development-only-token-key-change-me'),
  sessionDays: 30,

  cloudflare: {
    clientId: env('CLOUDFLARE_CLIENT_ID'),
    clientSecret: env('CLOUDFLARE_CLIENT_SECRET'),
    scopes: env('CLOUDFLARE_OAUTH_SCOPES', 'openid profile email offline_access account:read pages:write'),
    apiBase: env('CLOUDFLARE_API_BASE', 'https://api.cloudflare.com/client/v4'),
    authUrl: 'https://dash.cloudflare.com/oauth2/auth',
    tokenUrl: 'https://dash.cloudflare.com/oauth2/token',
    revokeUrl: 'https://dash.cloudflare.com/oauth2/revoke',
    userinfoUrl: 'https://dash.cloudflare.com/oauth2/userinfo',
  },

  stripe: {
    secretKey: env('STRIPE_SECRET_KEY'),
    webhookSecret: env('STRIPE_WEBHOOK_SECRET'),
    priceId: env('STRIPE_PRICE_ID'),
    priceMonthlyCents: Number(env('PRICE_MONTHLY_CENTS', '1900')),
  },

  /**
   * Preview-only sign-in. Disabled unless the platform's preview flag is
   * exactly "1" (or DEV_AUTH=1 for a local sandbox). Never enabled in
   * production builds, and it always creates a normal database session.
   */
  devAuth: env('BASE44_PREVIEW_MODE') === '1' || env('DEV_AUTH') === '1',

  get cloudflareConfigured(): boolean {
    return Boolean(this.cloudflare.clientId && this.cloudflare.clientSecret)
  },
  get billingConfigured(): boolean {
    return Boolean(this.stripe.secretKey && this.stripe.priceId)
  },
}

export function assertRuntimeSecrets(): string[] {
  const warnings: string[] = []
  if (!config.cloudflareConfigured) warnings.push('Cloudflare OAuth is not configured (CLOUDFLARE_CLIENT_ID / CLOUDFLARE_CLIENT_SECRET).')
  if (!config.billingConfigured) warnings.push('Stripe billing is not configured (STRIPE_SECRET_KEY / STRIPE_PRICE_ID).')
  return warnings
}

export function secretKeyBytes(): Buffer {
  return crypto.createHash('sha256').update(config.tokenKey).digest()
}

export function signValue(value: string): string {
  return crypto.createHmac('sha256', config.sessionSecret).update(value).digest('base64url')
}

export function verifySigned(value: string, signature: string): boolean {
  const expected = signValue(value)
  const a = Buffer.from(expected)
  const b = Buffer.from(signature || '')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
