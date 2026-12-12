import crypto from 'node:crypto'
import { config } from './env'
import { pool, type CloudflareAccountRow, type PortfolioRow } from './db'
import { decryptSecret, encryptSecret } from './crypto'
import { renderPortfolio } from '../shared/portfolio/render'
import { normalizeDocument } from '../shared/portfolio/document'

export class CloudflareError extends Error {
  status: number
  code?: number
  constructor(message: string, status = 502, code?: number) {
    super(message)
    this.name = 'CloudflareError'
    this.status = status
    this.code = code
  }
}

interface TokenResponse {
  access_token: string
  refresh_token?: string
  expires_in?: number
  scope?: string
  token_type?: string
}

export function buildAuthorizationUrl(state: string, challenge: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.cloudflare.clientId,
    redirect_uri: `${config.appUrl}/api/auth/cloudflare/callback`,
    scope: config.cloudflare.scopes,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  return `${config.cloudflare.authUrl}?${params.toString()}`
}

export async function exchangeCode(code: string, verifier: string): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: `${config.appUrl}/api/auth/cloudflare/callback`,
    client_id: config.cloudflare.clientId,
    client_secret: config.cloudflare.clientSecret,
    code_verifier: verifier,
  })
  const res = await fetch(config.cloudflare.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
  })
  const text = await res.text()
  if (!res.ok) {
    let detail = text.slice(0, 300)
    try {
      const parsed = JSON.parse(text) as { error?: string; error_description?: string }
      detail = parsed.error_description || parsed.error || detail
    } catch {
      /* keep raw */
    }
    throw new CloudflareError(`Cloudflare authorization failed: ${detail}`, 401)
  }
  return JSON.parse(text) as TokenResponse
}

async function refreshAccessToken(account: CloudflareAccountRow): Promise<string> {
  const refresh = decryptSecret(account.refresh_token_enc)
  if (!refresh) throw new CloudflareError('Cloudflare authorization expired. Reconnect your Cloudflare account.', 401)
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refresh,
    client_id: config.cloudflare.clientId,
    client_secret: config.cloudflare.clientSecret,
  })
  const res = await fetch(config.cloudflare.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
  })
  if (!res.ok) {
    throw new CloudflareError('Cloudflare authorization expired or was revoked. Reconnect your Cloudflare account.', 401)
  }
  const token = (await res.json()) as TokenResponse
  const expiresAt = token.expires_in ? new Date(Date.now() + Math.max(30, token.expires_in - 60) * 1000) : null
  await pool.query(
    `UPDATE cloudflare_accounts SET access_token_enc = $1, refresh_token_enc = $2, token_expires_at = $3,
     scope = COALESCE($4, scope), updated_at = now() WHERE id = $5`,
    [
      encryptSecret(token.access_token),
      token.refresh_token ? encryptSecret(token.refresh_token) : account.refresh_token_enc,
      expiresAt,
      token.scope ?? null,
      account.id,
    ],
  )
  return token.access_token
}

export async function getCloudflareAccount(userId: string): Promise<{ account: CloudflareAccountRow; token: string }> {
  const result = await pool.query<CloudflareAccountRow>(
    'SELECT * FROM cloudflare_accounts WHERE user_id = $1 ORDER BY created_at ASC LIMIT 1',
    [userId],
  )
  const account = result.rows[0]
  if (!account) {
    throw new CloudflareError('Connect your Cloudflare account before publishing.', 409)
  }
  const expiresAt = account.token_expires_at ? new Date(account.token_expires_at).getTime() : 0
  let token = decryptSecret(account.access_token_enc)
  if (!token) throw new CloudflareError('Cloudflare credentials are unreadable. Reconnect your Cloudflare account.', 401)
  if (expiresAt && expiresAt < Date.now() + 30_000) {
    token = await refreshAccessToken(account)
  }
  return { account, token }
}

async function cfApi<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${config.cloudflare.apiBase}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init.headers || {}),
    },
  })
  const text = await res.text()
  let payload: { success?: boolean; result?: T; errors?: { code: number; message: string }[] } = {}
  try {
    payload = text ? JSON.parse(text) : {}
  } catch {
    throw new CloudflareError(`Cloudflare returned an unreadable response (${res.status}).`, 502)
  }
  if (!res.ok || payload.success === false) {
    const first = payload.errors?.[0]
    const message = first?.message || `Cloudflare API error (${res.status})`
    throw new CloudflareError(message, res.status === 401 || res.status === 403 ? 403 : 502, first?.code)
  }
  return payload.result as T
}

export async function listAccounts(token: string): Promise<{ id: string; name: string }[]> {
  const result = await cfApi<{ id: string; name: string }[]>(token, '/accounts?per_page=50')
  return (result || []).map((a) => ({ id: a.id, name: a.name || a.id }))
}

export async function fetchUserinfo(token: string): Promise<{ sub?: string; email?: string; name?: string }> {
  try {
    const res = await fetch(config.cloudflare.userinfoUrl, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) return {}
    const data = (await res.json()) as Record<string, unknown>
    const source = (data.result as Record<string, unknown>) ?? data
    return {
      sub: typeof source.sub === 'string' ? source.sub : typeof source.id === 'string' ? source.id : undefined,
      email: typeof source.email === 'string' ? source.email : undefined,
      name: typeof source.name === 'string' ? source.name : undefined,
    }
  } catch {
    return {}
  }
}

