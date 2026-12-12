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
import { professionIcon } from '@/lib/professions'
import { getProfession, isProfessionId, professions } from '@shared/portfolio/professions'
import { templatesForProfession } from '@shared/portfolio/templates'
import { createDocument } from '@shared/portfolio/document'
import { renderPortfolio } from '@shared/portfolio/render'
import type { ProfessionId } from '@shared/portfolio/types'

export function Templates() {
  const navigate = useNavigate()
  const { data, refresh } = useSession()
  const sessionProfession = isProfessionId(data?.user?.professionId ?? undefined)
    ? (data?.user?.professionId as ProfessionId)
    : null
  const [portfolioProfession, setPortfolioProfession] = useState<ProfessionId | null>(null)
  const [active, setActive] = useState<ProfessionId>(sessionProfession ?? 'freelancer')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [creating, setCreating] = useState<string | null>(null)

  // Returning users may not have completed onboarding, so fall back to the
  // profession recorded on their primary portfolio.
  useEffect(() => {
    api
      .get<{ portfolios: { professionId: ProfessionId; isPrimary: boolean }[] }>('/api/portfolios')
      .then((res) => {
        const primary = res.portfolios.find((item) => item.isPrimary) ?? res.portfolios[0]
        if (primary && isProfessionId(primary.professionId)) setPortfolioProfession(primary.professionId)
      })
      .catch(() => undefined)
  }, [])

  const preferred = sessionProfession ?? portfolioProfession
  useEffect(() => {
    if (preferred) setActive(preferred)
  }, [preferred])

  const profession = getProfession(active)
  const visible = templatesForProfession(active)
  const recommended = new Set(profession.templateIds)

  const previewDocs = useMemo(() => {
    const map = new Map<string, string>()
    for (const template of visible) {
      map.set(template.id, renderPortfolio(createDocument(template.id, { professionId: active }), { branding: true }).html)
    }
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.map((template) => template.id).join(','), active])

  const previewMeta = visible.find((template) => template.id === previewId)
  const atLimit = data?.entitlements ? (data.portfolioCount ?? 0) >= data.entitlements.maxPortfolios : false

  async function startFromTemplate(templateId: string) {
    setCreating(templateId)
    try {
      const res = await api.post<{ portfolio: { id: string } }>('/api/portfolios', {
        templateId,
        professionId: active,
      })
      await refresh()
      toast.success('Portfolio created — your content is ready to edit')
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
        eyebrow="Design gallery"
        title="Designs built for your work."
        description="Every design is a complete portfolio shaped around a profession — its sections, its hierarchy and the things clients look for. Start from the closest one and make it yours."
        actions={
          <Link to="/dashboard" className="btn btn-quiet btn-sm">
            <ArrowLeft size={14} /> Back to my portfolio
          </Link>
        }
      />

      {atLimit && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-accent/25 bg-accent-soft px-4 py-3">
          <p className="text-[12.5px] text-ink-2">
            Your free plan includes one portfolio. You can preview every design — upgrade to start another.
          </p>
          <button onClick={() => navigate('/settings')} className="btn btn-accent btn-sm">
            Upgrade to Pro
          </button>
        </div>
      )}

      {/* Profession-first discovery */}
      <div className="mb-8 border-b border-line pb-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {professions.map((item) => {
            const Icon = professionIcon(item.icon)
            const count = templatesForProfession(item.id).length
            const selected = active === item.id
            const isMine = preferred === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                aria-pressed={selected}
                className={cn(
                  'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors',
                  selected
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink',
                )}
              >
                <Icon size={13} />
                {item.short}
                {isMine && !selected && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="Your profession" />}
                <span className={cn('text-[10.5px]', selected ? 'text-white/55' : 'text-faint')}>{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">For {profession.plural.toLowerCase()}</p>
          <h2 className="display text-[26px] leading-[1.06] md:text-[34px]">
            {preferred === active
              ? 'Recommended for you'
              : profession.id === 'other'
                ? 'Other creative designs'
                : `${profession.label} designs`}
          </h2>
          <p className="mt-2 max-w-[560px] text-[13px] leading-relaxed text-muted">
            {profession.blurb} Every design here starts with the sections this profession actually needs.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 text-[11.5px] text-faint">
          <Sparkles size={12} /> {visible.length} {visible.length === 1 ? 'design' : 'designs'} for this profession
        </p>
      </div>

      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
        {visible.map((template) => {
          const busy = creating === template.id
          return (
            <article key={template.id} className="group min-w-0">
              <div className="relative overflow-hidden rounded-[14px] border border-line bg-surface transition-all duration-300 group-hover:border-line-strong group-hover:shadow-[0_30px_60px_-38px_rgba(11,13,16,0.45)]">
                <ScaledPreview
                  html={previewDocs.get(template.id) ?? ''}
                  pageHeight={1500}
                  title={`${template.name} design preview`}
                  className="transition-transform duration-500 group-hover:scale-[1.012]"
                />
                {recommended.has(template.id) && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-night/70 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
                    <Sparkles size={10} /> Recommended
                  </span>
                )}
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
                    {busy ? 'Creating…' : 'Use this design'}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-[18px] font-semibold tracking-[-0.02em]">{template.name}</h3>
                  <p className="mt-1 max-w-[42ch] text-[12.5px] leading-relaxed text-muted">{template.description}</p>
                </div>
                <span className="mt-1 shrink-0 rounded-full border border-line px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">
                  {profession.short}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-faint">
                {template.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1">
                    <span className="h-[3px] w-[3px] rounded-full bg-line-strong" />
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          )
        })}
      </div>

      <p className="mt-12 border-t border-line pt-6 text-[12px] leading-relaxed text-muted">
        Changing profession? Pick another category above to see the designs built for that work. Your content stays with
        you when you switch designs later.
      </p>

      <Modal
        open={Boolean(previewId)}
        onClose={() => setPreviewId(null)}
        title={`${previewMeta?.name ?? 'Design'} preview`}
        subtitle={previewMeta?.tagline}
        size="xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-[11.5px] text-muted">
              <Check size={12} className="text-success" /> Sample projects are clearly marked and easy to replace.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPreviewId(null)} className="btn btn-ghost btn-sm">
                Close
              </button>
              <button
                onClick={() => previewId && startFromTemplate(previewId)}
                disabled={creating !== null}
                className="btn btn-accent btn-sm"
              >
                {creating ? <Loader2 size={13} className="animate-spin" /> : null}
                Use this design
              </button>
            </div>
          </div>
        }
      >
        <div className="bg-paper-2 p-2 md:p-3">
          {previewId && previewDocs.get(previewId) ? (
            <iframe
              title={`${previewMeta?.name} live preview`}
              srcDoc={previewDocs.get(previewId)}
              sandbox="allow-scripts allow-same-origin allow-popups"
              className="h-[72vh] w-full rounded-lg border border-line bg-white"
            />
          ) : null}
        </div>
      </Modal>
    </div>
  )
}
