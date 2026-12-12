import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CloudUpload,
  ExternalLink,
  History,
  Loader2,
  Pencil,
  RotateCcw,
} from 'lucide-react'
import { api, errorMessage, ApiError } from '@/lib/api'
import { useSession } from '@/lib/session'
import { formatDate, timeAgo } from '@/lib/utils'
import { StatusPill } from '@/components/ui'
import { PortfolioAddress } from '@/components/PortfolioAddress'
import type { PortfolioSummary } from '@shared/portfolio/types'

interface Deployment {
  id: string
  url: string | null
  status: string
  error: string | null
  fileCount: number
  bytes: number
  kind: string
  active: boolean
  createdAt: string
}

type PortfolioDetail = PortfolioSummary

function SectionHeading({
  icon,
  title,
  description,
  trailing,
}: {
  icon: ReactNode
  title: string
  description: string
  trailing?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
          {icon}
        </span>
        <div>
          <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      {trailing}
    </div>
  )
}

function formatBytes(bytes: number): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function publishMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const code = (err.payload as { code?: string } | null)?.code
    if (code === 'USERNAME_REQUIRED' || code === 'ADDRESS_REQUIRED') return 'Choose your portfolio address before publishing.'
    if (err.status === 402 || err.status === 409) return err.message
  }
  return 'Something went wrong while publishing. Please try again.'
}