export async function revokeToken(token: string): Promise<void> {
  try {
    const body = new URLSearchParams({ token, client_id: config.cloudflare.clientId, client_secret: config.cloudflare.clientSecret })
    await fetch(config.cloudflare.revokeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
  } catch {
    // best effort
  }
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'portfolio'
  )
}

export function projectNameFor(portfolio: PortfolioRow): string {
  if (portfolio.cf_project_name) return portfolio.cf_project_name
  return `${slugify(portfolio.name)}-${portfolio.id.replace(/-/g, '').slice(0, 8)}`.slice(0, 58)
}

interface PagesProject {
  name: string
  subdomain?: string
  domains?: string[]
}

async function ensureProject(token: string, accountId: string, projectName: string): Promise<PagesProject> {
  const projects = await cfApi<PagesProject[]>(token, `/accounts/${accountId}/pages/projects?per_page=100`)
  const existing = (projects || []).find((p) => p.name === projectName)
  if (existing) return existing
  return cfApi<PagesProject>(token, `/accounts/${accountId}/pages/projects`, {
    method: 'POST',
    body: JSON.stringify({ name: projectName, production_branch: 'main' }),
  })
}

interface PagesDeployment {
  id: string
  url?: string
  environment?: string
  latest_stage?: { name?: string; status?: string }
}

function hashFile(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 32)
}

export interface DeployResult {
  deploymentId: string
  deploymentUrl: string
  liveUrl: string
  projectName: string
  status: string
  fileCount: number
}

export async function deployPortfolio(params: {
  portfolio: PortfolioRow
  branding: boolean
}): Promise<DeployResult> {
  const { portfolio } = params
  const { account, token } = await getCloudflareAccount(portfolio.user_id)
  const projectName = projectNameFor(portfolio)
  const project = await ensureProject(token, account.cf_account_id, projectName)
  const liveUrl = `https://${project.subdomain || `${projectName}.pages.dev`}`

  const doc = normalizeDocument(portfolio.document)
  const rendered = renderPortfolio(doc, { siteUrl: liveUrl, branding: params.branding })

  const manifest: Record<string, string> = {}
  const form = new FormData()
  for (const file of rendered.files) {
    const hash = hashFile(file.content)
    manifest[`/${file.path}`] = hash
    form.append(hash, new Blob([file.content], { type: file.contentType }), hash)
  }
  form.append('manifest', JSON.stringify(manifest))

  const deployment = await cfApi<PagesDeployment>(token, `/accounts/${account.cf_account_id}/pages/projects/${projectName}/deployments`, {
    method: 'POST',
    body: form,
  })

  return {
    deploymentId: deployment.id,
    deploymentUrl: deployment.url || liveUrl,
    liveUrl,
    projectName,
    status: deployment.latest_stage?.status || 'success',
    fileCount: rendered.files.length,
  }
}

export interface DomainState {
  domain: string
  status: string
}

function normalizeDomainStatus(value: unknown): string {
  const raw = typeof value === 'string' ? value.toLowerCase() : ''
  if (['active', 'pending', 'initializing', 'deactivated', 'error'].includes(raw)) return raw
  return 'pending'
}

export async function addCustomDomain(portfolio: PortfolioRow, domain: string): Promise<DomainState> {
  const { account, token } = await getCloudflareAccount(portfolio.user_id)
  const projectName = projectNameFor(portfolio)
  const result = await cfApi<{ name?: string; status?: string; domain?: string }>(
    token,
    `/accounts/${account.cf_account_id}/pages/projects/${projectName}/domains`,
    { method: 'POST', body: JSON.stringify({ name: domain }) },
  )
  return { domain: result.name || result.domain || domain, status: normalizeDomainStatus(result.status) }
}

export async function getCustomDomain(portfolio: PortfolioRow, domain: string): Promise<DomainState> {
  const { account, token } = await getCloudflareAccount(portfolio.user_id)
  const projectName = projectNameFor(portfolio)
  const result = await cfApi<{ name?: string; status?: string; domain?: string }>(
    token,
    `/accounts/${account.cf_account_id}/pages/projects/${projectName}/domains/${encodeURIComponent(domain)}`,
  )
  return { domain: result.name || result.domain || domain, status: normalizeDomainStatus(result.status) }
}

export async function deleteCustomDomain(portfolio: PortfolioRow, domain: string): Promise<void> {
  const { account, token } = await getCloudflareAccount(portfolio.user_id)
  const projectName = projectNameFor(portfolio)
  await cfApi(token, `/accounts/${account.cf_account_id}/pages/projects/${projectName}/domains/${encodeURIComponent(domain)}`, {
    method: 'DELETE',
  })
}

export async function listDeployments(token: string, accountId: string, projectName: string): Promise<PagesDeployment[]> {
  return cfApi<PagesDeployment[]>(token, `/accounts/${accountId}/pages/projects/${projectName}/deployments?per_page=10`)
}
