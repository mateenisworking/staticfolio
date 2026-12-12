import { Router, type Request, type Response } from 'express'
import crypto from 'node:crypto'
import { config } from '../env'
import { pool, type CloudflareAccountRow, type UserRow } from '../db'
import { encryptSecret, pkcePair, randomToken, timingSafeEqualString } from '../crypto'
import {
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  SESSION_COOKIE,
  createSession,
  destroySession,
  ensureCsrfCookie,
  logLogin,
} from '../auth'
import { buildAuthorizationUrl, exchangeCode, fetchUserinfo, listAccounts, revokeToken } from '../cloudflare'
import { countPortfolios, entitlementsForUser } from '../entitlements'
import { rateLimit } from '../rate-limit'

export const authRouter = Router()

function redirectError(res: Response, message: string): void {
  res.redirect(`${config.appUrl}/login?error=${encodeURIComponent(message)}`)
}

authRouter.get('/api/config', (_req, res) => {
  res.json({
    cloudflareConfigured: config.cloudflareConfigured,
    billingConfigured: config.billingConfigured,
    devAuthEnabled: config.devAuth,
    oauthScopes: config.cloudflare.scopes,
    priceMonthlyCents: config.stripe.priceMonthlyCents,
  })
})

authRouter.get('/api/me', async (req, res, next) => {
  try {
    ensureCsrfCookie(req, res)
    if (!req.user) {
      res.json({ user: null, cloudflare: { connected: false, accounts: [] }, entitlements: null, portfolioCount: 0 })
      return
    }
    const [accounts, entitlements, count, primary] = await Promise.all([
      pool.query<CloudflareAccountRow>(
        'SELECT id, cf_account_id, name, scope, token_expires_at FROM cloudflare_accounts WHERE user_id = $1 ORDER BY created_at ASC',
        [req.user.id],
      ),
      entitlementsForUser(req.user.id),
      countPortfolios(req.user.id),
      pool.query<{ id: string }>('SELECT id FROM portfolios WHERE user_id = $1 AND is_primary LIMIT 1', [req.user.id]),
    ])
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        professionId: req.user.profession_id,
        onboardingCompleted: Boolean(req.user.onboarding_completed_at),
      },
      cloudflare: {
        connected: accounts.rows.length > 0,
        configured: config.cloudflareConfigured,
        accounts: accounts.rows.map((a) => ({
          id: a.cf_account_id,
          name: a.name,
          expiresAt: a.token_expires_at,
          scope: a.scope,
        })),
      },
      entitlements,
      portfolioCount: count,
      primaryPortfolioId: primary.rows[0]?.id ?? null,
      billingConfigured: config.billingConfigured,
      priceMonthlyCents: config.stripe.priceMonthlyCents,
    })
  } catch (err) {
    next(err)
  }
})

authRouter.get(
  '/api/auth/cloudflare/start',
  rateLimit({ name: 'oauth-start', windowMs: 60_000, max: 20 }),
  (_req, res) => {
    if (!config.cloudflareConfigured) {
      redirectError(res, 'Cloudflare sign-in is not configured on this deployment yet.')
      return
    }
    const state = randomToken(24)
    const { verifier, challenge } = pkcePair()
    const opts = { httpOnly: true, sameSite: 'lax' as const, secure: config.appUrl.startsWith('https://'), path: '/', maxAge: 10 * 60 * 1000 }
    res.cookie(OAUTH_STATE_COOKIE, state, opts)
    res.cookie(OAUTH_VERIFIER_COOKIE, verifier, opts)
    res.redirect(buildAuthorizationUrl(state, challenge))
  },
)

