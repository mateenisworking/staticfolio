import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const PAGE_WIDTH = 1200

/**
 * Renders a full portfolio at 1200px wide and scales it into its container,
 * so gallery cards and dashboard thumbnails show the real site rather than a
 * mockup. `pageHeight` is how many pixels of the page the card shows: the
 * card keeps the same aspect ratio, so the crop is predictable at any width.
 */
export function ScaledPreview({
  html,
  className,
  pageHeight = 1500,
  interactive = false,
  title = 'Portfolio preview',
}: {
  html: string
  className?: string
  pageHeight?: number
  interactive?: boolean
  title?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(el.clientWidth / PAGE_WIDTH)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden bg-white', className)}
      style={{ aspectRatio: `${PAGE_WIDTH} / ${pageHeight}` }}
    >
      {scale > 0 && (
        <iframe
          title={title}
          srcDoc={html}
          tabIndex={-1}
          aria-hidden={!interactive}
          loading="lazy"
          sandbox={interactive ? 'allow-scripts allow-same-origin allow-popups' : ''}
          className={cn('absolute left-0 top-0 border-0', interactive ? '' : 'pointer-events-none')}
          style={{
            width: PAGE_WIDTH,
            height: pageHeight,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        />
      )}
    </div>
  )
}
