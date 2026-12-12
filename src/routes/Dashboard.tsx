import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Circle,
  Cloud,
  ExternalLink,
  LayoutTemplate,
  Pencil,
  Plus,
  Sparkles,
} from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { hostOf, timeAgo } from '@/lib/utils'
import { Spinner, StatusPill } from '@/components/ui'
import { ScaledPreview } from '@/components/ScaledPreview'
import { getTemplate } from '@shared/portfolio/templates'
import { getProfession } from '@shared/portfolio/professions'
import { isSampleContent } from '@shared/portfolio/document'
import { renderPortfolio } from '@shared/portfolio/render'
import type { PortfolioDocument, PortfolioSummary } from '@shared/portfolio/types'

type PortfolioDetail = PortfolioSummary & { document: PortfolioDocument }

export function Dashboard() {
  const { data, refresh } = useSession()
  const [params] = useSearchParams()
  const [portfolios, setPortfolios] = useState<PortfolioSummary[] | null>(null)
  const [primary, setPrimary] = useState<PortfolioDetail | null>(null)
  const [loadingPrimary, setLoadingPrimary] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ portfolios: PortfolioSummary[] }>('/api/portfolios')
      setPortfolios(res.portfolios)
      const first = res.portfolios.find((item) => item.isPrimary) ?? res.portfolios[0]
      if (!first) {
        setPrimary(null)
        return
      }
      setLoadingPrimary(true)
      try {
        const detail = await api.get<{ portfolio: PortfolioDetail }>(`/api/portfolios/${first.id}`)
        setPrimary(detail.portfolio)
      } finally {
        setLoadingPrimary(false)
      }
    } catch (err) {
      toast.error(errorMessage(err))
      setPortfolios([])
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (params.get('connected') === '1') {
      toast.success('Cloudflare connected. You can publish now.')
      void refresh()
    }
    if (params.get('billing') === 'success') {
      toast.success('Subscription active — welcome to Pro.')
      void refresh()
    }
  }, [params, refresh])

  const previewHtml = useMemo(
    () => (primary?.document ? renderPortfolio(primary.document, { branding: true }).html : ''),
    [primary],
  )

  const doc = primary?.document
  const profile = doc?.content.profile
  const template = primary ? getTemplate(primary.templateId) : null
  const profession = primary ? getProfession(primary.professionId) : null
  const sample = doc ? isSampleContent(doc) : false
  const published = Boolean(primary?.publishedUrl)
  const others = (portfolios ?? []).filter((item) => item.id !== primary?.id)

  const checks = [
    { label: 'Your name and professional title', done: Boolean(profile?.name && profile?.title) },
    { label: 'A short introduction', done: Boolean(profile?.intro) },
    { label: 'Your own projects', done: Boolean(doc?.content.projects.length) && !sample },
    { label: 'A way to contact you', done: Boolean(profile?.email || profile?.socials.length) },
    { label: 'Portfolio published', done: published },
  ]
  const complete = checks.filter((check) => check.done).length
  const percent = Math.round((complete / checks.length) * 100)

  if (portfolios && portfolios.length === 0) {
    return <Navigate to="/onboarding" replace />
  }

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8 md:py-14">
      {portfolios === null ? (
        <div className="flex items-center justify-center py-32 text-muted">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-8">
            <div className="min-w-0">
              <p className="label mb-3">Your portfolio</p>
              <h1 className="display text-[34px] leading-[1.04] md:text-[46px]">
                {profile?.name || primary?.name || 'Your portfolio'}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px] text-muted">
                {profile?.title && <span>{profile.title}</span>}
                {profile?.title && profession && <span className="text-line-strong">·</span>}
                {profession && <span>{profession.label}</span>}
                {profile?.location && (
                  <>
                    <span className="text-line-strong">·</span>
                    <span>{profile.location}</span>
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {published ? <StatusPill tone="success">Live</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}
              <Link to={`/editor/${primary?.id}`} className="btn btn-accent">
                <Pencil size={14} /> Edit portfolio
              </Link>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
            {/* The portfolio itself */}
            <section className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium">{primary?.name}</p>
                  <p className="mt-0.5 text-[11px] text-faint">
                    {template?.name} design · Edited {primary ? timeAgo(primary.updatedAt) : '—'}
                  </p>
                </div>
                <Link
                  to={`/editor/${primary?.id}`}
                  className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-accent hover:underline"
                >
                  Open editor <ArrowUpRight size={12} />
                </Link>
              </div>
              <Link to={`/editor/${primary?.id}`} className="group block bg-paper-2" aria-label="Open your portfolio editor">
                {loadingPrimary && !previewHtml ? (
                  <div className="flex aspect-[4/3] items-center justify-center text-muted">
                    <Spinner />
                  </div>
                ) : previewHtml ? (
                  <ScaledPreview
                    html={previewHtml}
                    pageHeight={1480}
                    title={`${primary?.name} preview`}
                    className="transition-transform duration-500 group-hover:scale-[1.005]"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center text-[13px] text-muted">Preview unavailable</div>
                )}
              </Link>
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
                <Link to={`/editor/${primary?.id}`} className="btn btn-ghost btn-sm">
                  <Pencil size={13} /> Edit
                </Link>
                <Link to={`/publish/${primary?.id}`} className="btn btn-ghost btn-sm">
                  <Cloud size={13} /> {published ? 'Publish changes' : 'Publish'}
                </Link>
                {published && primary?.publishedUrl && (
                  <a
                    href={primary.publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm"
                  >
                    <ExternalLink size={13} /> View website
                  </a>
                )}
                <span className="ml-auto hidden items-center gap-1.5 text-[11px] text-faint sm:inline-flex">
                  <Sparkles size={11} /> {template?.tagline}
                </span>
              </div>
            </section>

            {/* Identity, progress, publishing */}
            <div className="flex flex-col gap-5">
              <section className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-[14px] font-semibold tracking-[-0.01em]">Your professional identity</h2>
                  <Link to={`/editor/${primary?.id}`} className="text-[11.5px] text-muted transition-colors hover:text-accent">
                    Edit
                  </Link>
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 font-display text-[14px] font-semibold">
                    {(profile?.name || 'S')
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase())
                      .join('')}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium">{profile?.name || 'Add your name'}</p>
                    <p className="mt-0.5 truncate text-[12px] text-muted">{profile?.title || 'Add your professional title'}</p>
                    {profile?.email && <p className="mt-1 truncate text-[11.5px] text-faint">{profile.email}</p>}
                  </div>
                </div>
                {profile?.intro && (
                  <p className="mt-4 line-clamp-3 border-t border-line pt-3.5 text-[12.5px] leading-relaxed text-muted">
                    {profile.intro}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between gap-3 rounded-[10px] border border-line bg-surface-2 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">Design</p>
                    <p className="mt-0.5 truncate text-[12.5px]">{template?.name}</p>
                  </div>
                  <Link
                    to={`/editor/${primary?.id}?tab=design`}
                    className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-accent hover:underline"
                  >
                    Change <ArrowRight size={11} />
                  </Link>
                </div>
              </section>

              <section className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-[14px] font-semibold tracking-[-0.01em]">Portfolio ready</h2>
                  <span className="text-[11.5px] text-muted">{percent}%</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper-2">
                  <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${percent}%` }} />
                </div>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {checks.map((check) => (
                    <li key={check.label} className="flex items-center gap-2 text-[12px]">
                      <span className={check.done ? 'text-success' : 'text-faint'}>
                        {check.done ? <Check size={13} /> : <Circle size={13} />}
                      </span>
                      <span className={check.done ? 'text-ink-2' : 'text-muted'}>{check.label}</span>
                    </li>
                  ))}
                </ul>
                {sample && (
                  <p className="mt-3 rounded-[8px] border border-warning/25 bg-warning-soft px-3 py-2 text-[11px] leading-relaxed text-warning">
                    Your portfolio still shows sample projects. Replace them with your own before publishing.
                  </p>
                )}
              </section>

              <section className="card p-5">
                <h2 className="font-display text-[14px] font-semibold tracking-[-0.01em]">
                  {published ? 'Your portfolio is live' : 'Ready when you are'}
                </h2>
                {published && primary?.publishedUrl ? (
                  <>
                    <p className="mt-1.5 text-[12px] text-muted">
                      Last published {primary.publishedAt ? timeAgo(primary.publishedAt) : 'recently'}
                    </p>
                    <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      <a
                        href={primary.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-ink-2 hover:text-accent"
                      >
                        {hostOf(primary.customDomainStatus === 'active' && primary.customDomain ? primary.customDomain : primary.publishedUrl)}
                      </a>
                      <ExternalLink size={11} className="text-faint" />
                    </div>
                    <Link to={`/publish/${primary.id}`} className="btn btn-accent btn-sm mt-3 w-full">
                      <Cloud size={13} /> Publish changes
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                      Put your portfolio online in one step. You can keep editing after it is live.
                    </p>
                    <Link to={`/publish/${primary?.id}`} className="btn btn-accent btn-sm mt-3 w-full">
                      <Cloud size={13} /> Publish portfolio
                    </Link>
                  </>
                )}
                {!data?.cloudflare.connected && (
                  <p className="mt-3 text-[11px] leading-relaxed text-faint">
                    Publishing needs a one-time Cloudflare connection.{' '}
                    <a href="/api/auth/cloudflare/start" className="font-medium text-accent hover:underline">
                      Connect
                    </a>
                  </p>
                )}
              </section>
            </div>
          </div>

          {/* Secondary: other portfolios */}
          <section className="mt-10 border-t border-line pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">Other portfolios</h2>
                <p className="mt-0.5 text-[12px] text-muted">Your main portfolio is the one above. Additional portfolios are optional.</p>
              </div>
              <Link to="/templates" className="btn btn-ghost btn-sm">
                <Plus size={13} /> Create another portfolio
              </Link>
            </div>

            {others.length > 0 ? (
              <div className="mt-4 divide-y divide-line rounded-[12px] border border-line bg-surface">
                {others.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-black/5 text-[10px] font-semibold"
                      style={{
                        background: getTemplate(item.templateId).preview.bg,
                        color: getTemplate(item.templateId).preview.text,
                      }}
                    >
                      {getTemplate(item.templateId).name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{item.name}</p>
                      <p className="text-[11px] text-faint">
                        {getTemplate(item.templateId).name} · {getProfession(item.professionId).label} · {timeAgo(item.updatedAt)}
                      </p>
                    </div>
                    {item.publishedUrl ? <StatusPill tone="success">Live</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}
                    <Link to={`/editor/${item.id}`} className="btn btn-quiet btn-sm">
                      Open <ArrowRight size={12} />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[12px] border border-dashed border-line px-4 py-4">
                <LayoutTemplate size={16} className="text-faint" />
                <p className="text-[12px] text-muted">
                  You only need one portfolio. If you work under multiple names, you can add another here.
                </p>
                <Link to="/templates" className="btn btn-quiet btn-sm ml-auto">
                  Browse designs
                </Link>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
