import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { LogOut, Plus, Settings as SettingsIcon, User } from 'lucide-react'
import { Logo } from './Logo'
import { useSession } from '@/lib/session'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export function AppShell() {
  const { data, refresh } = useSession()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function signOut() {
    await api.post('/api/auth/logout').catch(() => undefined)
    await refresh()
    navigate('/login')
  }

  const plan = data?.entitlements?.plan === 'pro' ? 'Pro' : 'Free'
  const initials = (data?.user?.name || data?.user?.email || 'S').slice(0, 1).toUpperCase()

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-8 px-5 md:px-8">
          <Logo to="/dashboard" />
          <nav className="hidden items-center gap-6 text-[13.5px] text-ink-2 sm:flex">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => cn('transition-colors hover:text-ink', isActive && 'text-ink font-medium')}
            >
              Portfolios
            </NavLink>
            <NavLink
              to="/templates"
              className={({ isActive }) => cn('transition-colors hover:text-ink', isActive && 'text-ink font-medium')}
            >
              Templates
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2.5">
            <span className="hidden rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-muted sm:inline">
              {plan} plan
            </span>
            <Link to="/templates" className="btn btn-primary btn-sm">
              <Plus size={14} /> New portfolio
            </Link>
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-[12px] font-semibold hover:border-line-strong"
                aria-label="Account menu"
                aria-expanded={menuOpen}
              >
                {initials}
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                  <div className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-[0_18px_40px_rgba(22,21,15,0.12)] animate-fade">
                    <div className="px-3 py-2.5">
                      <p className="truncate text-[13px] font-medium">{data?.user?.name || 'Staticfolio user'}</p>
                      <p className="truncate text-[11.5px] text-muted">{data?.user?.email || 'Signed in with Cloudflare'}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-ink-2 hover:bg-paper-2"
                    >
                      <SettingsIcon size={14} /> Settings & billing
                    </Link>
                    <button
                      onClick={signOut}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-2 hover:bg-paper-2"
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line py-6">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-5 text-[11.5px] text-muted md:px-8">
          <span className="inline-flex items-center gap-2">
            <User size={12} /> Staticfolio — your portfolio, your infrastructure.
          </span>
          <span>Static sites published to your own Cloudflare Pages account.</span>
        </div>
      </footer>
    </div>
  )
}
