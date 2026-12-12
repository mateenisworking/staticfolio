import type { NextFunction, Request, Response } from 'express'
import { config } from './env'
import { pool, type UserRow } from './db'
import { randomToken, sha256, timingSafeEqualString } from './crypto'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserRow
      sessionToken?: string
      csrfToken?: string
    }
  }
}

export const SESSION_COOKIE = 'sf_session'
export const CSRF_COOKIE = 'sf_csrf'
export const OAUTH_STATE_COOKIE = 'sf_oauth_state'
export const OAUTH_VERIFIER_COOKIE = 'sf_oauth_verifier'

function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: config.appUrl.startsWith('https://'),
    path: '/',
    maxAge: maxAgeMs,
  }
}

export function ensureCsrfCookie(req: Request, res: Response): string {
  const existing = req.cookies?.[CSRF_COOKIE]
  if (typeof existing === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(existing)) return existing
  const token = randomToken(24)
  res.cookie(CSRF_COOKIE, token, { ...cookieOptions(1000 * 60 * 60 * 24 * 30), httpOnly: false })
  return token
}

export async function createSession(req: Request, res: Response, userId: string): Promise<void> {
  const token = randomToken(32)
  const expires = new Date(Date.now() + config.sessionDays * 24 * 60 * 60 * 1000)
  await pool.query(
    'INSERT INTO sessions (id, user_id, token_hash, expires_at, user_agent, ip) VALUES ($1,$2,$3,$4,$5,$6)',
    [crypto.randomUUID(), userId, sha256(token), expires, (req.headers['user-agent'] || '').slice(0, 400), req.ip || ''],
  )
  res.cookie(SESSION_COOKIE, token, cookieOptions(config.sessionDays * 24 * 60 * 60 * 1000))
  ensureCsrfCookie(req, res)
  req.sessionToken = token
}

export async function destroySession(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE]
  if (typeof token === 'string' && token) {
    await pool.query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)])
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' })
}

export async function loadSession(req: Request): Promise<UserRow | null> {
  const token = req.cookies?.[SESSION_COOKIE]
  if (typeof token !== 'string' || !token) return null
  const result = await pool.query<UserRow>(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now() LIMIT 1`,
    [sha256(token)],
  )
  return result.rows[0] ?? null
}

export async function attachUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    req.user = (await loadSession(req)) ?? undefined
    ensureCsrfCookie(req, res)
    next()
  } catch (err) {
    next(err)
  }
}

export function requireUser(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' })
    return
  }
  next()
}

/** Double-submit CSRF check for every state-changing request. */
export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  if (req.path.startsWith('/api/billing/webhook')) return next()
  if (req.path.startsWith('/api/auth/cloudflare/callback')) return next()
  const cookieToken = req.cookies?.[CSRF_COOKIE]
  const headerToken = req.headers['x-csrf-token']
  if (typeof cookieToken !== 'string' || typeof headerToken !== 'string' || !timingSafeEqualString(cookieToken, headerToken)) {
    res.status(403).json({ error: 'Invalid CSRF token. Reload the page and try again.' })
    return
  }
  req.csrfToken = cookieToken
  next()
}

export async function logLogin(userId: string | null, method: string, ok: boolean, detail: string, ip: string): Promise<void> {
  try {
    await pool.query('INSERT INTO login_events (id, user_id, method, ok, detail, ip) VALUES ($1,$2,$3,$4,$5,$6)', [
      crypto.randomUUID(),
      userId,
      method,
      ok,
      detail.slice(0, 300),
      ip,
    ])
  } catch {
    // login auditing must never block authentication
  }
}
