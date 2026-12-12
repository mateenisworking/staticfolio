import { Router, type Response } from 'express'
import crypto from 'node:crypto'
import { pool, type PortfolioRow } from '../db'
import { requireUser } from '../auth'
import { countPortfolios, entitlementsForUser, isPro, getSubscription } from '../entitlements'
import { createDocument, normalizeDocument, applyTemplate, isSampleContent, type PortfolioDocument } from '../../shared/portfolio'
import { renderPortfolio } from '../../shared/portfolio/render'
import { getTemplate, isTemplateId, templates, templatesForProfession } from '../../shared/portfolio/templates'
import { getProfession, isProfessionId } from '../../shared/portfolio/professions'
import type { ProfessionId } from '../../shared/portfolio/types'
import { deployPortfolio, addCustomDomain, getCustomDomain, deleteCustomDomain, CloudflareError } from '../cloudflare'
import { rateLimit } from '../rate-limit'
import { createZip } from '../zip'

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
  domain?: string | null
  domain_status?: string | null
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
    lastDeploymentStatus: row.last_deployment_status ?? null,
    customDomain: row.domain ?? null,
    customDomainStatus: row.domain_status ?? null,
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
      `SELECT p.*, d.status AS last_deployment_status, cd.domain, cd.status AS domain_status
       FROM portfolios p
       LEFT JOIN LATERAL (SELECT status FROM deployments WHERE portfolio_id = p.id ORDER BY created_at DESC LIMIT 1) d ON true
       LEFT JOIN LATERAL (SELECT domain, status FROM custom_domains WHERE portfolio_id = p.id ORDER BY created_at ASC LIMIT 1) cd ON true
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
    await pool.query('DELETE FROM portfolios WHERE id = $1 AND user_id = $2', [row.id, req.user!.id])
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.get('/api/portfolios/:id/preview', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const entitlements = await entitlementsForUser(req.user!.id)
    const rendered = renderPortfolio(normalizeDocument(row.document), {
      siteUrl: row.published_url || undefined,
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
      siteUrl: row.published_url || undefined,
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
  async (req, res, next) => {
    const row = await loadPortfolio(req.user!.id, req.params.id).catch((err) => next(err))
    if (!row) {
      if (!res.headersSent) fail(res, 404, 'Portfolio not found')
      return
    }
    try {
      const entitlements = await entitlementsForUser(req.user!.id)
      const result = await deployPortfolio({ portfolio: row, branding: entitlements.branding })
      const deploymentId = crypto.randomUUID()
      await pool.query(
        `INSERT INTO deployments (id, portfolio_id, user_id, project_name, cf_deployment_id, url, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [deploymentId, row.id, req.user!.id, result.projectName, result.deploymentId, result.liveUrl, 'success'],
      )
      const updated = await pool.query<PortfolioRow>(
        `UPDATE portfolios SET cf_project_name = $1, published_url = $2, published_at = now(), updated_at = updated_at
         WHERE id = $3 AND user_id = $4 RETURNING *`,
        [result.projectName, result.liveUrl, row.id, req.user!.id],
      )
      res.json({
        deployment: {
          id: deploymentId,
          status: 'success',
          url: result.liveUrl,
          deploymentUrl: result.deploymentUrl,
          cfDeploymentId: result.deploymentId,
          projectName: result.projectName,
          fileCount: result.fileCount,
          createdAt: new Date().toISOString(),
        },
        portfolio: serialize(updated.rows[0]),
      })
    } catch (err) {
      const message = err instanceof CloudflareError ? err.message : err instanceof Error ? err.message : 'Deployment failed'
      await pool
        .query(
          `INSERT INTO deployments (id, portfolio_id, user_id, project_name, url, status, error)
           VALUES ($1,$2,$3,$4,$5,'failed',$6)`,
          [crypto.randomUUID(), row.id, req.user!.id, row.cf_project_name || row.name, null, message.slice(0, 500)],
        )
        .catch(() => undefined)
      if (err instanceof CloudflareError) {
        fail(res, err.status, err.message)
        return
      }
      next(err)
    }
  },
)

