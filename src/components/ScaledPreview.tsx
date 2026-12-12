import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Renders a full 1200px-wide site preview scaled down into a card, so the
 * thumbnail is the real rendered portfolio rather than a screenshot.
 */
export function ScaledPreview({
  html,
  className,
  width = 1200,
  height = 1600,
  interactive = false,
}: {
  html: string
  className?: string
  width?: number
  height?: number
  interactive?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(el.clientWidth / width)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <iframe
        title="Portfolio preview"
        srcDoc={html}
        tabIndex={-1}
        aria-hidden={!interactive}
        loading="lazy"
        sandbox={interactive ? 'allow-scripts allow-same-origin allow-popups' : ''}
        className={cn('absolute left-0 top-0 border-0', interactive ? '' : 'pointer-events-none')}
        style={{
          width,
          height: height / scale,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      />
    </div>
  )
}
