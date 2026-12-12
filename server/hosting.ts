import crypto from 'node:crypto'
import { config } from './env'
import { pool, type DeploymentRow, type PortfolioRow, type UserRow } from './db'
import { normalizeDocument } from '../shared/portfolio/document'
import { renderSite, type SiteBuild, type SiteFile } from '../shared/portfolio/site'
import { SECTION_IDS } from '../shared/portfolio/types'
import { archiveBucket, getObjectStore, publicBucket, type ObjectStore } from './r2'
import type { Entitlements } from './entitlements'

/**
 * Publishing writes a complete static site to Staticfolio-managed object
 * storage. Public objects are exact keys under the username namespace, so a
 * visitor's request is served by R2's custom domain directly — no server, no
 * database query and no Worker run on the visitor's behalf.
 */

export class HostingError extends Error {
  status: number
  code?: string
  constructor(message: string, status = 500, code?: string) {
    super(message)
    this.name = 'HostingError'
    this.status = status
    this.code = code
  }
}

export interface ManifestEntry {
  key: string
  path: string
  contentType: string
  cacheControl: string
  bytes: number
}

export interface PublicObject {
  key: string
  path: string
  file: SiteFile
}

export interface PreviousVersion {
  deploymentId: string
  archivePrefix: string
  manifest: ManifestEntry[]
}

export interface PublishResult {
  deploymentId: string
  url: string
  fileCount: number
  bytes: number
  status: 'success'
}

export interface Namespace {
  base: string
  publicUrl: string
}

const RESERVED_PAGE_SLUGS = new Set<string>([...SECTION_IDS, 'assets', 'sitemap.xml', 'robots.txt'])

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

export function resolveNamespace(
  user: Pick<UserRow, 'username'>,
  portfolio: Pick<PortfolioRow, 'is_primary' | 'public_slug'>,
): Namespace {
  if (!user.username) {
    throw new HostingError('Choose your portfolio address before publishing.', 409, 'USERNAME_REQUIRED')
  }
  if (portfolio.is_primary) {
    return { base: user.username, publicUrl: `${config.portfolioBaseUrl}/${user.username}` }
  }
  if (!portfolio.public_slug) {
    throw new HostingError('Choose an address for this portfolio before publishing.', 409, 'ADDRESS_REQUIRED')
  }
  return {
    base: `${user.username}/${portfolio.public_slug}`,
    publicUrl: `${config.portfolioBaseUrl}/${user.username}/${portfolio.public_slug}`,
  }
}

