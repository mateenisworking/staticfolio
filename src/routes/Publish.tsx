import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cloud,
  CloudUpload,
  ExternalLink,
  Globe,
  History,
  Loader2,
  Lock,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { api, errorMessage, ApiError } from '@/lib/api'
import { useSession } from '@/lib/session'
import { formatDate, hostOf, timeAgo } from '@/lib/utils'
import { StatusPill } from '@/components/ui'
import { LabeledInput } from '@/components/Fields'
import type { PortfolioSummary } from '@shared/portfolio/types'

interface Deployment {
  id: string
  url: string | null
  status: string
  error: string | null
  cfDeploymentId: string | null
  createdAt: string
}

interface Domain {
  domain: string
  status: string
  createdAt?: string
}

type PortfolioDetail = PortfolioSummary

function domainTone(status: string) {
  if (status === 'active') return 'success' as const
  if (status === 'pending' || status === 'initializing') return 'warning' as const
  return 'neutral' as const
}

export function Publish() {
  const { id } = useParams<{ id: string }>()
  const { data, refresh } = useSession()
  const [portfolio, setPortfolio] = useState<PortfolioDetail | null>(null)
  const [deployments, setDeployments] = useState<Deployment[]>([])
  const [domains, setDomains] = useState<Domain[]>([])
  const [dnsRecords, setDnsRecords] = useState<{ type: string; name: string; value: string }[]>([])
  const [publishing, setPublishing] = useState(false)
  const [publishStep, setPublishStep] = useState('')
  const [publishError, setPublishError] = useState('')
  const [domainInput, setDomainInput] = useState('')
  const [domainBusy, setDomainBusy] = useState(false)
  const [checking, setChecking] = useState(false)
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

  const loadDomains = useCallback(
    async (refreshStatus = false) => {
      if (!id) return
      try {
        const res = await api.get<{ domains: Domain[]; requiredRecords: { type: string; name: string; value: string }[] }>(
          `/api/portfolios/${id}/domains${refreshStatus ? '?refresh=1' : ''}`,
        )
        setDomains(res.domains)
        setDnsRecords(res.requiredRecords)
      } catch {
        /* domain listing requires a published site */
      }
    },
    [id],
  )

  useEffect(() => {
    void load()
    void loadDeployments()
    void loadDomains()
  }, [load, loadDeployments, loadDomains])

  const connected = data?.cloudflare.connected
  const isPro = data?.entitlements?.plan === 'pro'

  async function publish() {
    if (!id) return
    setPublishing(true)
    setPublishError('')
    setPublishStep('Generating static files…')
    try {
      const res = await api.post<{ deployment: { url: string; fileCount: number }; portfolio: PortfolioDetail }>(
        `/api/portfolios/${id}/deploy`,
      )
      setPublishStep('Live')
      setPortfolio((prev) => (prev ? { ...prev, ...res.portfolio } : res.portfolio))
      toast.success(`Published ${res.deployment.fileCount} files to Cloudflare Pages`)
      await loadDeployments()
      await loadDomains()
      await refresh()
    } catch (err) {
      const message = errorMessage(err)
      setPublishError(message)
      if (err instanceof ApiError && err.status === 409) {
        toast.error('Connect Cloudflare before publishing')
      } else {
        toast.error(message)
      }
      await loadDeployments()
    } finally {
      setPublishing(false)
      setPublishStep('')
    }
  }

  async function connectDomain() {
    if (!id) return
    setDomainBusy(true)
    try {
      await api.post(`/api/portfolios/${id}/domains`, { domain: domainInput })
      setDomainInput('')
      toast.success('Domain added — Cloudflare is verifying it')
      await loadDomains()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setDomainBusy(false)
    }
  }

  async function removeDomain(domain: string) {
    if (!id) return
    try {
      await api.delete(`/api/portfolios/${id}/domains/${encodeURIComponent(domain)}`)
      setDomains((prev) => prev.filter((d) => d.domain !== domain))
      toast.success('Domain removed')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  async function checkDomains() {
    setChecking(true)
    try {
      await loadDomains(true)
      toast('Domain status refreshed from Cloudflare')
    } finally {
      setChecking(false)
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="display text-[26px]">Portfolio unavailable</h1>
        <p className="mt-2 text-[13px] text-muted">{loadError}</p>
        <Link to="/dashboard" className="btn btn-primary mt-5">Back to dashboard</Link>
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
  const failed = deployments.find((d) => d.status === 'failed')

  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 py-8 md:px-8 md:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6">
        <div>
          <p className="label mb-2">Publish</p>
          <h1 className="display text-[32px] leading-tight md:text-[38px]">{portfolio.name}</h1>
          <p className="mt-1.5 text-[13px] text-muted">
            Static files deployed to your own Cloudflare Pages project.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/editor/${portfolio.id}`} className="btn btn-ghost btn-sm">
            <Pencil size={13} /> Edit portfolio
          </Link>
          {portfolio.publishedUrl && (
            <a href={portfolio.publishedUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              <ExternalLink size={13} /> Visit site
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="flex flex-col gap-4">
          <section className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <CloudUpload size={17} />
                </span>
                <div>
                  <h2 className="text-[14px] font-semibold">{published ? 'Published' : 'Ready to publish'}</h2>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {published
                      ? `Last published ${timeAgo(portfolio.publishedAt)}`
                      : 'Your portfolio has not been deployed yet.'}
                  </p>
                </div>
              </div>
              {published ? <StatusPill tone="success">Live</StatusPill> : <StatusPill tone="warning">Draft</StatusPill>}
            </div>

            {portfolio.publishedUrl && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                <a
                  href={portfolio.publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink-2 hover:text-accent"
                >
                  {hostOf(portfolio.publishedUrl)}
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(portfolio.publishedUrl || '').then(() => toast('URL copied'))
                  }}
                  className="text-[11px] text-muted hover:text-ink"
                >
                  Copy
                </button>
              </div>
            )}

            {!connected && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-3">
                <p className="text-[12px] leading-snug text-warning">
                  Connect your Cloudflare account to publish. Staticfolio only asks for Pages access.
                </p>
                <a href="/api/auth/cloudflare/start" className="btn btn-sm bg-warning text-white hover:opacity-90">
                  <Cloud size={13} /> Connect
                </a>
              </div>
            )}

            {sampleContent && (
              <div className="mt-4 flex gap-2 rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-3 text-[12px] text-warning">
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
              <div className="mt-4 flex gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3.5 py-3 text-[12px] text-danger">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">Deployment failed</p>
                  <p className="mt-0.5 leading-snug">{publishError}</p>
                  {/authorization|token|permission/i.test(publishError) && (
                    <a href="/api/auth/cloudflare/start" className="mt-1.5 inline-block font-medium underline">
                      Reconnect Cloudflare
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button onClick={publish} disabled={publishing || !connected} className="btn btn-primary">
                {publishing ? <Loader2 size={15} className="animate-spin" /> : <CloudUpload size={15} />}
                {publishing ? publishStep || 'Publishing…' : published ? 'Publish changes' : 'Publish to Cloudflare'}
              </button>
              <span className="text-[11.5px] text-muted">
                {connected ? `Target: ${data?.cloudflare.accounts[0]?.name || 'Cloudflare account'}` : 'Cloudflare not connected'}
              </span>
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-2 text-ink-2">
                  <Globe size={17} />
                </span>
                <div>
                  <h2 className="text-[14px] font-semibold">Custom domain</h2>
                  <p className="mt-0.5 text-[12px] text-muted">Serve your portfolio from your own domain.</p>
                </div>
              </div>
              {!isPro && <StatusPill tone="accent">Pro</StatusPill>}
            </div>

            {!isPro ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-2 px-3.5 py-3">
                <p className="text-[12px] text-ink-2">Custom domains are included with Staticfolio Pro.</p>
                <Link to="/settings" className="btn btn-accent btn-sm">Upgrade</Link>
              </div>
            ) : !published ? (
              <p className="mt-4 rounded-lg border border-dashed border-line px-3.5 py-3 text-[12px] text-muted">
                Publish your portfolio first, then connect a domain.
              </p>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap items-end gap-2">
                  <LabeledInput
                    label="Domain"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="www.yourname.com"
                    className="min-w-[220px] flex-1"
                  />
                  <button onClick={connectDomain} disabled={domainBusy || !domainInput.trim()} className="btn btn-primary btn-sm">
                    {domainBusy ? <Loader2 size={13} className="animate-spin" /> : null} Connect domain
                  </button>
                </div>

                {domains.length > 0 && (
                  <div className="mt-4 flex flex-col gap-2">
                    {domains.map((domain) => (
                      <div key={domain.domain} className="rounded-lg border border-line px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="min-w-0 flex-1 truncate font-mono text-[12px]">{domain.domain}</span>
                          <StatusPill tone={domainTone(domain.status)}>{domain.status}</StatusPill>
                          <button
                            onClick={() => removeDomain(domain.domain)}
                            className="rounded p-1 text-faint hover:bg-danger-soft hover:text-danger"
                            aria-label={`Remove ${domain.domain}`}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        {domain.status !== 'active' && dnsRecords.length > 0 && (
                          <div className="mt-2 rounded border border-line bg-surface-2 p-2 font-mono text-[10.5px] text-muted">
                            {dnsRecords.map((record) => (
                              <p key={record.type}>
                                {record.type} &nbsp;{record.name} &nbsp;→&nbsp; {record.value}
                              </p>
                            ))}
                            <p className="mt-1 font-sans text-[10.5px] leading-snug text-faint">
                              Add this record at your DNS provider. Cloudflare verifies the domain automatically.
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                    <button onClick={checkDomains} disabled={checking} className="btn btn-ghost btn-sm self-start">
                      <RefreshCw size={12} className={checking ? 'animate-spin' : ''} /> Check domain status
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-2 text-ink-2">
                <History size={17} />
              </span>
              <div>
                <h2 className="text-[14px] font-semibold">Deployments</h2>
                <p className="mt-0.5 text-[12px] text-muted">The last 20 deployments for this portfolio.</p>
              </div>
            </div>
            {deployments.length === 0 ? (
              <p className="mt-4 text-[12px] text-faint">No deployments yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-line">
                {deployments.map((deployment) => (
                  <div key={deployment.id} className="flex flex-wrap items-center gap-2 py-2.5">
                    <StatusPill tone={deployment.status === 'success' ? 'success' : 'danger'}>
                      {deployment.status === 'success' ? 'Success' : 'Failed'}
                    </StatusPill>
                    <span className="text-[12px] text-ink-2">{formatDate(deployment.createdAt)}</span>
                    {deployment.url ? (
                      <a
                        href={deployment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-muted hover:text-accent"
                      >
                        {hostOf(deployment.url)} <ArrowUpRight size={10} />
                      </a>
                    ) : (
                      <span className="ml-auto max-w-[60%] truncate text-[11px] text-danger" title={deployment.error || ''}>
                        {deployment.error}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="card p-5">
            <h2 className="text-[13px] font-semibold">Before you publish</h2>
            <ul className="mt-3 space-y-3 text-[12px]">
              <li className="flex gap-2.5">
                <span className={connected ? 'text-success' : 'text-warning'}>
                  {connected ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                </span>
                <span>
                  <strong className="font-medium">Cloudflare connected</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    {connected ? data?.cloudflare.accounts[0]?.name : 'Required to deploy'}
                  </span>
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className={portfolio.publishedUrl ? 'text-success' : 'text-muted'}>
                  {portfolio.publishedUrl ? <Check size={14} /> : <Lock size={14} />}
                </span>
                <span>
                  <strong className="font-medium">Static output</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    One self-contained page, no backend runtime.
                  </span>
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="text-accent"><Check size={14} /></span>
                <span>
                  <strong className="font-medium">SEO included</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Title, description, Open Graph and structured data.
                  </span>
                </span>
              </li>
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="text-[13px] font-semibold">Your site stays yours</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Publishing creates a Cloudflare Pages project in your account. Delete Staticfolio and the site keeps
              working. You can also download the exact files we deploy.
            </p>
            <a href={`/api/portfolios/${portfolio.id}/export`} className="btn btn-ghost btn-sm mt-3">
              Download static site (.zip)
            </a>
          </section>

          {failed && (
            <section className="rounded-xl border border-danger/25 bg-danger-soft p-4">
              <p className="text-[12px] font-medium text-danger">Last failure</p>
              <p className="mt-1 text-[11.5px] leading-snug text-danger/90">{failed.error}</p>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