authRouter.get(
  '/api/auth/cloudflare/callback',
  rateLimit({ name: 'oauth-callback', windowMs: 60_000, max: 20 }),
  async (req: Request, res: Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code : ''
    const state = typeof req.query.state === 'string' ? req.query.state : ''
    const oauthError = typeof req.query.error === 'string' ? req.query.error : ''
    const storedState = req.cookies?.[OAUTH_STATE_COOKIE]
    const verifier = req.cookies?.[OAUTH_VERIFIER_COOKIE]
    res.clearCookie(OAUTH_STATE_COOKIE, { path: '/' })
    res.clearCookie(OAUTH_VERIFIER_COOKIE, { path: '/' })

    if (oauthError) {
      await logLogin(null, 'cloudflare', false, `denied: ${oauthError}`, req.ip || '')
      redirectError(res, 'Cloudflare authorization was cancelled or denied.')
      return
    }
    if (!code || !storedState || !verifier || !timingSafeEqualString(state, String(storedState))) {
      await logLogin(null, 'cloudflare', false, 'invalid state or missing code', req.ip || '')
      redirectError(res, 'The Cloudflare sign-in attempt expired. Please try again.')
      return
    }

    try {
      const token = await exchangeCode(code, verifier)
      const [userinfo, accounts] = await Promise.all([fetchUserinfo(token.access_token), listAccounts(token.access_token)])
      const cfUserId = userinfo.sub || (accounts[0] ? `cf-account-${accounts[0].id}` : '')
      if (!cfUserId) {
        redirectError(res, 'Could not identify your Cloudflare account. Please try again.')
        return
      }

      const existing = await pool.query<UserRow>('SELECT * FROM users WHERE cf_user_id = $1', [cfUserId])
      let user = existing.rows[0]
      if (user) {
        await pool.query('UPDATE users SET email = COALESCE($2, email), name = COALESCE($3, name), last_login_at = now() WHERE id = $1', [
          user.id,
          userinfo.email ?? null,
          userinfo.name ?? accounts[0]?.name ?? null,
        ])
        user = { ...user, email: userinfo.email ?? user.email, name: userinfo.name ?? user.name }
      } else {
        const inserted = await pool.query<UserRow>(
          `INSERT INTO users (id, cf_user_id, email, name, last_login_at) VALUES ($1,$2,$3,$4,now()) RETURNING *`,
          [crypto.randomUUID(), cfUserId, userinfo.email ?? null, userinfo.name ?? accounts[0]?.name ?? null],
        )
        user = inserted.rows[0]
      }

      const expiresAt = token.expires_in ? new Date(Date.now() + Math.max(30, token.expires_in - 60) * 1000) : null
      for (const account of accounts) {
        await pool.query(
          `INSERT INTO cloudflare_accounts (id, user_id, cf_account_id, name, access_token_enc, refresh_token_enc, token_expires_at, scope, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,now())
           ON CONFLICT (user_id, cf_account_id) DO UPDATE SET name = EXCLUDED.name,
             access_token_enc = EXCLUDED.access_token_enc,
             refresh_token_enc = COALESCE(EXCLUDED.refresh_token_enc, cloudflare_accounts.refresh_token_enc),
             token_expires_at = EXCLUDED.token_expires_at, scope = EXCLUDED.scope, updated_at = now()`,
          [
            crypto.randomUUID(),
            user.id,
            account.id,
            account.name,
            encryptSecret(token.access_token),
            token.refresh_token ? encryptSecret(token.refresh_token) : null,
            expiresAt,
            token.scope ?? config.cloudflare.scopes,
          ],
        )
      }

      await createSession(req, res, user.id)
      await logLogin(user.id, 'cloudflare', true, accounts.length ? `${accounts.length} account(s)` : 'no accounts', req.ip || '')
      res.redirect(`${config.appUrl}/dashboard?connected=1`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Cloudflare sign-in failed.'
      await logLogin(null, 'cloudflare', false, message, req.ip || '')
      redirectError(res, message)
    }
  },
)

/** Preview-only sign-in. Requires BASE44_PREVIEW_MODE=1 or DEV_AUTH=1. */
authRouter.post(
  '/api/auth/dev',
  rateLimit({ name: 'dev-auth', windowMs: 60_000, max: 10 }),
  async (req, res, next) => {
    if (!config.devAuth) {
      res.status(404).json({ error: 'Not available' })
      return
    }
    try {
      const label = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim().slice(0, 60) : 'Preview User'
      const existing = await pool.query<UserRow>('SELECT * FROM users WHERE cf_user_id = $1', ['dev-preview-user'])
      let user = existing.rows[0]
      if (!user) {
        const inserted = await pool.query<UserRow>(
          `INSERT INTO users (id, cf_user_id, email, name, last_login_at) VALUES ($1,$2,$3,$4,now()) RETURNING *`,
          [crypto.randomUUID(), 'dev-preview-user', 'preview@staticfolio.local', label],
        )
        user = inserted.rows[0]
      } else {
        await pool.query('UPDATE users SET last_login_at = now() WHERE id = $1', [user.id])
      }
      await createSession(req, res, user.id)
      await logLogin(user.id, 'dev', true, 'preview sign-in', req.ip || '')
      res.json({ ok: true })
    } catch (err) {
      next(err)
    }
  },
)

authRouter.post('/api/auth/logout', async (req, res, next) => {
  try {
    await destroySession(req, res)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

authRouter.delete('/api/cloudflare', async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' })
      return
    }
    const accounts = await pool.query<CloudflareAccountRow>('SELECT * FROM cloudflare_accounts WHERE user_id = $1', [req.user.id])
    for (const account of accounts.rows) {
      const { decryptSecret } = await import('../crypto')
      const token = decryptSecret(account.access_token_enc)
      if (token) await revokeToken(token)
    }
    await pool.query('DELETE FROM cloudflare_accounts WHERE user_id = $1', [req.user.id])
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: '/' })
}
