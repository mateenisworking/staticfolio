import { pool } from './db'

/**
 * Usernames are the public portfolio namespace: /{username} is the R2 object
 * key itself, so the address must be safe as an object key and must never
 * shadow an application route.
 *
 * This list is derived from the application's own routes (src/App.tsx), the
 * build output paths and common infrastructure names. Keep it in sync when a
 * top-level route is added.
 */
export const RESERVED_USERNAMES = new Set<string>([
  // Application routes
  'api',
  'auth',
  'admin',
  'dashboard',
  'editor',
  'settings',
  'templates',
  'pricing',
  'login',
  'signup',
  'register',
  'logout',
  'onboarding',
  'publish',
  'account',
  'billing',
  'checkout',
  'webhook',
  'health',
  // Marketing and support pages
  'about',
  'contact',
  'privacy',
  'terms',
  'help',
  'support',
  'docs',
  'blog',
  'status',
  // Build output and infrastructure
  'assets',
  'static',
  'images',
  'fonts',
  'favicon',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'index.html',
  'r2',
  'cdn',
  'mail',
  'www',
  'app',
  'staticfolio',
  'portfolio',
  'portfolios',
])

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase()
}

export interface UsernameCheck {
  ok: boolean
  username: string
  reason?: string
}

export function validateUsername(raw: string): UsernameCheck {
  const username = normalizeUsername(raw)
  if (!username) return { ok: false, username, reason: 'Choose an address for your portfolio.' }
  if (username.length < 3) return { ok: false, username, reason: 'Use at least 3 characters.' }
  if (username.length > 30) return { ok: false, username, reason: 'Use 30 characters or fewer.' }
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(username)) {
    return { ok: false, username, reason: 'Use lowercase letters, numbers and hyphens.' }
  }
  if (username.includes('--')) return { ok: false, username, reason: 'Use single hyphens only.' }
  if (RESERVED_USERNAMES.has(username)) return { ok: false, username, reason: 'That address is reserved.' }
  return { ok: true, username }
}

export async function isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean> {
  const result = await pool.query(
    'SELECT 1 FROM users WHERE lower(username) = $1 AND ($2::uuid IS NULL OR id <> $2) LIMIT 1',
    [normalizeUsername(username), excludeUserId ?? null],
  )
  return (result.rowCount ?? 0) === 0
}

export type ClaimResult = { ok: true; username: string } | { ok: false; reason: 'taken' | 'invalid'; message: string }

/** Race-safe claim: the unique index on lower(username) is the final arbiter. */
export async function claimUsername(userId: string, raw: string): Promise<ClaimResult> {
  const check = validateUsername(raw)
  if (!check.ok) return { ok: false, reason: 'invalid', message: check.reason || 'That address cannot be used.' }
  try {
    await pool.query('UPDATE users SET username = $1 WHERE id = $2', [check.username, userId])
    return { ok: true, username: check.username }
  } catch (err) {
    if ((err as { code?: string }).code === '23505') {
      return { ok: false, reason: 'taken', message: 'That address is already taken.' }
    }
    throw err
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30)
    .replace(/-+$/g, '')
}

/** A friendly starting address derived from the person's name or email. */
export function suggestUsername(name: string, email: string): string {
  let base = slugify(name)
  if (base.length < 3) base = slugify((email || '').split('@')[0] || '')
  if (base.length < 3) base = 'portfolio'
  if (RESERVED_USERNAMES.has(base)) base = `p-${base}`
  return base.slice(0, 30)
}

/**
 * Give a new account an address so publishing works without an extra step.
 * Never overwrites an existing username and tolerates races.
 */
export async function assignSuggestedUsername(userId: string, name: string, email: string): Promise<string | null> {
  const current = await pool.query<{ username: string | null }>('SELECT username FROM users WHERE id = $1', [userId])
  if (current.rows[0]?.username) return current.rows[0].username

  const base = suggestUsername(name, email)
  const candidates = [base, ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${base}-${n}`)]
  for (const candidate of candidates) {
    try {
      const result = await pool.query<{ username: string }>(
        'UPDATE users SET username = $1 WHERE id = $2 AND username IS NULL RETURNING username',
        [candidate, userId],
      )
      if (result.rows[0]) return result.rows[0].username
      return null
    } catch (err) {
      if ((err as { code?: string }).code !== '23505') throw err
    }
  }
  return null
}