export function Publish() {
  const { id } = useParams<{ id: string }>()
  const { data, refresh } = useSession()
  const [portfolio, setPortfolio] = useState<PortfolioDetail | null>(null)
  const [deployments, setDeployments] = useState<Deployment[]>([])
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState('')
  const [busyRollback, setBusyRollback] = useState<string | null>(null)
  const [loadError, setLoadError] = useState('')
  const [sampleContent, setSampleContent] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    try {
      const res = await api.get<{ portfolio: PortfolioDetail }>(`/api/portfolios/${id}`)
      setPortfolio(res.portfolio)
      const sample = await api.get<{ sample: boolean }>(`/api/portfolios/${id}/sample-status`).catch(() => ({ sample: false }))
      setSampleContent(sample.sample)
    } catch (err) {
      setLoadError(errorMessage(err))
    }
  }, [id])

  const loadDeployments = useCallback(async () => {
    if (!id) return
    try {
      const res = await api.get<{ deployments: Deployment[] }>(`/api/portfolios/${id}/deployments`)
      setDeployments(res.deployments)
    } catch {
      /* history is secondary */
    }
  }, [id])

  useEffect(() => {
    void load()
    void loadDeployments()
  }, [load, loadDeployments])

  const username = data?.user?.username ?? null
  const publishingConfigured = data?.publishingConfigured !== false

  async function publish() {
    if (!id) return
    setPublishing(true)
    setPublishError('')
    try {
      const res = await api.post<{ deployment: Deployment; portfolio: PortfolioDetail }>(`/api/portfolios/${id}/deploy`)
      setPortfolio((prev) => (prev ? { ...prev, ...res.portfolio } : res.portfolio))
      toast.success('Your portfolio is live')
      await loadDeployments()
      await refresh()
    } catch (err) {
      setPublishError(publishMessage(err))
      await loadDeployments()
    } finally {
      setPublishing(false)
    }
  }

  async function restore(deploymentId: string) {
    if (!id) return
    setBusyRollback(deploymentId)
    try {
      const res = await api.post<{ portfolio: PortfolioDetail }>(`/api/portfolios/${id}/rollback`, { deploymentId })
      setPortfolio((prev) => (prev ? { ...prev, ...res.portfolio } : res.portfolio))
      toast.success('That version is live again')
      await loadDeployments()
      await refresh()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusyRollback(null)
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="display text-[28px]">Portfolio unavailable</h1>
        <p className="mt-2 text-[13px] text-muted">{loadError}</p>
        <Link to="/dashboard" className="btn btn-primary mt-6">Back to dashboard</Link>
      </div>
    )
  }

  if (!portfolio) {
    return (
      <div className="flex items-center justify-center py-32 text-muted">
        <Loader2 className="animate-spin" size={18} />
      </div>
    )
  }

  const published = Boolean(portfolio.publishedUrl)
  const activeDeployment = deployments.find((deployment) => deployment.active)
  const failed = deployments.find((deployment) => deployment.status === 'failed')

  return (
    <div className="mx-auto w-full max-w-[1080px] px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-start justify-between gap-5 pb-8">
        <div>
          <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1.5 text-[12px] text-muted transition-colors hover:text-ink">
            <ArrowLeft size={13} /> My portfolio
          </Link>
          <p className="label mb-3">Publish</p>
          <h1 className="display text-[32px] leading-[1.05] md:text-[42px]">{portfolio.name}</h1>
          <p className="mt-2.5 text-[13px] text-muted">Put your portfolio online, and keep it up to date.</p>
        </div>
        <div className="flex gap-2 pt-1">
          <Link to={`/editor/${portfolio.id}`} className="btn btn-ghost btn-sm">
            <Pencil size={13} /> Edit portfolio
          </Link>
          {portfolio.publishedUrl && (
            <a href={portfolio.publishedUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              <ExternalLink size={13} /> View your website
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <section className="card p-5 md:p-6">
            <SectionHeading
              icon={<CloudUpload size={18} />}
              title={published ? 'Published' : 'Ready to publish'}
              description={
                published ? `Last published ${timeAgo(portfolio.publishedAt)}` : 'Your portfolio is not online yet.'
              }
              trailing={published ? <StatusPill tone="success">Live</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}
            />

            {portfolio.publishedUrl && (
              <div className="mt-5 flex items-center gap-2 rounded-[10px] border border-line bg-surface-2 px-3 py-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                <a
                  href={portfolio.publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-ink-2 hover:text-accent"
                >
                  {portfolio.publishedUrl.replace(/^https?:\/\//, '')}
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(portfolio.publishedUrl || '').then(() => toast('Link copied'))
                  }}
                  className="rounded-full border border-line px-2.5 py-1 text-[10.5px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  Copy
                </button>
              </div>
            )}

            {!username && (
              <div className="mt-4 flex gap-2.5 rounded-[10px] border border-warning/30 bg-warning-soft px-3.5 py-3 text-[12px] text-warning">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">Choose your portfolio address first.</p>
                  <p className="mt-0.5 leading-snug">
                    Add the link you want people to visit, then publish.
                  </p>
                </div>
              </div>
            )}

            {sampleContent && (
              <div className="mt-4 flex gap-2.5 rounded-[10px] border border-warning/30 bg-warning-soft px-3.5 py-3 text-[12px] text-warning">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">This portfolio still contains the template’s sample content.</p>
                  <p className="mt-0.5 leading-snug">
                    Publishing now would publish the demo name, projects and links as your own.{' '}
                    <Link to={`/editor/${portfolio.id}`} className="font-medium underline">
                      Replace the sample content
                    </Link>{' '}
                    before you go live.
                  </p>
                </div>
              </div>
            )}

            {publishError && (
              <div className="mt-4 flex gap-2.5 rounded-[10px] border border-danger/25 bg-danger-soft px-3.5 py-3 text-[12px] text-danger">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">Publishing failed</p>
                  <p className="mt-0.5 leading-snug">{publishError}</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <button
                onClick={publish}
                disabled={publishing || !username}
                className="btn btn-accent disabled:cursor-not-allowed"
              >
                {publishing ? <Loader2 size={15} className="animate-spin" /> : <CloudUpload size={15} />}
                {publishing ? 'Publishing your portfolio…' : published ? 'Publish changes' : 'Publish portfolio'}
              </button>
              <span className="text-[11.5px] text-muted">
                {!publishingConfigured
                  ? 'Publishing is temporarily unavailable. Please try again later.'
                  : !username
                    ? 'Choose your portfolio address to publish.'
                    : 'You can publish as often as you like.'}
              </span>
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <SectionHeading
              icon={<History size={18} />}
              title="Publishing history"
              description="The last 20 times this portfolio went live."
            />
            {deployments.length === 0 ? (
              <p className="mt-5 text-[12px] text-faint">No deployments yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-line">
                {deployments.map((deployment) => (
                  <div key={deployment.id} className="flex flex-wrap items-center gap-2.5 py-2.5">
                    <StatusPill tone={deployment.status === 'success' ? 'success' : 'danger'}>
                      {deployment.status === 'success' ? (deployment.active ? 'Current' : 'Success') : 'Failed'}
                    </StatusPill>
                    {deployment.kind === 'rollback' && <span className="text-[10.5px] uppercase tracking-[0.08em] text-faint">Restored</span>}
                    <span className="text-[12px] text-ink-2">{formatDate(deployment.createdAt)}</span>
                    {deployment.status === 'success' && (
                      <span className="text-[11px] text-faint">
                        {deployment.fileCount} files · {formatBytes(deployment.bytes)}
                      </span>
                    )}
                    {deployment.status === 'success' && deployment.url ? (
                      <a
                        href={deployment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1 font-mono text-[10.5px] text-muted hover:text-accent"
                      >
                        Open <ArrowUpRight size={10} />
                      </a>
                    ) : (
                      <span className="ml-auto max-w-[50%] truncate text-[11px] text-danger" title={deployment.error || ''}>
                        {deployment.error}
                      </span>
                    )}
                    {deployment.status === 'success' && !deployment.active && deployment.fileCount > 0 && (
                      <button
                        onClick={() => restore(deployment.id)}
                        disabled={busyRollback !== null}
                        className="btn btn-quiet btn-sm"
                      >
                        {busyRollback === deployment.id ? <Loader2 size={11} className="animate-spin" /> : <RotateCcw size={11} />}
                        Restore
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-5">
          <section className="card p-5">
            <SectionHeading
              icon={<CheckCircle2 size={18} />}
              title="Your portfolio address"
              description="The link people will use to see your work."
            />
            <PortfolioAddress current={username} className="mt-5" />
          </section>

          <section className="card p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.01em]">Before you publish</h2>
            <ul className="mt-4 space-y-3.5 text-[12px]">
              <li className="flex gap-2.5">
                <span className={username ? 'text-success' : 'text-warning'}>
                  {username ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                </span>
                <span>
                  <strong className="font-medium">Your portfolio address</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    {username ? 'Ready to share' : 'Choose the link you want people to visit'}
                  </span>
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className={sampleContent ? 'text-warning' : 'text-accent'}>
                  {sampleContent ? <AlertTriangle size={14} /> : <Check size={14} />}
                </span>
                <span>
                  <strong className="font-medium">Your work, reviewed</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    {sampleContent ? 'Sample projects are still in place.' : 'Check that names, projects and links are yours.'}
                  </span>
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className={portfolio.publishedUrl ? 'text-success' : 'text-muted'}>
                  <Check size={14} />
                </span>
                <span>
                  <strong className="font-medium">Search and sharing</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Your title, description and link preview are included.
                  </span>
                </span>
              </li>
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.01em]">Publish whenever you like</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Every publish updates your live portfolio. Previous versions stay in the history, so you can restore one
              at any time.
            </p>
            {activeDeployment && (
              <p className="mt-3 border-t border-line pt-3 text-[11px] text-faint">
                Current version · {activeDeployment.fileCount} files · {formatBytes(activeDeployment.bytes)}
              </p>
            )}
          </section>

          {failed && (
            <section className="rounded-[12px] border border-danger/25 bg-danger-soft p-4">
              <p className="text-[12px] font-medium text-danger">Last failure</p>
              <p className="mt-1 text-[11.5px] leading-snug text-danger/90">{failed.error}</p>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
