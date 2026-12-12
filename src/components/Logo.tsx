import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({
  size = 28,
  className,
  tone = 'accent',
}: {
  size?: number
  className?: string
  tone?: 'accent' | 'ink' | 'white'
}) {
  const surface = tone === 'accent' ? 'bg-accent text-white' : tone === 'white' ? 'bg-white text-ink' : 'bg-ink text-white'
  return (
    <span
      className={cn('inline-flex items-center justify-center rounded-[8px] font-display font-semibold', surface, className)}
      style={{ width: size, height: size, fontSize: size * 0.54, lineHeight: 1, letterSpacing: '-0.04em' }}
      aria-hidden="true"
    >
      S
    </span>
  )
}

export function Logo({ to = '/', compact = false, tone = 'ink' }: { to?: string; compact?: boolean; tone?: 'ink' | 'white' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="Staticfolio home">
      <LogoMark />
      {!compact && (
        <span
          className={cn(
            'font-display text-[17px] font-semibold tracking-[-0.03em]',
            tone === 'white' ? 'text-white' : 'text-ink',
          )}
        >
          staticfolio
        </span>
      )}
    </Link>
  )
}
