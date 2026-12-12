import { Router, type Response } from 'express'
import crypto from 'node:crypto'
import { pool, type PortfolioRow } from '../db'
import { requireUser } from '../auth'
import { countPortfolios, entitlementsForUser } from '../entitlements'
import { createDocument, normalizeDocument, applyTemplate, isSampleContent, type PortfolioDocument } from '../../shared/portfolio'
import { renderPortfolio } from '../../shared/portfolio/render'
import { getTemplate, isTemplateId, templates, templatesForProfession } from '../../shared/portfolio/templates'
import { getProfession, isProfessionId } from '../../shared/portfolio/professions'
import type { ProfessionId } from '../../shared/portfolio/types'
import { publishPortfolio, rollbackPortfolio, ensurePublicSlug, deletePublishedPortfolio, HostingError } from '../hosting'
import { rateLimit } from '../rate-limit'
import { createZip } from '../zip'
import { config } from '../env'

export const portfolioRouter = Router()

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function fail(res: Response, status: number, message: string): void {
  res.status(status).json({ error: message })
}

async function loadPortfolio(userId: string, id: string): Promise<PortfolioRow | null> {
  if (!UUID_RE.test(id)) return null
  const result = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE id = $1 AND user_id = $2', [id, userId])
  return result.rows[0] ?? null
}

interface PortfolioExtras {
  last_deployment_status?: string | null
}

export function serializePortfolio(row: PortfolioRow & PortfolioExtras, includeDocument = false) {
  const template = getTemplate(row.template_id)
  const professionId = (row.profession_id && isProfessionId(row.profession_id) ? row.profession_id : template.professionId) as ProfessionId
  return {
    id: row.id,
    name: row.name,
    templateId: row.template_id,
    professionId,
    isPrimary: Boolean(row.is_primary),
    revision: row.revision,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedUrl: row.published_url,
    publishedAt: row.published_at,
    activeDeploymentId: row.active_deployment_id ?? null,
    publicSlug: row.public_slug ?? null,
    lastDeploymentStatus: row.last_deployment_status ?? null,
    ...(includeDocument ? { document: normalizeDocument(row.document) } : {}),
  }
}

const serialize = serializePortfolio

portfolioRouter.use('/api/portfolios', requireUser)

portfolioRouter.get('/api/templates', (_req, res) => {
  res.json({
    templates: templates.map((t) => ({
      id: t.id,
      name: t.name,
      professionId: t.professionId,
      professionLabel: getProfession(t.professionId).label,
      description: t.description,
      tagline: t.tagline,
      tags: t.tags,
      preview: t.preview,
      defaultPalette: t.defaultPalette,
      defaultFont: t.defaultFont,
      supportedSections: t.supportedSections,
    })),
  })
})

portfolioRouter.get('/api/templates/:id/preview', (req, res) => {
  if (!isTemplateId(req.params.id)) {
    fail(res, 404, 'Template not found')
    return
  }
  const doc = createDocument(req.params.id)
  const rendered = renderPortfolio(doc, { branding: true })
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=300')
  res.send(rendered.html)
})

