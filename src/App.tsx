import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { SessionProvider, useSession } from '@/lib/session'
import { AppShell } from '@/components/AppShell'
import { LogoMark } from '@/components/Logo'
import { Landing } from '@/routes/Landing'
import { Login } from '@/routes/Login'
import { Dashboard } from '@/routes/Dashboard'
import { Templates } from '@/routes/Templates'
import { Onboarding } from '@/routes/Onboarding'
import { Editor } from '@/routes/Editor'
import { Publish } from '@/routes/Publish'
import { Settings } from '@/routes/Settings'
import { NotFound } from '@/routes/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper">
      <div className="flex flex-col items-center gap-4">
        <LogoMark size={36} />
        <span className="text-[12px] uppercase tracking-[0.18em] text-faint">Loading</span>
      </div>
    </div>
  )
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { data, loading } = useSession()
  if (loading) return <Splash />
  if (!data?.user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/publish/:id" element={<Publish />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route
          path="/onboarding"
          element={
            <RequireAuth>
              <Onboarding />
            </RequireAuth>
          }
        />
        <Route
          path="/editor/:id"
          element={
            <RequireAuth>
              <Editor />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <SessionProvider>
          <AppRoutes />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#ffffff',
                border: '1px solid #e6e9ee',
                color: '#0b0d10',
                fontFamily: 'Figtree, system-ui, sans-serif',
                fontSize: '13px',
                borderRadius: '12px',
                boxShadow: '0 18px 50px rgba(11,13,16,0.12)',
              },
            }}
          />
        </SessionProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
