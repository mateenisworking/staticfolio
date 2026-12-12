import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { LogoMark } from '@/components/Logo'

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <LogoMark size={40} />
      <p className="label mt-8">404</p>
      <h1 className="display mt-3 text-[34px] md:text-[44px]">This page could not be found.</h1>
      <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted">
        The link may be outdated, or the page has moved somewhere else.
      </p>
      <Link to="/" className="btn btn-accent mt-8">
        <ArrowLeft size={15} /> Back to Staticfolio
      </Link>
    </div>
  )
}