/** Every portfolio except the primary one gets a stable slug under the username. */
export async function ensurePublicSlug(portfolio: PortfolioRow): Promise<string> {
  if (portfolio.public_slug) return portfolio.public_slug
  let base = slugify(portfolio.name) || 'portfolio'
  if (RESERVED_PAGE_SLUGS.has(base)) base = `p-${base}`
  base = base.slice(0, 40)
  for (let attempt = 1; attempt <= 50; attempt += 1) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`
    const exists = await pool.query('SELECT 1 FROM portfolios WHERE user_id = $1 AND public_slug = $2 AND id <> $3', [
      portfolio.user_id,
      candidate,
      portfolio.id,
    ])
    if ((exists.rowCount ?? 0) > 0) continue
    try {
      const updated = await pool.query<{ public_slug: string }>(
        'UPDATE portfolios SET public_slug = $1 WHERE id = $2 AND user_id = $3 RETURNING public_slug',
        [candidate, portfolio.id, portfolio.user_id],
      )
      if (updated.rows[0]) return updated.rows[0].public_slug
    } catch (err) {
      if ((err as { code?: string }).code !== '23505') throw err
    }
  }
  throw new HostingError('Could not assign an address to this portfolio.', 409, 'ADDRESS_REQUIRED')
}

export function assertSafeObjectKey(key: string): void {
  if (!key || key.length > 512) throw new HostingError('Unsafe object key.', 500, 'UNSAFE_KEY')
  if (key.startsWith('/') || key.includes('//')) throw new HostingError('Unsafe object key.', 500, 'UNSAFE_KEY')
  // A single trailing slash is the trailing-slash homepage key ("username/").
  const normalized = key.endsWith('/') ? key.slice(0, -1) : key
  if (!normalized || normalized.split('/').some((segment) => segment === '..' || segment === '.' || !segment)) {
    throw new HostingError('Unsafe object key.', 500, 'UNSAFE_KEY')
  }
  for (const char of key) {
    const code = char.codePointAt(0) ?? 0
    if (code < 0x20 || code === 0x7f) throw new HostingError('Unsafe object key.', 500, 'UNSAFE_KEY')
  }
}

/**
 * Maps rendered site files to the exact public object keys.
 * /{username} -> key "{username}" (and "{username}/")
 * /{username}/about -> key "{username}/about"
 * /{username}/assets/app.css -> key "{username}/assets/app.css"
 */
export function mapPublicObjects(build: SiteBuild, base: string): PublicObject[] {
  const objects: PublicObject[] = []
  for (const page of build.pages) {
    const file: SiteFile = {
      path: page.path ? `${page.path}.html` : 'index.html',
      content: page.html,
      contentType: 'text/html; charset=utf-8',
      cacheControl: 'public, max-age=60, must-revalidate',
    }
    if (page.path === '') {
      objects.push({ key: base, path: file.path, file })
      objects.push({ key: `${base}/`, path: file.path, file })
    } else {
      objects.push({ key: `${base}/${page.path}`, path: file.path, file })
    }
  }
  for (const asset of build.assets) objects.push({ key: `${base}/${asset.path}`, path: asset.path, file: asset })
  for (const aux of build.aux) objects.push({ key: `${base}/${aux.path}`, path: aux.path, file: aux })
  for (const object of objects) assertSafeObjectKey(object.key)
  return objects
}

export function manifestFor(objects: PublicObject[]): ManifestEntry[] {
  return objects.map((object) => ({
    key: object.key,
    path: object.path,
    contentType: object.file.contentType,
    cacheControl: object.file.cacheControl,
    bytes: Buffer.byteLength(object.file.content, 'utf8'),
  }))
}

export function parseManifest(value: unknown): ManifestEntry[] {
  let raw = value
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return []
    }
  }
  if (!Array.isArray(raw)) return []
  return raw
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
    .map((entry) => ({
      key: typeof entry.key === 'string' ? entry.key : '',
      path: typeof entry.path === 'string' ? entry.path : '',
      contentType: typeof entry.contentType === 'string' ? entry.contentType : 'application/octet-stream',
      cacheControl: typeof entry.cacheControl === 'string' ? entry.cacheControl : 'public, max-age=60',
      bytes: Number(entry.bytes) || 0,
    }))
    .filter((entry) => entry.key && entry.path)
}

/** Reject a site that would leak application routes or broken links. */
export function validateSite(build: SiteBuild, namespace: string): void {
  if (!build.pages.length || build.pages[0].path !== '') {
    throw new HostingError('The site has no homepage.', 500, 'INVALID_SITE')
  }
  const known = new Set<string>([`/${namespace}`, `/${namespace}/`])
  for (const page of build.pages) {
    if (page.path) known.add(`/${namespace}/${page.path}`)
  }
  for (const file of [...build.assets, ...build.aux]) known.add(`/${namespace}/${file.path}`)

  for (const page of build.pages) {
    const html = page.html
    if (!html.startsWith('<!DOCTYPE html>')) throw new HostingError('A page is not valid HTML.', 500, 'INVALID_SITE')
    if (!html.includes('<title>')) throw new HostingError('A page has no title.', 500, 'INVALID_SITE')
    if (!html.includes('data-section=')) throw new HostingError('A page has no portfolio content.', 500, 'INVALID_SITE')
    if (/\/api\/|javascript:|localhost|\.pages\.dev/i.test(html)) {
      throw new HostingError('A page contains an unsupported reference.', 500, 'INVALID_SITE')
    }
    for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const href = match[1]
      if (href.startsWith('//')) continue
      if (!known.has(href)) {
        throw new HostingError(`A page links outside its portfolio: ${href}`, 500, 'INVALID_SITE')
      }
    }
  }
}

function purgeUrls(urls: string[]): Promise<void> {
  if (!config.cachePurgeConfigured) return Promise.resolve()
  const unique = [...new Set(urls)].filter(Boolean)
  const batches: string[][] = []
  for (let index = 0; index < unique.length; index += 30) batches.push(unique.slice(index, index + 30))
  return batches
    .reduce<Promise<void>>(
      (chain, batch) =>
        chain.then(async () => {
          try {
            const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${config.cache.zoneId}/purge_cache`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${config.cache.apiToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ files: batch }),
            })
            if (!response.ok) console.warn('[hosting] cache purge failed', response.status)
          } catch (err) {
            console.warn('[hosting] cache purge failed', err)
          }
        }),
      Promise.resolve(),
    )
}

