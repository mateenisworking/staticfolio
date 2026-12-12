import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowRight, Check, Eye, LayoutTemplate, Loader2 } from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { cn } from '@/lib/utils'
import { Modal } from '@/components/Modal'
import { ScaledPreview } from '@/components/ScaledPreview'
import { PageHeader, StatusPill } from '@/components/ui'
import { templates } from '@shared/portfolio/templates'
import { createDocument } from '@shared/portfolio/document'
import { renderPortfolio } from '@shared/portfolio/render'

interface TemplateSummary {
  id: string
  name: string
  category: string
  description: string
  tagline: string
  tags: string[]
}

export function Templates() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { data, refresh } = useSession()
  const [category, setCategory] = useState('All')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [creating, setCreating] = useState<string | null>(null)
  const [summaries, setSummaries] = useState<TemplateSummary[]>(
    templates.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      tagline: t.tagline,
      tags: t.tags,
    })),
  )

  useEffect(() => {
    api
      .get<{ templates: TemplateSummary[] }>('/api/templates')
      .then((res) => setSummaries(res.templates))
      .catch(() => undefined)
  }, [])

  const categories = useMemo(() => ['All', ...Array.from(new Set(summaries.map((t) => t.category)))], [summaries])
  const visible = summaries.filter((t) => category === 'All' || t.category === category)

  const previewDocs = useMemo(() => {
    const map = new Map<string, string>()
    for (const template of templates) {
      map.set(template.id, renderPortfolio(createDocument(template.id), { branding: true }).html)
    }
    return map
  }, [])

  const previewHtml = previewId ? previewDocs.get(previewId) || '' : ''
  const previewMeta = summaries.find((t) => t.id === previewId)
  const atLimit = data?.entitlements ? (data.portfolioCount ?? 0) >= data.entitlements.maxPortfolios : false

  async function startFromTemplate(templateId: string) {
    setCreating(templateId)
    try {
      const res = await api.post<{ portfolio: { id: string } }>('/api/portfolios', { templateId })
      await refresh()
      toast.success('Portfolio created from template')
      navigate(`/editor/${res.portfolio.id}`)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setCreating(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
      <PageHeader
        eyebrow="Templates"
        title="Pick the closest starting point."
        description="Every template is a real, fully rendered portfolio. Choose one, then replace the sample work with your own — switching later keeps your content."
        actions={
          <a href="/dashboard" className="btn btn-ghost">
            Back to portfolios
          </a>
        }
      />

      {atLimit && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
          <p className="text-[12.5px] text-ink-2">
            Your free plan includes one portfolio. You can still preview templates — upgrade to start another.
          </p>
          <button onClick={() => navigate('/settings')} className="btn btn-accent btn-sm">Upgrade to Pro</button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-1.5 border-b border-line pb-3">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={cn(
              'rounded-full px-3 py-1 text-[12px] transition-colors',
              category === c ? 'bg-ink text-white' : 'text-muted hover:bg-surface-2 hover:text-ink',
            )}
          >
            {c}
          </button>
        ))}
        <span className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] text-faint">
          <LayoutTemplate size={12} /> {summaries.length} designs
        </span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((template) => {
          const meta = templates.find((t) => t.id === template.id)
          return (
            <article key={template.id} className="group">
              <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
                <ScaledPreview html={previewDocs.get(template.id) || ''} className="h-[300px]" height={1800} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center gap-2 p-3 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                  <button onClick={() => setPreviewId(template.id)} className="btn btn-ghost btn-sm bg-surface/95 backdrop-blur">
                    <Eye size={13} /> Preview
                  </button>
                  <button
                    onClick={() => startFromTemplate(template.id)}
                    disabled={creating !== null}
                    className="btn btn-primary btn-sm flex-1"
                  >
                    {creating === template.id ? <Loader2 size={13} className="animate-spin" /> : <ArrowRight size={13} />}
                    Use template
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold">{template.name}</h2>
                  <p className="mt-0.5 text-[12px] leading-snug text-muted">{template.description}</p>
                </div>
                <StatusPill>{template.category}</StatusPill>
              </div>
              {meta && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {meta.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-line px-2 py-0.5 text-[10.5px] text-muted">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          )
        })}
      </div>

      <Modal
        open={Boolean(previewId)}
        onClose={() => setPreviewId(null)}
        title={`${previewMeta?.name ?? 'Template'} preview`}
        subtitle={previewMeta?.tagline}
        size="xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-[11.5px] text-muted">
              <Check size={12} className="text-success" /> Sample content is replaced with your own after choosing.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPreviewId(null)} className="btn btn-ghost btn-sm">Close</button>
              <button
                onClick={() => previewId && startFromTemplate(previewId)}
                disabled={creating !== null}
                className="btn btn-primary btn-sm"
              >
                {creating ? <Loader2 size={13} className="animate-spin" /> : null}
                Use this template
              </button>
            </div>
          </div>
        }
      >
        <div className="bg-paper-2 p-2">
          {previewHtml ? (
            <iframe
              title={`${previewMeta?.name} live preview`}
              srcDoc={previewHtml}
              sandbox="allow-scripts allow-same-origin allow-popups"
              className="h-[70vh] w-full rounded-lg border border-line bg-white"
            />
          ) : null}
        </div>
      </Modal>

      {params.get('preview') && <span className="hidden">{params.get('preview')}</span>}
    </div>
  )
}
