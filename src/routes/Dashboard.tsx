import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowUpRight,
  Cloud,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  LayoutTemplate,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { timeAgo, cn, hostOf } from '@/lib/utils'
import { EmptyState, PageHeader, Spinner, StatusPill } from '@/components/ui'
import { getTemplate } from '@shared/portfolio/templates'
import type { PortfolioSummary } from '@shared/portfolio/types'

type Filter = 'all' | 'published' | 'draft'

export function Dashboard() {
  const { data, refresh } = useSession()
  const [params] = useSearchParams()
  const [portfolios, setPortfolios] = useState<PortfolioSummary[] | null>(null)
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
    <div className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
      <PageHeader
        eyebrow="Dashboard"
        title={data?.user?.name ? `Hello, ${data.user.name.split(' ')[0]}.` : 'Your portfolios'}
        description="Create a portfolio from a template, keep it updated, and publish it to your own Cloudflare account."
        actions={
          <Link to="/templates" className="btn btn-primary">
            <Plus size={15} /> New portfolio
          </Link>
        }
      />

      <div className="grid gap-3 md:grid-cols-3">
        <div className="card flex items-start gap-3 p-4">
          <span className={cn('mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg', cloudflare?.connected ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning')}>
            <Cloud size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-medium">Cloudflare</p>
            {cloudflare?.connected ? (
              <p className="mt-0.5 truncate text-[11.5px] text-muted">{cloudflare.accounts[0]?.name || 'Connected'}</p>
            ) : (
              <p className="mt-0.5 text-[11.5px] text-muted">Not connected yet</p>
            )}
            {!cloudflare?.connected && (
              <a href="/api/auth/cloudflare/start" className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-accent hover:underline">
                Connect Cloudflare <ArrowUpRight size={11} />
              </a>
            )}
          </div>
        </div>
        <div className="card flex items-start gap-3 p-4">
          <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <FileText size={15} />
          </span>
          <div>
            <p className="text-[12.5px] font-medium">{plan === 'pro' ? 'Pro plan' : 'Free plan'}</p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              {plan === 'pro' ? 'Unlimited portfolios and custom domains' : `${data?.portfolioCount ?? 0} of 1 portfolio used`}
            </p>
            <Link to="/settings" className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-accent hover:underline">
              {plan === 'pro' ? 'Manage billing' : 'Upgrade'} <ArrowUpRight size={11} />
            </Link>
          </div>
        </div>
        <div className="card flex items-start gap-3 p-4">
          <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-muted">
            <LayoutTemplate size={15} />
          </span>
          <div>
            <p className="text-[12.5px] font-medium">Templates</p>
            <p className="mt-0.5 text-[11.5px] text-muted">Six designed portfolio layouts</p>
            <Link to="/templates" className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-accent hover:underline">
              Browse gallery <ArrowUpRight size={11} />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          {(
            [
              ['all', 'All'],
              ['published', 'Published'],
              ['draft', 'Drafts'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={cn(
                'rounded-full px-3 py-1 text-[12px] transition-colors',
                filter === value ? 'bg-ink text-white' : 'text-muted hover:bg-surface-2 hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
          <span className="ml-1 text-[11.5px] text-faint">{portfolios?.length ?? 0} total</span>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search portfolios"
            className="field w-52 pl-8 text-[12.5px]"
          />
        </div>
      </div>

      {portfolios === null ? (
        <div className="flex items-center justify-center py-24 text-muted"><Spinner /></div>
      ) : portfolios.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<FolderOpen size={18} />}
            title="No portfolios yet"
            description="Start from a designed template, replace the sample content with your own work, and publish it to Cloudflare."
            action={
              <Link to="/templates" className="btn btn-primary">
                <LayoutTemplate size={15} /> Choose a template
              </Link>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center text-[13px] text-muted">No portfolios match this filter.</div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((portfolio) => {
            const template = getTemplate(portfolio.templateId)
            const published = Boolean(portfolio.publishedUrl)
            return (
              <article key={portfolio.id} className="card group overflow-hidden transition-shadow hover:shadow-[0_10px_30px_rgba(22,21,15,0.06)]">
                <Link to={`/editor/${portfolio.id}`} className="block">
                  <div className="relative h-[150px] overflow-hidden border-b border-line" style={{ background: template.preview.bg }}>
                    <div className="absolute inset-0 flex flex-col justify-between p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: template.preview.text, opacity: 0.55 }}>
                          {template.name}
                        </span>
                        <span className="h-4 w-4 rounded-sm" style={{ background: template.preview.accent }} />
                      </div>
                      <div>
                        <div className="h-2.5 w-2/3 rounded-sm" style={{ background: template.preview.text, opacity: 0.85 }} />
                        <div className="mt-1.5 h-1.5 w-1/2 rounded-sm" style={{ background: template.preview.text, opacity: 0.3 }} />
                        <div className="mt-3 flex gap-1.5">
                          <div className="h-5 w-12 rounded-sm" style={{ background: template.preview.accent }} />
                          <div className="h-5 w-12 rounded-sm border" style={{ borderColor: template.preview.text, opacity: 0.25 }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={`/editor/${portfolio.id}`} className="block truncate text-[14px] font-semibold hover:text-accent">
                        {portfolio.name}
                      </Link>
                      <p className="mt-0.5 text-[11.5px] text-muted">Edited {timeAgo(portfolio.updatedAt)}</p>
                    </div>
                    {published ? (
                      <StatusPill tone="success">Published</StatusPill>
                    ) : (
                      <StatusPill tone="warning">Draft</StatusPill>
                    )}
                  </div>

                  {portfolio.publishedUrl ? (
                    <div className="mt-3 flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      <a
                        href={portfolio.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink-2 hover:text-accent"
                      >
                        {hostOf(portfolio.customDomainStatus === 'active' ? portfolio.customDomain : portfolio.publishedUrl)}
                      </a>
                      <a href={portfolio.publishedUrl} target="_blank" rel="noopener noreferrer" aria-label="Open published site" className="text-faint hover:text-ink">
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-md border border-dashed border-line px-2 py-1.5 text-[11px] text-faint">
                      Not published yet
                    </p>
                  )}

                  {portfolio.lastDeploymentStatus === 'failed' && (
                    <p className="mt-2 text-[11px] text-danger">The last deployment failed. Open the publish page for details.</p>
                  )}

                  <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-3">
                    <Link to={`/editor/${portfolio.id}`} className="btn btn-ghost btn-sm flex-1">
                      <Pencil size={13} /> Edit
                    </Link>
                    <Link to={`/publish/${portfolio.id}`} className="btn btn-ghost btn-sm flex-1">
                      <Cloud size={13} /> Publish
                    </Link>
                    <button
                      onClick={() => duplicate(portfolio.id)}
                      disabled={busyId === portfolio.id}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-40"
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
                        className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-danger-soft hover:text-danger"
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
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
          <p className="text-[12.5px] text-ink-2">
            You are using your free portfolio. Pro adds unlimited portfolios, custom domains and removes the badge.
          </p>
          <Link to="/settings" className="btn btn-accent btn-sm">Upgrade to Pro</Link>
        </div>
      )}

      {!cloudflare?.connected && portfolios && portfolios.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning-soft p-4">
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
