import crypto from 'node:crypto'
import { config } from './env'
import { pool } from './db'

export class BillingError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.name = 'BillingError'
    this.status = status
  }
}

function requireBilling(): void {
  if (!config.billingConfigured) {
    throw new BillingError(
      'Billing is not configured yet. Set STRIPE_SECRET_KEY and STRIPE_PRICE_ID to enable subscriptions.',
      503,
    )
  }
}

async function stripeRequest<T>(path: string, body?: Record<string, string>): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${config.stripe.secretKey}`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    ...(body ? { body: new URLSearchParams(body).toString() } : {}),
  })
  const text = await res.text()
  let payload: unknown = {}
  try {
    payload = text ? JSON.parse(text) : {}
  } catch {
    throw new BillingError('Stripe returned an unreadable response.', 502)
  }
  if (!res.ok) {
    const error = (payload as { error?: { message?: string } }).error
    throw new BillingError(error?.message || `Stripe error (${res.status})`, 502)
  }
  return payload as T
}

export async function createCheckoutSession(params: { userId: string; email?: string | null; customerId?: string | null }): Promise<string> {
  requireBilling()
  const body: Record<string, string> = {
    mode: 'subscription',
    'line_items[0][price]': config.stripe.priceId,
    'line_items[0][quantity]': '1',
    success_url: `${config.appUrl}/dashboard?billing=success`,
    cancel_url: `${config.appUrl}/settings?billing=cancelled`,
    client_reference_id: params.userId,
    'subscription_data[metadata][userId]': params.userId,
    allow_promotion_codes: 'true',
  }
  if (params.customerId) body.customer = params.customerId
  else if (params.email) body.customer_email = params.email
  const session = await stripeRequest<{ url?: string }>('/checkout/sessions', body)
  if (!session.url) throw new BillingError('Stripe did not return a checkout URL.', 502)
  return session.url
}

export async function createPortalSession(customerId: string): Promise<string> {
  requireBilling()
  const session = await stripeRequest<{ url?: string }>('/billing_portal/sessions', {
    customer: customerId,
    return_url: `${config.appUrl}/settings`,
  })
  if (!session.url) throw new BillingError('Stripe did not return a portal URL.', 502)
  return session.url
}

export function verifyWebhookSignature(payload: string, signatureHeader: string | undefined, secret: string): boolean {
  if (!signatureHeader) return false
  const parts = signatureHeader.split(',').reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split('=')
    if (k && v) acc[k] = v
    return acc
  }, {})
  const timestamp = parts.t
  const signature = parts.v1
  if (!timestamp || !signature) return false
  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false
  return Math.abs(Date.now() / 1000 - Number(timestamp)) < 60 * 5
}

interface StripeSubscription {
  id: string
  customer: string
  status: string
  metadata?: { userId?: string }
  current_period_end?: number
  items?: { data?: { price?: { id?: string } }[] }
}

async function applySubscription(sub: StripeSubscription): Promise<void> {
  let userId = sub.metadata?.userId
  if (!userId) {
    const found = await pool.query<{ user_id: string }>('SELECT user_id FROM subscriptions WHERE stripe_customer_id = $1', [
      sub.customer,
    ])
    userId = found.rows[0]?.user_id
  }
  if (!userId) return
  const active = ['active', 'trialing', 'past_due'].includes(sub.status)
  const periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000) : null
  await pool.query(
    `INSERT INTO subscriptions (user_id, stripe_customer_id, stripe_subscription_id, plan, status, current_period_end, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,now())
     ON CONFLICT (user_id) DO UPDATE SET stripe_customer_id = EXCLUDED.stripe_customer_id,
       stripe_subscription_id = EXCLUDED.stripe_subscription_id, plan = EXCLUDED.plan,
       status = EXCLUDED.status, current_period_end = EXCLUDED.current_period_end, updated_at = now()`,
    [userId, sub.customer, sub.id, active ? 'pro' : 'free', sub.status, periodEnd],
  )
}

export async function handleWebhookEvent(event: { type?: string; data?: { object?: Record<string, unknown> } }): Promise<void> {
  const object = event.data?.object
  if (!object) return
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = object as { customer?: string; subscription?: string; client_reference_id?: string }
      if (session.subscription) {
        const sub = await stripeRequest<StripeSubscription>(`/subscriptions/${session.subscription}`)
        if (!sub.metadata?.userId && session.client_reference_id) {
          sub.metadata = { ...(sub.metadata || {}), userId: session.client_reference_id }
        }
        await applySubscription(sub)
      }
      break
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      await applySubscription(object as unknown as StripeSubscription)
      break
    case 'invoice.payment_failed': {
      const invoice = object as { customer?: string }
      if (invoice.customer) {
        await pool.query("UPDATE subscriptions SET status = 'past_due', updated_at = now() WHERE stripe_customer_id = $1", [
          invoice.customer,
        ])
      }
      break
    }
    default:
      break
  }
}
