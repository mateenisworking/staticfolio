import { Pool } from 'pg'
import { config } from './env'

export const pool = new Pool({ connectionString: config.databaseUrl, max: 10 })

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  cf_user_id TEXT UNIQUE,
  email TEXT,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  ip TEXT
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS cloudflare_accounts (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cf_account_id TEXT NOT NULL,
  name TEXT NOT NULL,
  access_token_enc TEXT NOT NULL,
  refresh_token_enc TEXT,
  token_expires_at TIMESTAMPTZ,
  scope TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, cf_account_id)
);

CREATE TABLE IF NOT EXISTS portfolios (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  document JSONB NOT NULL,
  template_id TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  cf_project_name TEXT,
  published_url TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS portfolios_user_idx ON portfolios(user_id);

CREATE TABLE IF NOT EXISTS portfolio_versions (
  id UUID PRIMARY KEY,
  portfolio_id UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  document JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS versions_portfolio_idx ON portfolio_versions(portfolio_id, created_at DESC);

CREATE TABLE IF NOT EXISTS deployments (
  id UUID PRIMARY KEY,
  portfolio_id UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'cloudflare_pages',
  project_name TEXT NOT NULL,
  cf_deployment_id TEXT,
  url TEXT,
  status TEXT NOT NULL,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS deployments_portfolio_idx ON deployments(portfolio_id, created_at DESC);

CREATE TABLE IF NOT EXISTS custom_domains (
  id UUID PRIMARY KEY,
  portfolio_id UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(portfolio_id, domain)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'inactive',
  current_period_end TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS login_events (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  method TEXT NOT NULL,
  ok BOOLEAN NOT NULL,
  detail TEXT,
  ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

/* One professional identity per account, and one primary portfolio. */
ALTER TABLE users ADD COLUMN IF NOT EXISTS profession_id TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_answers JSONB;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS profession_id TEXT;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS is_primary BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS portfolios_one_primary_idx ON portfolios(user_id) WHERE is_primary;

/* Give existing accounts a primary portfolio (their oldest one). */
UPDATE portfolios p SET is_primary = true
WHERE p.id = (
  SELECT id FROM portfolios WHERE user_id = p.user_id ORDER BY created_at ASC LIMIT 1
)
AND NOT EXISTS (SELECT 1 FROM portfolios WHERE user_id = p.user_id AND is_primary);

/* Public portfolio namespaces and R2 publishing state. */
ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (lower(username)) WHERE username IS NOT NULL;

ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS public_slug TEXT;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS active_deployment_id UUID;
CREATE UNIQUE INDEX IF NOT EXISTS portfolios_public_slug_idx ON portfolios(user_id, public_slug) WHERE public_slug IS NOT NULL;

ALTER TABLE deployments ALTER COLUMN provider SET DEFAULT 'r2';
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS version_id TEXT;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS object_prefix TEXT;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS file_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS bytes BIGINT NOT NULL DEFAULT 0;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS manifest JSONB;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS previous_deployment_id UUID;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'publish';
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS activated_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS portfolio_usage (
  portfolio_id UUID PRIMARY KEY REFERENCES portfolios(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_count INTEGER NOT NULL DEFAULT 0,
  bytes BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`

export async function migrate(): Promise<void> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(schema)
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function waitForDatabase(attempts = 30): Promise<void> {
  let lastError: unknown
  for (let i = 0; i < attempts; i += 1) {
    try {
      await pool.query('SELECT 1')
      return
    } catch (err) {
      lastError = err
      await new Promise((r) => setTimeout(r, 1000))
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Database unavailable')
}

export interface UserRow {
  id: string
  cf_user_id: string | null
  email: string | null
  name: string | null
  username: string | null
  profession_id: string | null
  onboarding_answers: unknown
  onboarding_completed_at: string | null
  created_at: string
}

export interface CloudflareAccountRow {
  id: string
  user_id: string
  cf_account_id: string
  name: string
  access_token_enc: string
  refresh_token_enc: string | null
  token_expires_at: string | null
  scope: string | null
}

export interface PortfolioRow {
  id: string
  user_id: string
  name: string
  document: unknown
  template_id: string
  profession_id: string | null
  is_primary: boolean
  revision: number
  cf_project_name: string | null
  public_slug: string | null
  active_deployment_id: string | null
  published_url: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface DeploymentRow {
  id: string
  portfolio_id: string
  user_id: string
  provider: string
  project_name: string
  cf_deployment_id: string | null
  version_id: string | null
  object_prefix: string | null
  url: string | null
  status: string
  error: string | null
  file_count: number
  bytes: string | number
  manifest: unknown
  previous_deployment_id: string | null
  kind: string
  activated_at: string | null
  created_at: string
}

export interface SubscriptionRow {
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: string
  status: string
  current_period_end: string | null
}