function htmlUrls(manifest: ManifestEntry[]): string[] {
  return manifest
    .filter((entry) => entry.contentType.startsWith('text/html'))
    .map((entry) => `${config.portfolioBaseUrl}/${entry.key.replace(/\/$/, '')}`)
}

async function verifyDelivery(manifest: ManifestEntry[]): Promise<void> {
  if (!config.storage.publicBaseUrl) return
  for (const entry of manifest.filter((item) => item.contentType.startsWith('text/html')).slice(0, 5)) {
    const response = await fetch(`${config.storage.publicBaseUrl}/${entry.key.replace(/\/$/, '')}`, { method: 'HEAD' })
    if (!response.ok) throw new HostingError('Published files could not be verified.', 502, 'VERIFY_FAILED')
  }
}

export async function restoreVersion(params: {
  store: ObjectStore
  archivePrefix: string
  manifest: ManifestEntry[]
  publicBucket: string
  archiveBucket: string
}): Promise<void> {
  for (const entry of params.manifest) {
    await params.store.copy(params.archiveBucket, `${params.archivePrefix}${entry.path}`, params.publicBucket, entry.key, {
      contentType: entry.contentType,
      cacheControl: entry.cacheControl,
    })
  }
  for (const entry of params.manifest) {
    const meta = await params.store.head(params.publicBucket, entry.key)
    if (!meta) throw new HostingError('Restored files could not be verified.', 502, 'VERIFY_FAILED')
  }
}

async function restorePrevious(
  params: {
    store: ObjectStore
    publicBucket: string
    archiveBucket: string
    previous?: PreviousVersion | null
  },
  objects: PublicObject[],
): Promise<void> {
  if (params.previous) {
    await restoreVersion({
      store: params.store,
      archivePrefix: params.previous.archivePrefix,
      manifest: params.previous.manifest,
      publicBucket: params.publicBucket,
      archiveBucket: params.archiveBucket,
    })
    return
  }
  for (const object of objects) await params.store.delete(params.publicBucket, object.key)
}

/**
 * Upload the version to the private archive, verify it, copy it to the public
 * keys, verify the public objects, then refresh the HTML cache. If anything
 * fails, the previous working version is put back.
 */
export async function executePublish(params: {
  store: ObjectStore
  publicBucket: string
  archiveBucket: string
  base: string
  build: SiteBuild
  archivePrefix: string
  previous?: PreviousVersion | null
  verifyDelivery?: boolean
}): Promise<{ manifest: ManifestEntry[]; bytes: number }> {
  const objects = mapPublicObjects(params.build, params.base)
  const manifest = manifestFor(objects)
  const archiveFiles = new Map<string, SiteFile>()
  for (const object of objects) archiveFiles.set(object.path, object.file)

  try {
    for (const [path, file] of archiveFiles) {
      await params.store.put(params.archiveBucket, `${params.archivePrefix}${path}`, file.content, {
        contentType: file.contentType,
        cacheControl: file.cacheControl,
      })
    }
    for (const path of archiveFiles.keys()) {
      const meta = await params.store.head(params.archiveBucket, `${params.archivePrefix}${path}`)
      if (!meta) throw new HostingError('The uploaded version could not be verified.', 502, 'VERIFY_FAILED')
    }
    for (const object of objects) {
      await params.store.copy(params.archiveBucket, `${params.archivePrefix}${object.path}`, params.publicBucket, object.key, {
        contentType: object.file.contentType,
        cacheControl: object.file.cacheControl,
      })
    }
    for (const object of objects) {
      const meta = await params.store.head(params.publicBucket, object.key)
      const expected = Buffer.byteLength(object.file.content, 'utf8')
      if (!meta || meta.contentLength !== expected) {
        throw new HostingError('The published files could not be verified.', 502, 'VERIFY_FAILED')
      }
    }
    if (params.verifyDelivery) await verifyDelivery(manifest)
    await purgeUrls(htmlUrls(manifest))
    return { manifest, bytes: manifest.reduce((total, entry) => total + entry.bytes, 0) }
  } catch (err) {
    await restorePrevious(params, objects).catch((restoreError) => {
      console.error('[hosting] restoring the previous version failed', restoreError)
    })
    throw err
  }
}

