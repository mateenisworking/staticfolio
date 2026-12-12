import crypto from 'node:crypto'

function env(name: string, fallback = ''): string {
  const value = process.env[name]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function numberEnv(name: string, fallback: number): number {
  const parsed = Number(env(name, String(fallback)))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

const isProduction = env('NODE_ENV') === 'production'
const appUrl = env('APP_URL', 'http://localhost:3000').replace(/\/$/, '')

/** Sign-in is identity only: hosting scopes are obsolete and always dropped. */
function identityScopes(raw: string): string {
  const allowed = new Set(['openid', 'profile', 'email'])
  const scopes = raw.split(/\s+/).filter((scope) => allowed.has(scope))
  return scopes.length ? [...new Set(scopes)].join(' ') : 'openid profile email'
}

export const config = {
  isProduction,
  port: Number(env('PORT', '8787')),
  appUrl,
  databaseUrl: env('DATABASE_URL', 'postgres://staticfolio:staticfolio@db:5432/staticfolio'),
  sessionSecret: env('SESSION_SECRET', 'development-only-session-secret-change-me'),
  tokenKey: env('TOKEN_ENCRYPTION_KEY', 'development-only-token-key-change-me'),
  sessionDays: 30,

  /**
   * Customer-facing origin for published portfolios. It may be a dedicated
   * hostname attached directly to the public bucket (works on every plan) or
   * the main domain when an Enterprise Origin Rule sends portfolio paths to
   * the bucket. The app never invents a domain: it uses whatever is configured.
   */
  portfolioBaseUrl: env('PORTFOLIO_BASE_URL', appUrl).replace(/\/$/, ''),
  /** Set to "1" only when the main domain really routes portfolio paths to R2. */
  portfolioApexRouting: env('PORTFOLIO_APEX_ROUTING') === '1',

  /** Sign-in identity provider (OAuth). Hosting never uses these tokens. */
  identity: {
    clientId: env('CLOUDFLARE_CLIENT_ID'),
    clientSecret: env('CLOUDFLARE_CLIENT_SECRET'),
    scopes: identityScopes(env('CLOUDFLARE_OAUTH_SCOPES', 'openid profile email')),
    authUrl: 'https://dash.cloudflare.com/oauth2/auth',
    tokenUrl: 'https://dash.cloudflare.com/oauth2/token',
    userinfoUrl: 'https://dash.cloudflare.com/oauth2/userinfo',
  },

  /** Staticfolio-managed object storage (S3-compatible Cloudflare R2). */
  storage: {
    accountId: env('R2_ACCOUNT_ID'),
    accessKeyId: env('R2_ACCESS_KEY_ID'),
    secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
    region: env('R2_REGION', 'auto'),
    endpoint: env('R2_ENDPOINT'),
    publicBucket: env('R2_PUBLIC_BUCKET'),
    archiveBucket: env('R2_ARCHIVE_BUCKET'),
    /** Internal delivery origin (the bucket's custom domain), used for verification. */
    publicBaseUrl: env('R2_PUBLIC_BASE_URL').replace(/\/$/, ''),
  },

  /** Native cache purge (no Worker involved). */
  cache: {
    apiToken: env('CLOUDFLARE_API_TOKEN'),
    zoneId: env('CLOUDFLARE_ZONE_ID'),
  },

  stripe: {
    secretKey: env('STRIPE_SECRET_KEY'),
    webhookSecret: env('STRIPE_WEBHOOK_SECRET'),
    priceId: env('STRIPE_PRICE_ID'),
    priceMonthlyCents: Number(env('PRICE_MONTHLY_CENTS', '1900')),
  },

  /** Configurable publishing limits, enforced server-side. */
  limits: {
    freeSiteBytes: numberEnv('PLAN_FREE_SITE_BYTES', 25 * 1024 * 1024),
    proSiteBytes: numberEnv('PLAN_PRO_SITE_BYTES', 250 * 1024 * 1024),
    maxSiteFiles: numberEnv('PLAN_MAX_SITE_FILES', 500),
  },

  /**
   * Preview-only sign-in. Disabled unless the platform's preview flag is
   * exactly "1" (or DEV_AUTH=1 for a local sandbox). Never enabled in
   * production builds, and it always creates a normal database session.
   */
  devAuth: env('BASE44_PREVIEW_MODE') === '1' || env('DEV_AUTH') === '1',

  get signInConfigured(): boolean {
    return Boolean(this.identity.clientId && this.identity.clientSecret)
  },
  get billingConfigured(): boolean {
    return Boolean(this.stripe.secretKey && this.stripe.priceId)
  },
  get storageConfigured(): boolean {
    return Boolean(
      this.storage.endpoint &&
        this.storage.accessKeyId &&
        this.storage.secretAccessKey &&
        this.storage.publicBucket &&
        this.storage.archiveBucket,
    )
  },
  get cachePurgeConfigured(): boolean {
    return Boolean(this.cache.apiToken && this.cache.zoneId)
  },
}

export function storageEndpoint(): string {
  if (config.storage.endpoint) return config.storage.endpoint.replace(/\/$/, '')
  if (config.storage.accountId) return `https://${config.storage.accountId}.r2.cloudflarestorage.com`
  return ''
}

export function archiveBucketName(): string {
  if (config.storage.archiveBucket) return config.storage.archiveBucket
  if (config.storage.publicBucket) return `${config.storage.publicBucket}-archive`
  return ''
}

export function assertRuntimeSecrets(): string[] {
  const warnings: string[] = []
  if (!config.signInConfigured) warnings.push('Sign-in is not configured (CLOUDFLARE_CLIENT_ID / CLOUDFLARE_CLIENT_SECRET).')
  if (!config.billingConfigured) warnings.push('Stripe billing is not configured (STRIPE_SECRET_KEY / STRIPE_PRICE_ID).')
  if (!config.storageConfigured) {
    warnings.push(
      'Portfolio hosting is not configured (R2_ENDPOINT or R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_PUBLIC_BUCKET). Publishing stays unavailable until it is.',
    )
  }
  if (config.storageConfigured && !config.portfolioApexRouting) {
    try {
      const portfolioHost = new URL(config.portfolioBaseUrl).host
      const appHost = new URL(config.appUrl).host
      if (portfolioHost === appHost) {
        warnings.push(
          'PORTFOLIO_BASE_URL shares the app hostname. On Free/Pro/Business plans portfolio paths cannot be routed to R2 without a Worker; use a dedicated hostname or set PORTFOLIO_APEX_ROUTING=1 after configuring an Enterprise Origin Rule.',
        )
      }
    } catch {
      warnings.push('PORTFOLIO_BASE_URL is not a valid absolute URL.')
    }
  }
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
