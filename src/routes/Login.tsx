import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, Globe, Loader2, Lock, ShieldCheck } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { useSession } from '@/lib/session'
import { api, errorMessage } from '@/lib/api'

interface PublicConfig {
  signInConfigured: boolean
  billingConfigured: boolean
  devAuthEnabled: boolean
  publishingConfigured: boolean
  portfolioBaseUrl: string
}

export function Login() {
  const { data, loading, refresh } = useSession()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [config, setConfig] = useState<PublicConfig | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(params.get('error') || '')

  useEffect(() => {
    api.get<PublicConfig>('/api/config').then(setConfig).catch(() => setConfig(null))
  }, [])

  useEffect(() => {
    if (!loading && data?.user) navigate('/dashboard', { replace: true })
  }, [loading, data, navigate])

  function connect() {
    setBusy(true)
    window.location.assign('/api/auth/cloudflare/start')
  }

  async function devSignIn() {
    setBusy(true)
    setError('')
    try {
      await api.post('/api/auth/dev', {})
      await refresh()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  const configured = config?.signInConfigured

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.05fr_1fr]">
      {/* Editorial panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-night p-10 text-white lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full bg-accent/20 blur-[120px]"
          aria-hidden="true"
        />
        <Logo to="/" tone="white" />
        <div className="relative max-w-[440px]">
          <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Your professional home</p>
          <p className="display text-[42px] leading-[1.02] xl:text-[50px]">
            One portfolio. Built around your work.
          </p>
          <p className="mt-6 max-w-[380px] text-[14px] leading-relaxed text-white/55">
            Answer a few questions, choose a design made for your profession, and publish a portfolio that already
            feels like you.
          </p>
        </div>
        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.14em] text-white/35">
          <span className="inline-flex items-center gap-2"><ShieldCheck size={13} /> Private by default</span>
          <span className="inline-flex items-center gap-2"><Lock size={13} /> Secure sign-in</span>
          <span className="inline-flex items-center gap-2"><Globe size={13} /> Your own link</span>
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between px-5 lg:hidden">
          <Logo />
          <Link to="/" className="text-[12.5px] text-muted hover:text-ink">Back</Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-12 md:px-10">
          <div className="w-full max-w-[400px]">
            <p className="label mb-3">Sign in</p>
            <h1 className="display text-[34px] leading-[1.05] md:text-[38px]">Welcome to Staticfolio.</h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Sign in to build and manage your professional portfolio. Publishing is included.
            </p>

            {error && (
              <div className="mt-6 flex gap-2.5 rounded-[10px] border border-danger/25 bg-danger-soft px-3.5 py-3 text-[12.5px] text-danger">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-7 space-y-2.5">
              <button
                onClick={connect}
                disabled={busy || (config !== null && !configured)}
                className="btn btn-accent btn-lg w-full disabled:cursor-not-allowed"
              >
                {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                Continue securely
                <ArrowRight size={15} />
              </button>

              {config && !configured && (
                <div className="rounded-[10px] border border-warning/30 bg-warning-soft px-3.5 py-3 text-[12px] leading-relaxed text-warning">
                  <p className="font-semibold">Sign-in is not available right now.</p>
                  <p className="mt-1">Please try again later, or contact support if it continues.</p>
                </div>
              )}

              {config?.devAuthEnabled && (
                <button onClick={devSignIn} disabled={busy} className="btn btn-ghost w-full text-[13px]">
                  {busy ? <Loader2 size={15} className="animate-spin" /> : null}
                  Development sign-in (preview only)
                </button>
              )}
            </div>

            <div className="mt-8 rounded-[12px] border border-line bg-surface-2 p-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">What signing in does</p>
              <ul className="mt-3.5 space-y-2.5 text-[12.5px] text-ink-2">
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span><strong className="font-medium">Identifies you</strong> so your portfolios stay private to your account.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span><strong className="font-medium">No hosting setup</strong> — publishing is handled for you.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span><strong className="font-medium">No payment</strong> — start free and upgrade only if you need more.</span>
                </li>
              </ul>
              <p className="mt-3.5 border-t border-line pt-3 text-[11px] leading-relaxed text-faint">
                You approve access to your basic profile only. Your password is never shared with Staticfolio.
              </p>
            </div>

            <p className="mt-6 text-center text-[11.5px] text-muted">
              By continuing you agree to publish only content you have the right to use.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
