import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { LayoutTemplate, LogOut, Plus, Settings as SettingsIcon } from 'lucide-react'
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
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center gap-9 px-5 md:px-8">
          <Logo to="/dashboard" />
          <nav className="hidden items-center gap-6 text-[13.5px] sm:flex">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                cn(
                  'relative py-1 transition-colors hover:text-ink',
                  isActive ? 'font-medium text-ink' : 'text-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  My portfolio
                  {isActive && <span className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-accent" />}
                </>
              )}
            </NavLink>
            <NavLink
              to="/templates"
              className={({ isActive }) =>
                cn(
                  'relative py-1 transition-colors hover:text-ink',
                  isActive ? 'font-medium text-ink' : 'text-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  Designs
                  {isActive && <span className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-accent" />}
                </>
              )}
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2.5">
            <span className="hidden rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-muted sm:inline">
              {plan}
            </span>
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-[12px] font-semibold transition-colors hover:border-line-strong"
                aria-label="Account menu"
                aria-expanded={menuOpen}
              >
                {initials}
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                  <div className="absolute right-0 z-20 mt-2 w-64 overflow-hidden rounded-[12px] border border-line bg-surface p-1.5 shadow-[0_20px_50px_rgba(11,13,16,0.14)] animate-fade">
                    <div className="px-3 py-2.5">
                      <p className="truncate text-[13px] font-medium">{data?.user?.name || 'Staticfolio user'}</p>
                      <p className="truncate text-[11.5px] text-muted">{data?.user?.email || 'Signed in with Cloudflare'}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <Link
                      to="/templates"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-ink-2 hover:bg-paper-2"
                    >
                      <LayoutTemplate size={14} /> Browse designs
                    </Link>
                    <Link
                      to="/templates"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-ink-2 hover:bg-paper-2"
                    >
                      <Plus size={14} /> Create another portfolio
                    </Link>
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
        <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 text-[11.5px] text-muted md:px-8">
          <span>Staticfolio — your professional home on the internet.</span>
          <span>One portfolio, designed around your work.</span>
        </div>
      </footer>
    </div>
  )
}
