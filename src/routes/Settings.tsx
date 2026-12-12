import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowUpRight, Check, Cloud, CreditCard, Loader2, LogOut, ShieldCheck, Unplug } from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { formatDate } from '@/lib/utils'
import { StatusPill } from '@/components/ui'

export function Settings() {
  const { data, refresh } = useSession()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)

  const user = data?.user
  const accounts = data?.cloudflare.accounts ?? []
  const entitlements = data?.entitlements
  const price = ((data?.priceMonthlyCents ?? 1900) / 100).toFixed(0)

  async function upgrade() {
    setBusy('checkout')
    try {
      const res = await api.post<{ url: string }>('/api/billing/checkout')
      window.location.assign(res.url)
    } catch (err) {
      toast.error(errorMessage(err))
      setBusy(null)
    }
  }

  async function manage() {
    setBusy('portal')
    try {
      const res = await api.post<{ url: string }>('/api/billing/portal')
      window.location.assign(res.url)
    } catch (err) {
      toast.error(errorMessage(err))
      setBusy(null)
    }
  }

  async function disconnect() {
    setBusy('disconnect')
    try {
      await api.delete('/api/cloudflare')
      await refresh()
      setConfirmDisconnect(false)
      toast.success('Cloudflare disconnected')
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function signOut() {
    await api.post('/api/auth/logout').catch(() => undefined)
    await refresh()
    navigate('/login')
  }

  return (
    <div className="mx-auto w-full max-w-[820px] px-5 py-8 md:px-8 md:py-10">
      <p className="label mb-2">Settings</p>
      <h1 className="display text-[32px] md:text-[38px]">Account & infrastructure</h1>
      <p className="mt-1.5 text-[13px] text-muted">Manage your identity, Cloudflare connection and subscription.</p>

      <section className="card mt-8 p-5">
        <h2 className="text-[13px] font-semibold">Account</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.12em] text-faint">Name</p>
            <p className="mt-1 text-[13.5px]">{user?.name || '—'}</p>
          </div>
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.12em] text-faint">Email</p>
            <p className="mt-1 text-[13.5px]">{user?.email || '—'}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <p className="text-[11.5px] text-muted">Signed in with Cloudflare</p>
          <button onClick={signOut} className="btn btn-ghost btn-sm ml-auto">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </section>

      <section className="card mt-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accounts.length ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}`}>
              <Cloud size={17} />
            </span>
            <div>
              <h2 className="text-[13px] font-semibold">Cloudflare</h2>
              <p className="mt-0.5 text-[12px] text-muted">
                {accounts.length ? 'Connected — Staticfolio can publish to your Pages account.' : 'Not connected.'}
              </p>
            </div>
          </div>
          {accounts.length ? <StatusPill tone="success">Connected</StatusPill> : <StatusPill tone="warning">Action needed</StatusPill>}
        </div>

        {accounts.length > 0 && (
          <div className="mt-4 space-y-2">
            {accounts.map((account) => (
              <div key={account.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2">
                <span className="text-[12.5px] font-medium">{account.name}</span>
                <span className="font-mono text-[10.5px] text-faint">{account.id}</span>
                {account.expiresAt && (
                  <span className="ml-auto text-[10.5px] text-faint">token renews automatically</span>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 rounded-lg border border-line p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <ShieldCheck size={12} /> Permissions Staticfolio holds
          </p>
          <ul className="mt-2 grid gap-1 text-[11.5px] text-ink-2 sm:grid-cols-2">
            <li className="flex items-center gap-1.5"><Check size={11} className="text-success" /> Account read</li>
            <li className="flex items-center gap-1.5"><Check size={11} className="text-success" /> Pages write</li>
            <li className="flex items-center gap-1.5"><Check size={11} className="text-success" /> Offline access</li>
            <li className="flex items-center gap-1.5"><Check size={11} className="text-success" /> No DNS or zone access</li>
          </ul>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a href="/api/auth/cloudflare/start" className="btn btn-ghost btn-sm">
            <Cloud size={13} /> {accounts.length ? 'Reconnect' : 'Connect Cloudflare'}
          </a>
          {accounts.length > 0 &&
            (confirmDisconnect ? (
              <button onClick={disconnect} disabled={busy === 'disconnect'} className="btn btn-sm bg-danger text-white">
                {busy === 'disconnect' ? <Loader2 size={13} className="animate-spin" /> : <Unplug size={13} />} Confirm disconnect
              </button>
            ) : (
              <button onClick={() => setConfirmDisconnect(true)} className="btn btn-ghost btn-sm text-danger hover:border-danger/40">
                <Unplug size={13} /> Disconnect
              </button>
            ))}
        </div>
      </section>

      <section className="card mt-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <CreditCard size={17} />
            </span>
            <div>
              <h2 className="text-[13px] font-semibold">Subscription</h2>
              <p className="mt-0.5 text-[12px] text-muted">
                {entitlements?.plan === 'pro'
                  ? `Pro · ${entitlements.status}${entitlements.currentPeriodEnd ? ` · renews ${formatDate(entitlements.currentPeriodEnd)}` : ''}`
                  : 'Free plan · one portfolio, Staticfolio badge on published sites'}
              </p>
            </div>
          </div>
          <StatusPill tone={entitlements?.plan === 'pro' ? 'success' : 'neutral'}>
            {entitlements?.plan === 'pro' ? 'Pro' : 'Free'}
          </StatusPill>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-line p-3">
            <p className="text-[11px] font-medium text-muted">Free</p>
            <p className="display mt-1 text-[24px]">$0</p>
            <ul className="mt-2 space-y-1 text-[11.5px] text-muted">
              <li>One portfolio</li>
              <li>All templates</li>
              <li>Cloudflare publishing</li>
              <li>Staticfolio badge</li>
            </ul>
          </div>
          <div className="rounded-lg border border-accent/30 bg-accent-soft/40 p-3">
            <p className="text-[11px] font-medium text-accent">Pro</p>
            <p className="display mt-1 text-[24px]">
              ${price}<span className="text-[12px] text-muted">/mo</span>
            </p>
            <ul className="mt-2 space-y-1 text-[11.5px] text-ink-2">
              <li>Unlimited portfolios</li>
              <li>Custom domains</li>
              <li>No Staticfolio badge</li>
              <li>All future templates</li>
            </ul>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {!data?.billingConfigured ? (
            <div className="rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-[11.5px] leading-relaxed text-warning">
              <p className="font-semibold">Billing is not connected on this deployment.</p>
              <p className="mt-1">
                Add <code className="font-mono">STRIPE_SECRET_KEY</code>, <code className="font-mono">STRIPE_PRICE_ID</code> and{' '}
                <code className="font-mono">STRIPE_WEBHOOK_SECRET</code>, then point a Stripe webhook at{' '}
                <code className="font-mono">/api/billing/webhook</code>. Editing and publishing stay available on the free
                plan until then.
              </p>
            </div>
          ) : entitlements?.plan === 'pro' ? (
            <button onClick={manage} disabled={busy !== null} className="btn btn-ghost btn-sm">
              {busy === 'portal' ? <Loader2 size={13} className="animate-spin" /> : <ArrowUpRight size={13} />} Manage billing
            </button>
          ) : (
            <button onClick={upgrade} disabled={busy !== null} className="btn btn-accent btn-sm">
              {busy === 'checkout' ? <Loader2 size={13} className="animate-spin" /> : <CreditCard size={13} />} Upgrade to Pro — ${price}/mo
            </button>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface-2 p-5">
        <h2 className="text-[12.5px] font-semibold">How publishing works</h2>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
          Your portfolio is generated as static files and uploaded to a Cloudflare Pages project in the account you
          connected. Staticfolio never hosts your site and the published page makes no requests back to us.
        </p>
      </section>
    </div>
  )
}