portfolioRouter.get('/api/portfolios', async (req, res, next) => {
  try {
    const result = await pool.query<PortfolioRow & PortfolioExtras>(
      `SELECT p.*, d.status AS last_deployment_status
       FROM portfolios p
       LEFT JOIN LATERAL (SELECT status FROM deployments WHERE portfolio_id = p.id ORDER BY created_at DESC LIMIT 1) d ON true
       WHERE p.user_id = $1 ORDER BY p.is_primary DESC, p.updated_at DESC`,
      [req.user!.id],
    )
    res.json({ portfolios: result.rows.map((row) => serialize(row)) })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.post(
  '/api/portfolios',
  rateLimit({ name: 'portfolio-create', windowMs: 60 * 60 * 1000, max: 60 }),
  async (req, res, next) => {
    try {
      const profession = getProfession(
        isProfessionId(req.body?.professionId) ? req.body.professionId : req.user!.profession_id ?? undefined,
      )
      const suggested = templatesForProfession(profession.id)[0] ?? getTemplate('atelier')
      const templateId =
        typeof req.body?.templateId === 'string' && isTemplateId(req.body.templateId) ? req.body.templateId : suggested.id
      const entitlements = await entitlementsForUser(req.user!.id)
      const existing = await countPortfolios(req.user!.id)
      if (existing >= entitlements.maxPortfolios) {
        fail(res, 402, 'Your free plan includes one portfolio. Upgrade to Pro to create more.')
        return
      }
      const doc = createDocument(templateId, { professionId: profession.id })
      const template = getTemplate(templateId)
      const name =
        (typeof req.body?.name === 'string' && req.body.name.trim().slice(0, 80)) ||
        (doc.content.profile.name ? `${doc.content.profile.name} — Portfolio` : `${template.name} Portfolio`)
      const id = crypto.randomUUID()
      const inserted = await pool.query<PortfolioRow>(
        `INSERT INTO portfolios (id, user_id, name, document, template_id, profession_id, is_primary)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [id, req.user!.id, name, JSON.stringify(doc), templateId, profession.id, existing === 0],
      )
      res.status(201).json({ portfolio: serialize(inserted.rows[0], true) })
    } catch (err) {
      next(err)
    }
  },
)

portfolioRouter.get('/api/portfolios/:id', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    res.json({ portfolio: serialize(row, true) })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.put(
  '/api/portfolios/:id',
  rateLimit({ name: 'portfolio-save', windowMs: 60_000, max: 600 }),
  async (req, res, next) => {
    try {
      const row = await loadPortfolio(req.user!.id, req.params.id)
      if (!row) {
        fail(res, 404, 'Portfolio not found')
        return
      }
      const revision = Number(req.body?.revision)
      if (!Number.isInteger(revision)) {
        fail(res, 400, 'A revision number is required')
        return
      }
      const document = normalizeDocument(req.body?.document)
      const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : row.name
      const updated = await pool.query<PortfolioRow>(
        `UPDATE portfolios SET document = $1, name = $2, template_id = $3, profession_id = $4, revision = revision + 1, updated_at = now()
         WHERE id = $5 AND user_id = $6 AND revision = $7 RETURNING *`,
        [
          JSON.stringify(document),
          name || row.name,
          document.presentation.templateId,
          document.professionId,
          row.id,
          req.user!.id,
          revision,
        ],
      )
      if (!updated.rows[0]) {
        const current = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE id = $1 AND user_id = $2', [row.id, req.user!.id])
        res.status(409).json({
          error: 'This portfolio was changed somewhere else. Reload to get the latest version.',
          current: current.rows[0] ? serialize(current.rows[0], true) : null,
        })
        return
      }
      const saved = updated.rows[0]
      await pool.query('INSERT INTO portfolio_versions (id, portfolio_id, revision, document) VALUES ($1,$2,$3,$4)', [
        crypto.randomUUID(),
        saved.id,
        saved.revision,
        JSON.stringify(document),
      ])
      await pool.query(
        `DELETE FROM portfolio_versions WHERE portfolio_id = $1 AND id NOT IN
         (SELECT id FROM portfolio_versions WHERE portfolio_id = $1 ORDER BY created_at DESC LIMIT 20)`,
        [saved.id],
      )
      res.json({ portfolio: serialize(saved, true) })
    } catch (err) {
      next(err)
    }
  },
)

portfolioRouter.patch('/api/portfolios/:id', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : ''
    if (!name) {
      fail(res, 400, 'A name is required')
      return
    }
    const updated = await pool.query<PortfolioRow>(
      'UPDATE portfolios SET name = $1, updated_at = now() WHERE id = $2 AND user_id = $3 RETURNING *',
      [name, row.id, req.user!.id],
    )
    res.json({ portfolio: serialize(updated.rows[0]) })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.post('/api/portfolios/:id/duplicate', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const entitlements = await entitlementsForUser(req.user!.id)
    const existing = await countPortfolios(req.user!.id)
    if (existing >= entitlements.maxPortfolios) {
      fail(res, 402, 'Your free plan includes one portfolio. Upgrade to Pro to duplicate portfolios.')
      return
    }
    const inserted = await pool.query<PortfolioRow>(
      `INSERT INTO portfolios (id, user_id, name, document, template_id, profession_id, is_primary)
       VALUES ($1,$2,$3,$4,$5,$6,false) RETURNING *`,
      [
        crypto.randomUUID(),
        req.user!.id,
        `${row.name} (copy)`.slice(0, 80),
        JSON.stringify(row.document),
        row.template_id,
        row.profession_id,
      ],
    )
    res.status(201).json({ portfolio: serialize(inserted.rows[0], true) })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.delete('/api/portfolios/:id', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    try {
      await deletePublishedPortfolio(row, req.user!)
    } catch (err) {
      if (err instanceof HostingError) {
        fail(res, err.status, err.message)
        return
      }
      throw err
    }
    await pool.query('DELETE FROM portfolios WHERE id = $1 AND user_id = $2', [row.id, req.user!.id])
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

function siteUrlFor(row: PortfolioRow, username: string | null): string | undefined {
  if (row.published_url) return row.published_url
  if (!username) return undefined
  return row.public_slug
    ? `${config.portfolioBaseUrl}/${username}/${row.public_slug}`
    : `${config.portfolioBaseUrl}/${username}`
}

portfolioRouter.get('/api/portfolios/:id/preview', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const entitlements = await entitlementsForUser(req.user!.id)
    const rendered = renderPortfolio(normalizeDocument(row.document), {
      siteUrl: siteUrlFor(row, req.user!.username),
      branding: entitlements.branding,
    })
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.send(rendered.html)
  } catch (err) {
    next(err)
  }
})

portfolioRouter.get('/api/portfolios/:id/export', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const entitlements = await entitlementsForUser(req.user!.id)
    const rendered = renderPortfolio(normalizeDocument(row.document), {
      siteUrl: siteUrlFor(row, req.user!.username),
      branding: entitlements.branding,
    })
    const slug = row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio'
    if (req.query.format === 'html') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Content-Disposition', `attachment; filename="${slug}.html"`)
      res.send(rendered.html)
      return
    }
    const zip = createZip(rendered.files.map((f) => ({ path: f.path, content: f.content })))
    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="${slug}-site.zip"`)
    res.send(zip)
  } catch (err) {
    next(err)
  }
})

portfolioRouter.post(
  '/api/portfolios/:id/deploy',
  rateLimit({ name: 'deploy', windowMs: 5 * 60 * 1000, max: 12 }),
  async (req, res) => {
    const row = await loadPortfolio(req.user!.id, req.params.id).catch(() => null)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    let portfolio = row
    try {
      if (!row.is_primary && !row.public_slug) {
        await ensurePublicSlug(row)
        const refreshed = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE id = $1', [row.id])
        portfolio = refreshed.rows[0] ?? row
      }
      const entitlements = await entitlementsForUser(req.user!.id)
      const result = await publishPortfolio({
        portfolio,
        user: req.user!,
        branding: entitlements.branding,
        entitlements,
      })
      const updated = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE id = $1 AND user_id = $2', [
        row.id,
        req.user!.id,
      ])
      res.json({
        deployment: {
          id: result.deploymentId,
          status: 'success',
          url: result.url,
          fileCount: result.fileCount,
          bytes: result.bytes,
          active: true,
          createdAt: new Date().toISOString(),
        },
        portfolio: serialize(updated.rows[0]),
      })
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err)
      await pool
        .query(
          `INSERT INTO deployments (id, portfolio_id, user_id, provider, project_name, url, status, error, kind)
           VALUES ($1,$2,$3,'r2',$4,$5,'failed',$6,'publish')`,
          [crypto.randomUUID(), row.id, req.user!.id, portfolio.public_slug || row.name, null, detail.slice(0, 500)],
        )
        .catch(() => undefined)
      if (err instanceof HostingError) {
        res.status(err.status).json({ error: err.message, code: err.code })
        return
      }
      console.error('[publish] failed', err)
      res.status(500).json({ error: 'Something went wrong while publishing. Please try again.' })
    }
  },
)

