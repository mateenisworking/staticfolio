import { Router } from 'express'
import type { Request, Response } from 'express'
import { requireUser } from '../auth'
import { config } from '../env'
import { getSubscription, entitlementsFor } from '../entitlements'
import { createCheckoutSession, createPortalSession, handleWebhookEvent, verifyWebhookSignature } from '../billing'
import { rateLimit } from '../rate-limit'
import { pool } from '../db'

export const billingRouter = Router()

billingRouter.get('/api/billing', requireUser, async (req, res, next) => {
  try {
    const sub = await getSubscription(req.user!.id)
    res.json({
      configured: config.billingConfigured,
      priceMonthlyCents: config.stripe.priceMonthlyCents,
      subscription: sub
        ? {
            plan: sub.plan,
            status: sub.status,
            currentPeriodEnd: sub.current_period_end,
          }
        : { plan: 'free', status: 'inactive', currentPeriodEnd: null },
      entitlements: entitlementsFor(sub),
    })
  } catch (err) {
    next(err)
  }
})

billingRouter.post(
  '/api/billing/checkout',
  requireUser,
  rateLimit({ name: 'billing-checkout', windowMs: 60_000, max: 10 }),
  async (req, res, next) => {
    try {
      const sub = await getSubscription(req.user!.id)
      const url = await createCheckoutSession({
        userId: req.user!.id,
        email: req.user!.email,
        customerId: sub?.stripe_customer_id ?? null,
      })
      res.json({ url })
    } catch (err) {
      next(err)
    }
  },
)

billingRouter.post('/api/billing/portal', requireUser, async (req, res, next) => {
  try {
    const sub = await getSubscription(req.user!.id)
    if (!sub?.stripe_customer_id) {
      res.status(409).json({ error: 'No billing account yet. Subscribe first.' })
      return
    }
    const url = await createPortalSession(sub.stripe_customer_id)
    res.json({ url })
  } catch (err) {
    next(err)
  }
})

/** Registered in app.ts with a raw body parser, before JSON parsing. */
export async function stripeWebhookHandler(req: Request, res: Response): Promise<void> {
  if (!config.stripe.webhookSecret) {
    res.status(503).json({ error: 'Webhook secret is not configured' })
    return
  }
  const signature = req.headers['stripe-signature']
  const payload = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : ''
  if (!verifyWebhookSignature(payload, typeof signature === 'string' ? signature : undefined, config.stripe.webhookSecret)) {
    res.status(400).json({ error: 'Invalid signature' })
    return
  }
  try {
    const event = JSON.parse(payload) as { id?: string; type?: string; data?: { object?: Record<string, unknown> } }
    await handleWebhookEvent(event)
    res.json({ received: true })
  } catch (err) {
    console.error('[billing] webhook failed', err)
    res.status(500).json({ error: 'Webhook processing failed' })
  }
}

billingRouter.get('/api/billing/subscription', requireUser, async (req, res, next) => {
  try {
    const sub = await pool.query('SELECT plan, status FROM subscriptions WHERE user_id = $1', [req.user!.id])
    res.json({ subscription: sub.rows[0] ?? { plan: 'free', status: 'inactive' } })
  } catch (err) {
    next(err)
  }
})
