import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowUpRight,
  Cloud,
  Copy,
  ExternalLink,
  FolderOpen,
  LayoutTemplate,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { timeAgo, cn, hostOf } from '@/lib/utils'
import { EmptyState, PageHeader, Spinner, StatusPill } from '@/components/ui'
import { ScaledPreview } from '@/components/ScaledPreview'
import { getTemplate } from '@shared/portfolio/templates'
import { createDocument } from '@shared/portfolio/document'
import { renderPortfolio } from '@shared/portfolio/render'
import type { PortfolioSummary } from '@shared/portfolio/types'

type Filter = 'all' | 'published' | 'draft'

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All portfolios' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
]

export function Dashboard() {
  const { data, refresh } = useSession()
  const [params] = useSearchParams()
  const [portfolios, setPortfolios] = useState<PortfolioSummary[] | null>(null)
  const [docs, setDocs] = useState<Record<string, string>>({})
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ portfolios: PortfolioSummary[] }>('/api/portfolios')
      setPortfolios(res.portfolios)
    } catch (err) {
      toast.error(errorMessage(err))
      setPortfolios([])
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Real thumbnails: render each portfolio's own document, not a mockup.
  useEffect(() => {
    if (!portfolios?.length) return
    let cancelled = false
    const targets = portfolios.slice(0, 12)
    Promise.all(
      targets.map(async (portfolio) => {
        try {
          const res = await api.get<{ portfolio: PortfolioSummary }>(`/api/portfolios/${portfolio.id}`)
          const html = res.portfolio.document ? renderPortfolio(res.portfolio.document, { branding: true }).html : ''
          return [portfolio.id, html] as const
        } catch {
          return [portfolio.id, ''] as const
        }
      }),
    ).then((entries) => {
      if (!cancelled) setDocs(Object.fromEntries(entries.filter(([, html]) => html)))
    })
    return () => {
      cancelled = true
    }
  }, [portfolios])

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

  const templatePreviews = useMemo(() => {
    const map: Record<string, string> = {}
    const used = new Set((portfolios ?? []).map((p) => p.templateId))
    for (const id of used) {
      map[id] = renderPortfolio(createDocument(id), { branding: true }).html
    }
    return map
  }, [portfolios])

  const filtered = useMemo(() => {
    return (portfolios ?? []).filter((p) => {
      if (filter === 'published' && !p.publishedUrl) return false
      if (filter === 'draft' && p.publishedUrl) return false
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [portfolios, filter, search])

  async function duplicate(id: string) {
    setBusyId(id)
    try {
      await api.post(`/api/portfolios/${id}/duplicate`)
      toast.success('Portfolio duplicated')
      await load()
      await refresh()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  async function remove(id: string) {
    setBusyId(id)
    try {
      await api.delete(`/api/portfolios/${id}`)
      setPortfolios((prev) => (prev ? prev.filter((p) => p.id !== id) : prev))
      setConfirmingId(null)
      toast.success('Portfolio deleted')
      await refresh()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const cloudflare = data?.cloudflare
  const plan = data?.entitlements?.plan ?? 'free'
  const atLimit = data?.entitlements ? (data.portfolioCount ?? 0) >= data.entitlements.maxPortfolios : false

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8 md:py-14">
      <PageHeader
        eyebrow="Your work"
        title={data?.user?.name ? `${data.user.name.split(' ')[0]}’s portfolios` : 'Your portfolios'}
        description="Create a portfolio from a template, keep it current, and publish it to your own Cloudflare account."
      />

      {/* Slim account strip — context, not dashboard decoration */}
      <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-y border-line py-3 text-[12px] text-muted">
        <span className="inline-flex items-center gap-2">
          <span className={cn('h-1.5 w-1.5 rounded-full', cloudflare?.connected ? 'bg-success' : 'bg-warning')} />
          {cloudflare?.connected ? (
            <>Cloudflare · {cloudflare.accounts[0]?.name || 'Connected'}</>
          ) : (
            <>
              Cloudflare not connected ·{' '}
              <a href="/api/auth/cloudflare/start" className="font-medium text-accent hover:underline">
                Connect
              </a>
            </>
          )}
        </span>
        <span className="hidden h-3 w-px bg-line sm:block" />
        <span>
          {plan === 'pro' ? 'Pro plan' : `Free plan · ${data?.portfolioCount ?? 0} of ${data?.entitlements?.maxPortfolios ?? 1} used`}
        </span>
        <span className="hidden h-3 w-px bg-line sm:block" />
        <Link to="/settings" className="inline-flex items-center gap-1 hover:text-ink">
          {plan === 'pro' ? 'Manage billing' : 'Upgrade'} <ArrowUpRight size={11} />
        </Link>
        <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
          <LayoutTemplate size={12} /> Six designed templates
        </span>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line">
        <div className="flex items-center gap-6">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={cn(
                'relative -mb-px pb-3 text-[13px] transition-colors',
                filter === item.value ? 'font-medium text-ink' : 'text-muted hover:text-ink',
              )}
            >
              {item.label}
              {filter === item.value && <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-accent" />}
            </button>
          ))}
          <span className="pb-3 text-[11.5px] text-faint">{portfolios?.length ?? 0} total</span>
        </div>
        <div className="relative mb-2">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search portfolios"
            aria-label="Search portfolios"
            className="field h-9 w-56 py-0 pl-8 text-[12.5px]"
          />
        </div>
      </div>

      {portfolios === null ? (
        <div className="flex items-center justify-center py-28 text-muted">
          <Spinner />
        </div>
      ) : portfolios.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<FolderOpen size={19} />}
            title="No portfolios yet"
            description="Start from a designed template, replace the sample content with your own work, and publish it to Cloudflare."
            action={
              <Link to="/templates" className="btn btn-accent">
                <LayoutTemplate size={15} /> Choose a template
              </Link>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-24 text-center text-[13.5px] text-muted">No portfolios match this filter.</div>
      ) : (
        <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((portfolio) => {
            const template = getTemplate(portfolio.templateId)
            const published = Boolean(portfolio.publishedUrl)
            const previewHtml = docs[portfolio.id] || templatePreviews[portfolio.templateId] || ''
            return (
              <article key={portfolio.id} className="group min-w-0">
                <div className="relative overflow-hidden rounded-[14px] border border-line bg-surface transition-all duration-300 group-hover:border-line-strong group-hover:shadow-[0_26px_55px_-38px_rgba(11,13,16,0.45)]">
                  <Link to={`/editor/${portfolio.id}`} aria-label={`Open ${portfolio.name}`} className="block">
                    <ScaledPreview
                      html={previewHtml}
                      pageHeight={820}
                      title={`${portfolio.name} preview`}
                      className="transition-transform duration-500 group-hover:scale-[1.015]"
                    />
                  </Link>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <Link
                    to={`/editor/${portfolio.id}`}
                    className="btn btn-sm absolute bottom-3 left-3 border-0 bg-white/95 text-ink shadow-sm backdrop-blur transition-all duration-300 hover:bg-white md:translate-y-1.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
                  >
                    <Pencil size={12} /> Open editor
                  </Link>
                  <div className="absolute right-3 top-3">
                    {published ? <StatusPill tone="success">Published</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/editor/${portfolio.id}`}
                        className="block truncate font-display text-[17px] font-semibold tracking-[-0.02em] transition-colors hover:text-accent"
                      >
                        {portfolio.name}
                      </Link>
                      <p className="mt-1 text-[11.5px] text-muted">
                        {template.name} · Edited {timeAgo(portfolio.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {portfolio.publishedUrl ? (
                    <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      <a
                        href={portfolio.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-ink-2 hover:text-accent"
                      >
                        {hostOf(portfolio.customDomainStatus === 'active' ? portfolio.customDomain : portfolio.publishedUrl)}
                      </a>
                      <a
                        href={portfolio.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open published site"
                        className="text-faint hover:text-ink"
                      >
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-lg border border-dashed border-line px-2.5 py-1.5 text-[10.5px] text-faint">
                      Not published yet
                    </p>
                  )}

                  {portfolio.lastDeploymentStatus === 'failed' && (
                    <p className="mt-2 text-[11px] text-danger">The last deployment failed. Open publish for details.</p>
                  )}

                  <div className="mt-3 flex items-center gap-1.5">
                    <Link to={`/editor/${portfolio.id}`} className="btn btn-ghost btn-sm flex-1">
                      <Pencil size={12} /> Edit
                    </Link>
                    <Link to={`/publish/${portfolio.id}`} className="btn btn-ghost btn-sm flex-1">
                      <Cloud size={12} /> Publish
                    </Link>
                    <button
                      onClick={() => duplicate(portfolio.id)}
                      disabled={busyId === portfolio.id}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-40"
                      aria-label={`Duplicate ${portfolio.name}`}
                      title="Duplicate"
                    >
                      <Copy size={13} />
                    </button>
                    {confirmingId === portfolio.id ? (
                      <button
                        onClick={() => remove(portfolio.id)}
                        disabled={busyId === portfolio.id}
                        className="h-8 rounded-full bg-danger px-2.5 text-[11px] font-medium text-white"
                      >
                        Delete?
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setConfirmingId(portfolio.id)
                          window.setTimeout(() => setConfirmingId((v) => (v === portfolio.id ? null : v)), 3000)
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                        aria-label={`Delete ${portfolio.name}`}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {atLimit && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-surface-2 px-4 py-3.5">
          <p className="text-[12.5px] text-ink-2">
            You are using your free portfolio. Pro adds unlimited portfolios, custom domains and removes the badge.
          </p>
          <Link to="/settings" className="btn btn-accent btn-sm">Upgrade to Pro</Link>
        </div>
      )}

      {!cloudflare?.connected && portfolios && portfolios.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-warning/25 bg-warning-soft px-4 py-3.5">
          <p className="text-[12.5px] text-warning">
            Connect Cloudflare to publish. You can keep editing in the meantime.
          </p>
          <a href="/api/auth/cloudflare/start" className="btn btn-sm bg-warning text-white hover:opacity-90">
            Connect Cloudflare
          </a>
        </div>
      )}
    </div>
  )
}
