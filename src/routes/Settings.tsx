import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowUpRight, CreditCard, Globe, Loader2, LogOut } from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { formatDate } from '@/lib/utils'
import { StatusPill } from '@/components/ui'
import { PortfolioAddress } from '@/components/PortfolioAddress'

export function Settings() {
  const { data, refresh } = useSession()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)

  const user = data?.user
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

  async function signOut() {
    await api.post('/api/auth/logout').catch(() => undefined)
    await refresh()
    navigate('/login')
  }

  return (
    <div className="mx-auto w-full max-w-[880px] px-5 py-10 md:px-8 md:py-14">
      <p className="label mb-3">Settings</p>
      <h1 className="display text-[32px] leading-[1.05] md:text-[42px]">Account & settings</h1>
      <p className="mt-2.5 text-[13px] text-muted">Manage your identity, portfolio address and subscription.</p>

      <section className="card mt-10 p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Account</h2>
          <StatusPill tone="neutral">Signed in</StatusPill>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Name</p>
            <p className="mt-1.5 text-[13.5px]">{user?.name || '—'}</p>
          </div>
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Email</p>
            <p className="mt-1.5 text-[13.5px]">{user?.email || '—'}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <p className="text-[11.5px] text-muted">Signed in to your Staticfolio account</p>
          <button onClick={signOut} className="btn btn-ghost btn-sm ml-auto">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </section>

      <section className="card mt-4 p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
              <Globe size={18} />
            </span>
            <div>
              <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Portfolio address</h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                The link people use to visit your portfolio.
              </p>
            </div>
          </div>
          {user?.username ? <StatusPill tone="success">Live link</StatusPill> : <StatusPill tone="warning">Not set</StatusPill>}
        </div>
        <PortfolioAddress current={user?.username ?? null} className="mt-5" />
      </section>

      <section className="card mt-4 p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
              <CreditCard size={18} />
            </span>
            <div>
              <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Subscription</h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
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

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[10px] border border-line p-4">
            <p className="text-[11px] font-medium text-muted">Free</p>
            <p className="display mt-1.5 text-[26px]">$0</p>
            <ul className="mt-3 space-y-1.5 text-[11.5px] text-muted">
              <li>One portfolio</li>
              <li>All templates</li>
              <li>Publishing included</li>
              <li>Staticfolio badge</li>
            </ul>
          </div>
          <div className="rounded-[10px] border border-accent/30 bg-accent-soft/50 p-4">
            <p className="text-[11px] font-medium text-accent">Pro</p>
            <p className="display mt-1.5 text-[26px]">
              ${price}<span className="text-[12px] font-normal text-muted">/mo</span>
            </p>
            <ul className="mt-3 space-y-1.5 text-[11.5px] text-ink-2">
              <li>Unlimited portfolios</li>
              <li>More portfolio storage</li>
              <li>No Staticfolio badge</li>
              <li>All future templates</li>
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {!data?.billingConfigured ? (
            <div className="rounded-[10px] border border-warning/30 bg-warning-soft px-3.5 py-3 text-[11.5px] leading-relaxed text-warning">
              <p className="font-semibold">Billing is not connected on this deployment.</p>
              <p className="mt-1">Editing and publishing stay available on the free plan until then.</p>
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

      <section className="mt-4 rounded-[12px] border border-line bg-surface-2 p-5 md:p-6">
        <h2 className="font-display text-[13.5px] font-semibold tracking-[-0.01em]">About your portfolio</h2>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
          Your portfolio is hosted by Staticfolio and stays online at your own link. You can keep editing and publish
          again whenever your work changes.
        </p>
      </section>
    </div>
  )
}