portfolioRouter.post('/api/portfolios/:id/rollback', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const deploymentId = typeof req.body?.deploymentId === 'string' ? req.body.deploymentId : ''
    if (!UUID_RE.test(deploymentId)) {
      fail(res, 400, 'Choose a version to restore.')
      return
    }
    const entitlements = await entitlementsForUser(req.user!.id)
    const result = await rollbackPortfolio({ portfolio: row, user: req.user!, deploymentId, entitlements })
    const updated = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE id = $1', [row.id])
    res.json({
      deployment: {
        id: result.deploymentId,
        status: 'success',
        url: result.url,
        active: true,
        createdAt: new Date().toISOString(),
      },
      portfolio: serialize(updated.rows[0]),
    })
  } catch (err) {
    if (err instanceof HostingError) {
      fail(res, err.status, err.message)
      return
    }
    next(err)
  }
})

portfolioRouter.get('/api/portfolios/:id/deployments', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const result = await pool.query(
      `SELECT d.id, d.url, d.status, d.error, d.file_count, d.bytes, d.created_at, d.kind, d.activated_at,
              (d.id = p.active_deployment_id) AS active
       FROM deployments d
       JOIN portfolios p ON p.id = d.portfolio_id
       WHERE d.portfolio_id = $1 AND d.user_id = $2
       ORDER BY d.created_at DESC LIMIT 20`,
      [row.id, req.user!.id],
    )
    res.json({
      deployments: result.rows.map((d) => ({
        id: d.id,
        url: d.url,
        status: d.status,
        error: d.error,
        fileCount: Number(d.file_count) || 0,
        bytes: Number(d.bytes) || 0,
        kind: d.kind,
        active: Boolean(d.active),
        createdAt: d.created_at,
      })),
    })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.get('/api/portfolios/:id/sample-status', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const doc = normalizeDocument(row.document) as PortfolioDocument
    res.json({ sample: isSampleContent(doc) })
  } catch (err) {
    next(err)
  }
})

export { applyTemplate }
