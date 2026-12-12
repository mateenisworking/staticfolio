import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/Logo'

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <LogoMark size={40} />
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">404</p>
      <h1 className="display mt-3 text-[34px]">This page doesn’t exist.</h1>
      <p className="mt-2 max-w-sm text-[13px] text-muted">
        The link may be old, or the portfolio may have moved. Your work is safe.
      </p>
      <div className="mt-6 flex gap-2">
        <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
        <Link to="/" className="btn btn-ghost">Home</Link>
      </div>
    </div>
  )
}
