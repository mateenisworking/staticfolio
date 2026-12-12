import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center justify-center rounded-[7px] bg-ink text-white font-display', className)}
      style={{ width: size, height: size, fontSize: size * 0.56, lineHeight: 1 }}
      aria-hidden="true"
    >
      S
    </span>
  )
}

export function Logo({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="Staticfolio home">
      <LogoMark />
      {!compact && <span className="text-[16px] font-semibold tracking-[-0.02em]">Staticfolio</span>}
    </Link>
  )
}
