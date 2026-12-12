import { useEffect, useRef, useState } from 'react'
import { renderPortfolio } from '@shared/portfolio/render'
import type { PortfolioDocument, SectionId } from '@shared/portfolio/types'
import { cn } from '@/lib/utils'

export type Device = 'desktop' | 'tablet' | 'mobile'

export function PreviewFrame({
  doc,
  device,
  address,
  onSelectSection,
  refreshKey,
}: {
  doc: PortfolioDocument
  device: Device
  /** The public address shown in the browser chrome. */
  address?: string
  onSelectSection: (section: SectionId) => void
  refreshKey: number
}) {
  const scrollRef = useRef(0)
  const [html, setHtml] = useState(() =>
    renderPortfolio(doc, { preview: true, initialScroll: 0 }).html,
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      setHtml(renderPortfolio(doc, { preview: true, initialScroll: scrollRef.current }).html)
    }, 150)
    return () => clearTimeout(timer)
  }, [doc])

  useEffect(() => {
    if (refreshKey > 0) {
      setHtml(renderPortfolio(doc, { preview: true, initialScroll: scrollRef.current }).html)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data as { type?: string; section?: SectionId; y?: number } | null
      if (!data || typeof data.type !== 'string') return
      if (data.type === 'staticfolio:select' && data.section) onSelectSection(data.section)
      if (data.type === 'staticfolio:scroll' && typeof data.y === 'number') scrollRef.current = data.y
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onSelectSection])

  const width = device === 'mobile' ? 390 : device === 'tablet' ? 834 : 0

  return (
    <div className="flex min-h-0 flex-1 justify-center overflow-hidden bg-paper-2 p-3 md:p-5">
      <div
        className={cn(
          'relative flex h-full max-h-full w-full flex-col overflow-hidden rounded-[12px] border border-line bg-white shadow-[0_16px_50px_-24px_rgba(11,13,16,0.28)] transition-[width] duration-300',
          width ? 'max-w-full' : '',
        )}
        style={width ? { width, maxWidth: '100%' } : undefined}
      >
        <div className="flex h-8 shrink-0 items-center gap-1.5 border-b border-line bg-surface-2 px-3">
          <span className="h-2 w-2 rounded-full bg-[#e4e7ec]" />
          <span className="h-2 w-2 rounded-full bg-[#e4e7ec]" />
          <span className="h-2 w-2 rounded-full bg-[#e4e7ec]" />
          <span className="mx-auto truncate font-mono text-[10px] text-faint">
            {address || 'Your portfolio address'}
          </span>
          <span className="w-10" aria-hidden="true" />
        </div>
        <iframe
          title="Live portfolio preview"
          srcDoc={html}
          sandbox="allow-scripts"
          className="min-h-0 w-full flex-1 border-0 bg-white"
        />
      </div>
    </div>
  )
}
