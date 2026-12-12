/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api'

export interface SessionUser {
  id: string
  email: string | null
  name: string | null
  professionId: string | null
  onboardingCompleted: boolean
}

export interface CloudflareAccount {
  id: string
  name: string
  expiresAt: string | null
  scope: string | null
}

export interface Entitlements {
  plan: 'free' | 'pro'
  status: string
  maxPortfolios: number
  customDomains: boolean
  branding: boolean
  currentPeriodEnd: string | null
}

export interface SessionData {
  user: SessionUser | null
  cloudflare: {
    connected: boolean
    configured?: boolean
    accounts: CloudflareAccount[]
  }
  entitlements: Entitlements | null
  portfolioCount: number
  primaryPortfolioId?: string | null
  billingConfigured?: boolean
  priceMonthlyCents?: number
}

interface SessionContextValue {
  data: SessionData | null
  loading: boolean
  refresh: () => Promise<void>
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SessionData | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const next = await api.get<SessionData>('/api/me')
      setData(next)
    } catch {
      setData({ user: null, cloudflare: { connected: false, accounts: [] }, entitlements: null, portfolioCount: 0 })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo(() => ({ data, loading, refresh }), [data, loading, refresh])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}
