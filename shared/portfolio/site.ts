import type { PortfolioDocument, SectionId } from './types'
import { SECTION_LABELS } from './types'
import { getTemplate } from './templates'
import { renderPage } from './render'
import { esc } from './sections'

/**
 * The published site is a set of exact object keys under one portfolio
 * namespace. Every page is a real static HTML document, so a visitor never
 * needs a server, a database query or a Worker to see it.
 */

export interface SitePage {
  /** Path relative to the portfolio namespace. Empty string is the homepage. */
  path: string
  html: string
}

export interface SiteFile {
  /** Path relative to the portfolio namespace. */
  path: string
  content: string
  contentType: string
  cacheControl: string
}

export interface SiteBuild {
  pages: SitePage[]
  assets: SiteFile[]
  aux: SiteFile[]
  title: string
  bytes: number
  fileCount: number
}

export interface SiteRenderOptions {
  /** Customer-facing origin, e.g. https://portfolio.example.com (no trailing slash). */
  publicBaseUrl: string
  /** Object-key namespace, e.g. "johndoe". */
  namespace: string
  branding: boolean
}

export const HTML_CACHE_CONTROL = 'public, max-age=60, must-revalidate'
export const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable'
export const AUX_CACHE_CONTROL = 'public, max-age=3600'

/**
 * Content hash for versioned asset paths. It only has to change when the
 * content changes, so a fast, dependency-free hash is enough.
 */
function hash(content: string): string {
  let a = 0x811c9dc5
  let b = 0x01000193
  for (let index = 0; index < content.length; index += 1) {
    const code = content.charCodeAt(index)
    a = Math.imul(a ^ code, 0x01000193)
    b = Math.imul(b ^ (code + index), 0x811c9dc5)
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0').slice(0, 4)
}

const encoder = new TextEncoder()

function byteLength(content: string): number {
  return encoder.encode(content).length
}

function enabledSections(doc: PortfolioDocument): SectionId[] {
  const template = getTemplate(doc.presentation.templateId)
  return doc.presentation.sections
    .filter((section) => section.enabled && template.supportedSections.includes(section.id))
    .map((section) => section.id)
}

export function renderSite(doc: PortfolioDocument, opts: SiteRenderOptions): SiteBuild {
  const publicBaseUrl = opts.publicBaseUrl.replace(/\/$/, '')
  const namespace = opts.namespace.replace(/^\/+|\/+$/g, '')
  const assetBase = `/${namespace}`
  const homeUrl = `${publicBaseUrl}/${namespace}`

  // Render the homepage first: its stylesheet, script and favicon are shared
  // by every page in the site.
  const home = renderPage(doc, {
    siteUrl: homeUrl,
    branding: opts.branding,
    hrefBase: assetBase,
  })

  const cssPath = `assets/site-${hash(home.css)}.css`
  const jsPath = `assets/site-${hash(home.js)}.js`
  const faviconPath = `assets/favicon-${hash(home.favicon)}.svg`
  const assets = {
    css: `${assetBase}/${cssPath}`,
    js: `${assetBase}/${jsPath}`,
    favicon: `${assetBase}/${faviconPath}`,
  }

  const pages: SitePage[] = []
  pages.push({
    path: '',
    html: renderPage(doc, { siteUrl: homeUrl, branding: opts.branding, hrefBase: assetBase, assets }).html,
  })

  for (const section of enabledSections(doc)) {
    if (section === 'hero') continue
    const url = `${homeUrl}/${section}`
    const rendered = renderPage(doc, {
      page: section,
      siteUrl: url,
      branding: opts.branding,
      hrefBase: assetBase,
      pageLinks: true,
      assets,
    })
    if (rendered.empty) continue
    pages.push({ path: section, html: rendered.html })
  }

  const siteFiles: SiteFile[] = [
    {
      path: cssPath,
      content: home.css,
      contentType: 'text/css; charset=utf-8',
      cacheControl: IMMUTABLE_CACHE_CONTROL,
    },
    {
      path: jsPath,
      content: home.js,
      contentType: 'text/javascript; charset=utf-8',
      cacheControl: IMMUTABLE_CACHE_CONTROL,
    },
    {
      path: faviconPath,
      content: home.favicon,
      contentType: 'image/svg+xml',
      cacheControl: IMMUTABLE_CACHE_CONTROL,
    },
  ]

  const urls = [homeUrl, ...pages.filter((page) => page.path).map((page) => `${homeUrl}/${page.path}`)]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
    .map((url) => `<url><loc>${esc(url)}</loc></url>`)
    .join('')}</urlset>\n`

  const aux: SiteFile[] = [
    {
      path: 'sitemap.xml',
      content: sitemap,
      contentType: 'application/xml; charset=utf-8',
      cacheControl: AUX_CACHE_CONTROL,
    },
  ]

  const bytes = [...pages.map((page) => page.html), ...siteFiles.map((file) => file.content), ...aux.map((file) => file.content)]
    .reduce((total, content) => total + byteLength(content), 0)

  return {
    pages,
    assets: siteFiles,
    aux,
    title: home.title,
    bytes,
    // The homepage is stored twice (with and without a trailing slash).
    fileCount: pages.length + 1 + siteFiles.length + aux.length,
  }
}

/** Human label for a published subpage, used in reports and tests. */
export function pageLabel(path: string): string {
  if (!path) return 'Homepage'
  return SECTION_LABELS[path as SectionId] || path
}
