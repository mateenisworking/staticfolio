import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Check, Eye, Loader2, Sparkles } from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { cn } from '@/lib/utils'
import { Modal } from '@/components/Modal'
import { ScaledPreview } from '@/components/ScaledPreview'
import { PageHeader } from '@/components/ui'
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
    <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8 md:py-14">
      <PageHeader
        eyebrow="Template gallery"
        title="Start with a design that already works."
        description="Every template is a real, fully rendered portfolio. Choose one, then replace the sample work with your own — switching later keeps your content."
        actions={
          <Link to="/dashboard" className="btn btn-quiet btn-sm">
            <ArrowLeft size={14} /> Back to portfolios
          </Link>
        }
      />

      {atLimit && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-accent/25 bg-accent-soft px-4 py-3">
          <p className="text-[12.5px] text-ink-2">
            Your free plan includes one portfolio. You can still preview every template — upgrade to start another.
          </p>
          <button onClick={() => navigate('/settings')} className="btn btn-accent btn-sm">
            Upgrade to Pro
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors',
                category === c
                  ? 'border-accent bg-accent text-white'
                  : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="inline-flex items-center gap-1.5 text-[11.5px] text-faint">
          <Sparkles size={12} /> {visible.length} {visible.length === 1 ? 'design' : 'designs'}
        </p>
      </div>

      {/* Grid */}
      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((template) => {
          const meta = templates.find((t) => t.id === template.id)
          const busy = creating === template.id
          return (
            <article key={template.id} className="group min-w-0">
              <div className="relative overflow-hidden rounded-[14px] border border-line bg-surface transition-all duration-300 group-hover:border-line-strong group-hover:shadow-[0_30px_60px_-38px_rgba(11,13,16,0.45)]">
                <ScaledPreview
                  html={previewDocs.get(template.id) || ''}
                  pageHeight={1500}
                  title={`${template.name} template preview`}
                  className="transition-transform duration-500 group-hover:scale-[1.015]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3.5 opacity-100 transition-all duration-300 md:translate-y-1.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                  <button
                    onClick={() => setPreviewId(template.id)}
                    className="btn btn-sm border-0 bg-white/95 text-ink shadow-sm backdrop-blur hover:bg-white"
                  >
                    <Eye size={13} /> Preview
                  </button>
                  <button
                    onClick={() => startFromTemplate(template.id)}
                    disabled={creating !== null}
                    className="btn btn-accent btn-sm flex-1"
                  >
                    {busy ? <Loader2 size={13} className="animate-spin" /> : <ArrowRight size={13} />}
                    {busy ? 'Creating…' : 'Use template'}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-display text-[18px] font-semibold tracking-[-0.02em]">{template.name}</h2>
                  <p className="mt-1 max-w-[36ch] text-[12.5px] leading-relaxed text-muted">{template.description}</p>
                </div>
                <span className="mt-1 shrink-0 rounded-full border border-line px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">
                  {template.category}
                </span>
              </div>
              {meta && (
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-faint">
                  {meta.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1">
                      <span className="h-[3px] w-[3px] rounded-full bg-line-strong" />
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
                className="btn btn-accent btn-sm"
              >
                {creating ? <Loader2 size={13} className="animate-spin" /> : null}
                Use this template
              </button>
            </div>
          </div>
        }
      >
        <div className="bg-paper-2 p-2 md:p-3">
          {previewHtml ? (
            <iframe
              title={`${previewMeta?.name} live preview`}
              srcDoc={previewHtml}
              sandbox="allow-scripts allow-same-origin allow-popups"
              className="h-[72vh] w-full rounded-lg border border-line bg-white"
            />
          ) : null}
        </div>
      </Modal>
    </div>
  )
}