async function loadActiveVersion(portfolio: PortfolioRow): Promise<PreviousVersion | null> {
  const result = await pool.query<DeploymentRow>(
    `SELECT * FROM deployments
     WHERE portfolio_id = $1 AND status = 'success' AND object_prefix IS NOT NULL
     ORDER BY (id = $2::uuid) DESC, created_at DESC LIMIT 1`,
    [portfolio.id, portfolio.active_deployment_id ?? null],
  )
  const row = result.rows[0]
  if (!row?.object_prefix) return null
  const manifest = parseManifest(row.manifest)
  if (!manifest.length) return null
  return { deploymentId: row.id, archivePrefix: row.object_prefix, manifest }
}

async function recordDeployment(params: {
  id: string
  portfolio: PortfolioRow
  user: UserRow
  kind: 'publish' | 'rollback'
  namespace: Namespace
  archivePrefix: string
  manifest: ManifestEntry[]
  bytes: number
  fileCount: number
  previousDeploymentId: string | null
}): Promise<void> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(
      `INSERT INTO deployments
         (id, portfolio_id, user_id, provider, project_name, version_id, object_prefix, url, status,
          file_count, bytes, manifest, previous_deployment_id, kind, activated_at)
       VALUES ($1,$2,$3,'r2',$4,$1,$5,$6,'success',$7,$8,$9,$10,$11,now())`,
      [
        params.id,
        params.portfolio.id,
        params.user.id,
        params.namespace.base,
        params.archivePrefix,
        params.namespace.publicUrl,
        params.fileCount,
        params.bytes,
        JSON.stringify(params.manifest),
        params.previousDeploymentId,
        params.kind,
      ],
    )
    await client.query(
      `UPDATE portfolios SET active_deployment_id = $1, published_url = $2, published_at = now(), updated_at = now()
       WHERE id = $3 AND user_id = $4`,
      [params.id, params.namespace.publicUrl, params.portfolio.id, params.user.id],
    )
    await client.query(
      `INSERT INTO portfolio_usage (portfolio_id, user_id, file_count, bytes, updated_at)
       VALUES ($1,$2,$3,$4,now())
       ON CONFLICT (portfolio_id) DO UPDATE SET file_count = EXCLUDED.file_count, bytes = EXCLUDED.bytes, updated_at = now()`,
      [params.portfolio.id, params.user.id, params.fileCount, params.bytes],
    )
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function publishPortfolio(params: {
  portfolio: PortfolioRow
  user: UserRow
  branding: boolean
  entitlements: Entitlements
  store?: ObjectStore
}): Promise<PublishResult> {
  if (!config.storageConfigured) {
    throw new HostingError('Publishing is temporarily unavailable. Please try again later.', 503, 'HOSTING_UNAVAILABLE')
  }
  const store = params.store ?? getObjectStore()
  const namespace = resolveNamespace(params.user, params.portfolio)
  const build = renderSite(normalizeDocument(params.portfolio.document), {
    publicBaseUrl: config.portfolioBaseUrl,
    namespace: namespace.base,
    branding: params.branding,
  })
  validateSite(build, namespace.base)
  if (build.bytes > params.entitlements.maxSiteBytes || build.fileCount > params.entitlements.maxSiteFiles) {
    throw new HostingError('This portfolio is larger than your plan allows.', 402, 'PLAN_LIMIT')
  }

  const deploymentId = crypto.randomUUID()
  const archivePrefix = `portfolios/${params.user.id}/${params.portfolio.id}/versions/${deploymentId}/`
  const previous = await loadActiveVersion(params.portfolio)
  const result = await executePublish({
    store,
    publicBucket: publicBucket(),
    archiveBucket: archiveBucket(),
    base: namespace.base,
    build,
    archivePrefix,
    previous,
    verifyDelivery: Boolean(config.storage.publicBaseUrl),
  })

  try {
    await recordDeployment({
      id: deploymentId,
      portfolio: params.portfolio,
      user: params.user,
      kind: 'publish',
      namespace,
      archivePrefix,
      manifest: result.manifest,
      bytes: result.bytes,
      fileCount: build.fileCount,
      previousDeploymentId: previous?.deploymentId ?? null,
    })
  } catch (err) {
    await restorePrevious({ store, publicBucket: publicBucket(), archiveBucket: archiveBucket(), previous }, mapPublicObjects(build, namespace.base)).catch(
      (restoreError) => console.error('[hosting] restoring after a failed publish record failed', restoreError),
    )
    throw err
  }

  return {
    deploymentId,
    url: namespace.publicUrl,
    fileCount: build.fileCount,
    bytes: result.bytes,
    status: 'success',
  }
}

