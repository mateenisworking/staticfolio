import { Router } from 'express'
import { config } from '../env'
import { pool, type PortfolioRow } from '../db'
import { requireUser } from '../auth'
import { entitlementsForUser } from '../entitlements'
import { publishPortfolio, deleteNamespace, HostingError } from '../hosting'
import { claimUsername, isUsernameAvailable, validateUsername } from '../username'
import { rateLimit } from '../rate-limit'

export const usernameRouter = Router()

usernameRouter.use('/api/username', requireUser)

function publicUrl(username: string): string {
  return `${config.portfolioBaseUrl}/${username}`
}

usernameRouter.get('/api/username', (req, res) => {
  res.json({
    username: req.user!.username,
    publicUrl: req.user!.username ? publicUrl(req.user!.username) : null,
    baseUrl: config.portfolioBaseUrl,
  })
})

usernameRouter.get('/api/username/available', rateLimit({ name: 'username-check', windowMs: 60_000, max: 60 }), async (req, res, next) => {
  try {
    const check = validateUsername(typeof req.query.u === 'string' ? req.query.u : '')
    if (!check.ok) {
      res.json({ username: check.username, available: false, reason: check.reason })
      return
    }
    const available = await isUsernameAvailable(check.username, req.user!.id)
    res.json({
      username: check.username,
      available,
      reason: available ? '' : 'That address is already taken.',
    })
  } catch (err) {
    next(err)
  }
})

/**
 * Claim or change the public portfolio address. A published portfolio is
 * moved to the new address before the change is committed, and the old
 * objects are removed only after every move succeeded.
 */
usernameRouter.put('/api/username', rateLimit({ name: 'username-change', windowMs: 60_000, max: 10 }), async (req, res, next) => {
  const user = req.user!
  try {
    const check = validateUsername(typeof req.body?.username === 'string' ? req.body.username : '')
    if (!check.ok) {
      res.status(400).json({ error: check.reason })
      return
    }
    if (user.username === check.username) {
      res.json({ username: user.username, publicUrl: publicUrl(user.username), movedPortfolios: 0 })
      return
    }
    if (!(await isUsernameAvailable(check.username, user.id))) {
      res.status(409).json({ error: 'That address is already taken.' })
      return
    }

    const published = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE user_id = $1 AND published_url IS NOT NULL', [user.id])
    const moved: PortfolioRow[] = []

    if ((published.rowCount ?? 0) > 0) {
      if (!config.storageConfigured) {
        res.status(503).json({ error: 'We could not update your portfolio address right now. Please try again later.' })
        return
      }
      const entitlements = await entitlementsForUser(user.id)
      const nextUser = { ...user, username: check.username }
      try {
        for (const portfolio of published.rows) {
          await publishPortfolio({ portfolio, user: nextUser, branding: entitlements.branding, entitlements })
          moved.push(portfolio)
        }
      } catch (err) {
        for (const portfolio of moved) {
          await publishPortfolio({ portfolio, user, branding: entitlements.branding, entitlements }).catch(() => undefined)
        }
        console.error('[username] moving published portfolios failed', err)
        const message = err instanceof HostingError ? 'We could not update your portfolio address right now. Please try again later.' : 'Something went wrong. Please try again.'
        res.status(503).json({ error: message })
        return
      }
    }

    const claim = await claimUsername(user.id, check.username)
    if (!claim.ok) {
      if (moved.length) {
        const entitlements = await entitlementsForUser(user.id)
        for (const portfolio of moved) {
          await publishPortfolio({ portfolio, user, branding: entitlements.branding, entitlements }).catch(() => undefined)
        }
      }
      res.status(409).json({ error: 'That address is already taken.' })
      return
    }

    for (const portfolio of published.rows) {
      const oldBase = portfolio.is_primary ? user.username : portfolio.public_slug ? `${user.username}/${portfolio.public_slug}` : null
      if (oldBase) await deleteNamespace(oldBase).catch((err) => console.error('[username] removing the old address failed', err))
    }

    res.json({ username: claim.username, publicUrl: publicUrl(claim.username), movedPortfolios: published.rowCount ?? 0 })
  } catch (err) {
    next(err)
  }
})
