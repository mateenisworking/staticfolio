import { Router, type Request, type Response } from 'express'
import crypto from 'node:crypto'
import { config } from '../env'
import { pool, type UserRow } from '../db'
import { pkcePair, randomToken, timingSafeEqualString } from '../crypto'
import { OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE, SESSION_COOKIE, createSession, destroySession, ensureCsrfCookie, logLogin } from '../auth'
import { buildAuthorizationUrl, exchangeCode, fetchUserinfo } from '../identity'
import { countPortfolios, entitlementsForUser } from '../entitlements'
import { rateLimit } from '../rate-limit'

export const authRouter = Router()

function redirectError(res: Response, message: string): void {
  res.redirect(`${config.appUrl}/login?error=${encodeURIComponent(message)}`)
}

authRouter.get('/api/config', (_req, res) => {
  res.json({
    signInConfigured: config.signInConfigured,
    billingConfigured: config.billingConfigured,
    devAuthEnabled: config.devAuth,
    publishingConfigured: config.storageConfigured,
    portfolioBaseUrl: config.portfolioBaseUrl,
    priceMonthlyCents: config.stripe.priceMonthlyCents,
  })
})

authRouter.get('/api/me', async (req, res, next) => {
  try {
    ensureCsrfCookie(req, res)
    if (!req.user) {
      res.json({
        user: null,
        entitlements: null,
        portfolioCount: 0,
        publishingConfigured: config.storageConfigured,
        portfolioBaseUrl: config.portfolioBaseUrl,
      })
      return
    }
    const [entitlements, count, primary] = await Promise.all([
      entitlementsForUser(req.user.id),
      countPortfolios(req.user.id),
      pool.query<{ id: string; published_url: string | null }>(
        'SELECT id, published_url FROM portfolios WHERE user_id = $1 AND is_primary LIMIT 1',
        [req.user.id],
      ),
    ])
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        username: req.user.username,
        professionId: req.user.profession_id,
        onboardingCompleted: Boolean(req.user.onboarding_completed_at),
      },
      entitlements,
      portfolioCount: count,
      primaryPortfolioId: primary.rows[0]?.id ?? null,
      primaryPortfolioUrl: primary.rows[0]?.published_url ?? null,
      publishingConfigured: config.storageConfigured,
      portfolioBaseUrl: config.portfolioBaseUrl,
      billingConfigured: config.billingConfigured,
      priceMonthlyCents: config.stripe.priceMonthlyCents,
    })
  } catch (err) {
    next(err)
  }
})

authRouter.get('/api/auth/cloudflare/start', rateLimit({ name: 'oauth-start', windowMs: 60_000, max: 20 }), (_req, res) => {
  if (!config.signInConfigured) {
    redirectError(res, 'Sign-in is not available right now.')
    return
  }
  const state = randomToken(24)
  const { verifier, challenge } = pkcePair()
  const opts = { httpOnly: true, sameSite: 'lax' as const, secure: config.appUrl.startsWith('https://'), path: '/', maxAge: 10 * 60 * 1000 }
  res.cookie(OAUTH_STATE_COOKIE, state, opts)
  res.cookie(OAUTH_VERIFIER_COOKIE, verifier, opts)
  res.redirect(buildAuthorizationUrl(state, challenge))
})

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
      await logLogin(null, 'identity', false, `denied: ${oauthError}`, req.ip || '')
      redirectError(res, 'Sign-in was cancelled.')
      return
    }
    if (!code || !storedState || !verifier || !timingSafeEqualString(state, String(storedState))) {
      await logLogin(null, 'identity', false, 'invalid state or missing code', req.ip || '')
      redirectError(res, 'The sign-in attempt expired. Please try again.')
      return
    }

    try {
      const token = await exchangeCode(code, verifier)
      const userinfo = await fetchUserinfo(token.access_token)
      if (!userinfo.sub) {
        redirectError(res, 'We could not complete sign-in. Please try again.')
        return
      }

      const existing = await pool.query<UserRow>('SELECT * FROM users WHERE cf_user_id = $1', [userinfo.sub])
      let user = existing.rows[0]
      if (user) {
        await pool.query('UPDATE users SET email = COALESCE($2, email), name = COALESCE($3, name), last_login_at = now() WHERE id = $1', [
          user.id,
          userinfo.email ?? null,
          userinfo.name ?? null,
        ])
        user = { ...user, email: userinfo.email ?? user.email, name: userinfo.name ?? user.name }
      } else {
        const inserted = await pool.query<UserRow>(
          `INSERT INTO users (id, cf_user_id, email, name, last_login_at) VALUES ($1,$2,$3,$4,now()) RETURNING *`,
          [crypto.randomUUID(), userinfo.sub, userinfo.email ?? null, userinfo.name ?? null],
        )
        user = inserted.rows[0]
      }

      await createSession(req, res, user.id)
      await logLogin(user.id, 'identity', true, 'signed in', req.ip || '')
      res.redirect(`${config.appUrl}/dashboard`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.'
      await logLogin(null, 'identity', false, message, req.ip || '')
      redirectError(res, 'We could not complete sign-in. Please try again.')
    }
  },
)

/** Preview-only sign-in. Requires BASE44_PREVIEW_MODE=1 or DEV_AUTH=1. */
authRouter.post('/api/auth/dev', rateLimit({ name: 'dev-auth', windowMs: 60_000, max: 10 }), async (req, res, next) => {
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
})

authRouter.post('/api/auth/logout', async (req, res, next) => {
  try {
    await destroySession(req, res)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: '/' })
}