export async function rollbackPortfolio(params: {
  portfolio: PortfolioRow
  user: UserRow
  deploymentId: string
  entitlements: Entitlements
}): Promise<{ deploymentId: string; url: string }> {
  if (!config.storageConfigured) {
    throw new HostingError('Publishing is temporarily unavailable. Please try again later.', 503, 'HOSTING_UNAVAILABLE')
  }
  const store = getObjectStore()
  const target = await pool.query<DeploymentRow>(
    `SELECT * FROM deployments
     WHERE id = $1 AND portfolio_id = $2 AND user_id = $3 AND status = 'success' AND object_prefix IS NOT NULL`,
    [params.deploymentId, params.portfolio.id, params.user.id],
  )
  const row = target.rows[0]
  const manifest = row ? parseManifest(row.manifest) : []
  if (!row || !row.object_prefix || !manifest.length) {
    throw new HostingError('That version is no longer available.', 404, 'VERSION_NOT_FOUND')
  }

  const namespace = resolveNamespace(params.user, params.portfolio)
  const previous = await loadActiveVersion(params.portfolio)
  try {
    await restoreVersion({
      store,
      archivePrefix: row.object_prefix,
      manifest,
      publicBucket: publicBucket(),
      archiveBucket: archiveBucket(),
    })
    if (manifest.reduce((total, entry) => total + entry.bytes, 0) > params.entitlements.maxSiteBytes) {
      throw new HostingError('This portfolio is larger than your plan allows.', 402, 'PLAN_LIMIT')
    }
    await purgeUrls(htmlUrls(manifest))
  } catch (err) {
    if (previous) {
      await restoreVersion({
        store,
        archivePrefix: previous.archivePrefix,
        manifest: previous.manifest,
        publicBucket: publicBucket(),
        archiveBucket: archiveBucket(),
      }).catch((restoreError) => console.error('[hosting] restoring after a failed rollback failed', restoreError))
    }
    throw err
  }

  const deploymentId = crypto.randomUUID()
  await recordDeployment({
    id: deploymentId,
    portfolio: params.portfolio,
    user: params.user,
    kind: 'rollback',
    namespace,
    archivePrefix: row.object_prefix,
    manifest,
    bytes: Number(row.bytes) || manifest.reduce((total, entry) => total + entry.bytes, 0),
    fileCount: Number(row.file_count) || manifest.length,
    previousDeploymentId: previous?.deploymentId ?? null,
  })
  return { deploymentId, url: namespace.publicUrl }
}

/** Remove every published object and archived version for one portfolio. */
export async function deletePublishedPortfolio(portfolio: PortfolioRow, user: UserRow): Promise<void> {
  if (!config.storageConfigured) {
    if (portfolio.published_url) {
      throw new HostingError('We could not remove the published site right now. Please try again.', 503, 'HOSTING_UNAVAILABLE')
    }
    return
  }
  const store = getObjectStore()
  const rows = await pool.query<DeploymentRow>('SELECT id, object_prefix, manifest FROM deployments WHERE portfolio_id = $1', [
    portfolio.id,
  ])
  for (const row of rows.rows) {
    for (const entry of parseManifest(row.manifest)) {
      await store.delete(publicBucket(), entry.key).catch(() => undefined)
    }
    if (row.object_prefix) {
      const keys = await store.list(archiveBucket(), row.object_prefix)
      for (const key of keys) await store.delete(archiveBucket(), key)
    }
  }
  try {
    const namespace = resolveNamespace(user, portfolio)
    const keys = await store.list(publicBucket(), `${namespace.base}/`)
    for (const key of keys) await store.delete(publicBucket(), key)
    await store.delete(publicBucket(), namespace.base)
  } catch {
    // The namespace may never have been published.
  }
}

/** Remove a whole namespace, used when a username changes. */
export async function deleteNamespace(base: string): Promise<void> {
  if (!config.storageConfigured) return
  const store = getObjectStore()
  const keys = await store.list(publicBucket(), `${base}/`)
  for (const key of keys) await store.delete(publicBucket(), key)
  await store.delete(publicBucket(), base)
}