portfolioRouter.get('/api/portfolios/:id/deployments', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const result = await pool.query(
      `SELECT id, url, status, error, cf_deployment_id, created_at FROM deployments
       WHERE portfolio_id = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 20`,
      [row.id, req.user!.id],
    )
    res.json({
      deployments: result.rows.map((d) => ({
        id: d.id,
        url: d.url,
        status: d.status,
        error: d.error,
        cfDeploymentId: d.cf_deployment_id,
        createdAt: d.created_at,
      })),
    })
  } catch (err) {
    next(err)
  }
})

const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/

portfolioRouter.get('/api/portfolios/:id/domains', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const result = await pool.query(
      'SELECT domain, status, created_at FROM custom_domains WHERE portfolio_id = $1 AND user_id = $2 ORDER BY created_at ASC',
      [row.id, req.user!.id],
    )
    if (req.query.refresh === '1' && row.cf_project_name && row.published_url) {
      for (const domain of result.rows) {
        if (domain.status === 'active') continue
        try {
          const state = await getCustomDomain(row, domain.domain)
          await pool.query('UPDATE custom_domains SET status = $1, updated_at = now() WHERE portfolio_id = $2 AND domain = $3', [
            state.status,
            row.id,
            domain.domain,
          ])
          domain.status = state.status
        } catch {
          // leave the stored status when Cloudflare cannot be reached
        }
      }
    }
    res.json({
      domains: result.rows.map((d) => ({ domain: d.domain, status: d.status, createdAt: d.created_at })),
      requiredRecords: row.published_url
        ? [{ type: 'CNAME', name: '@', value: row.published_url.replace('https://', '') }]
        : [],
    })
  } catch (err) {
    next(err)
  }
})

portfolioRouter.post('/api/portfolios/:id/domains', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const sub = await getSubscription(req.user!.id)
    if (!isPro(sub)) {
      fail(res, 402, 'Custom domains are part of Staticfolio Pro.')
      return
    }
    if (!row.published_url) {
      fail(res, 409, 'Publish your portfolio before connecting a custom domain.')
      return
    }
    const domain = typeof req.body?.domain === 'string' ? req.body.domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '') : ''
    if (!DOMAIN_RE.test(domain)) {
      fail(res, 400, 'Enter a valid domain, for example www.yourname.com')
      return
    }
    const taken = await pool.query('SELECT 1 FROM custom_domains WHERE domain = $1 AND user_id <> $2', [domain, req.user!.id])
    if (taken.rowCount) {
      fail(res, 409, 'That domain is already connected to another portfolio.')
      return
    }
    const state = await addCustomDomain(row, domain)
    await pool.query(
      `INSERT INTO custom_domains (id, portfolio_id, user_id, domain, status) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (portfolio_id, domain) DO UPDATE SET status = EXCLUDED.status, updated_at = now()`,
      [crypto.randomUUID(), row.id, req.user!.id, domain, state.status],
    )
    res.status(201).json({ domain: { domain, status: state.status } })
  } catch (err) {
    if (err instanceof CloudflareError) {
      fail(res, err.status, err.message)
      return
    }
    next(err)
  }
})

portfolioRouter.delete('/api/portfolios/:id/domains/:domain', async (req, res, next) => {
  try {
    const row = await loadPortfolio(req.user!.id, req.params.id)
    if (!row) {
      fail(res, 404, 'Portfolio not found')
      return
    }
    const domain = String(req.params.domain).toLowerCase()
    if (!DOMAIN_RE.test(domain)) {
      fail(res, 400, 'Invalid domain')
      return
    }
    try {
      await deleteCustomDomain(row, domain)
    } catch (err) {
      if (!(err instanceof CloudflareError)) throw err
    }
    await pool.query('DELETE FROM custom_domains WHERE portfolio_id = $1 AND user_id = $2 AND domain = $3', [
      row.id,
      req.user!.id,
      domain,
    ])
    res.json({ ok: true })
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
