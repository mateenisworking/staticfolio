import { pool, type SubscriptionRow } from './db'
import { config } from './env'

export interface Entitlements {
  plan: 'free' | 'pro'
  status: string
  maxPortfolios: number
  /** Publishing limits, configurable with PLAN_* environment variables. */
  maxSiteBytes: number
  maxSiteFiles: number
  branding: boolean
  currentPeriodEnd: string | null
}

const FREE_MAX_PORTFOLIOS = 1

export async function getSubscription(userId: string): Promise<SubscriptionRow | null> {
  const result = await pool.query<SubscriptionRow>('SELECT * FROM subscriptions WHERE user_id = $1', [userId])
  return result.rows[0] ?? null
}

export function isPro(sub: SubscriptionRow | null): boolean {
  if (!sub) return false
  return sub.plan === 'pro' && ['active', 'trialing', 'past_due'].includes(sub.status)
}

export function entitlementsFor(sub: SubscriptionRow | null): Entitlements {
  const pro = isPro(sub)
  return {
    plan: pro ? 'pro' : 'free',
    status: sub?.status ?? 'inactive',
    maxPortfolios: pro ? Number.MAX_SAFE_INTEGER : FREE_MAX_PORTFOLIOS,
    maxSiteBytes: pro ? config.limits.proSiteBytes : config.limits.freeSiteBytes,
    maxSiteFiles: config.limits.maxSiteFiles,
    branding: !pro,
    currentPeriodEnd: sub?.current_period_end ?? null,
  }
}

export async function entitlementsForUser(userId: string): Promise<Entitlements> {
  return entitlementsFor(await getSubscription(userId))
}

export async function countPortfolios(userId: string): Promise<number> {
  const result = await pool.query<{ count: string }>('SELECT count(*)::text AS count FROM portfolios WHERE user_id = $1', [userId])
  return Number(result.rows[0]?.count ?? 0)
}
