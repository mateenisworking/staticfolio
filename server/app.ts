import express from 'express'
import cookieParser from 'cookie-parser'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { config } from './env'
import { attachUser, csrfProtection } from './auth'
import { authRouter } from './routes/auth'
import { portfolioRouter } from './routes/portfolios'
import { onboardingRouter } from './routes/onboarding'
import { billingRouter, stripeWebhookHandler } from './routes/billing'
import { usernameRouter } from './routes/username'
import { HostingError } from './hosting'
import { BillingError } from './billing'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('X-Frame-Options', 'SAMEORIGIN')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    next()
  })

  // Stripe needs the raw request body for signature verification.
  app.post('/api/billing/webhook', express.raw({ type: 'application/json', limit: '1mb' }), stripeWebhookHandler)

  app.use(express.json({ limit: '4mb' }))
  app.use(cookieParser())

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'staticfolio', time: new Date().toISOString() })
  })

  app.use(attachUser)
  app.use(csrfProtection)
  app.use(authRouter)
  app.use(portfolioRouter)
  app.use(onboardingRouter)
  app.use(usernameRouter)
  app.use(billingRouter)

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' })
  })

  // Serve a production build when one exists (single-service deployments).
  const distDir = path.resolve(process.cwd(), 'dist')
  if (config.isProduction && existsSync(distDir)) {
    app.use(express.static(distDir, { index: false, maxAge: '1h' }))
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'))
    })
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof HostingError) {
      res.status(err.status).json({ error: err.message, code: err.code })
      return
    }
    if (err instanceof BillingError) {
      res.status(err.status).json({ error: err.message })
      return
    }
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON body' })
      return
    }
    console.error('[api] unhandled error', err)
    res.status(500).json({ error: 'Something went wrong. Please try again.' })
  })

  return app
}
