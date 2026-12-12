import { Router, type Response } from 'express'
import crypto from 'node:crypto'
import { pool, type PortfolioRow } from '../db'
import { requireUser } from '../auth'
import { countPortfolios, entitlementsForUser } from '../entitlements'
import { applyTemplate, createDocument, isSampleContent, normalizeDocument } from '../../shared/portfolio/document'
import { getProfession, isProfessionId } from '../../shared/portfolio/professions'
import { isTemplateId, templatesForProfession } from '../../shared/portfolio/templates'
import { serializePortfolio } from './portfolios'
import { assignSuggestedUsername } from '../username'
import { rateLimit } from '../rate-limit'
import type { PortfolioDocument, SectionId } from '../../shared/portfolio/types'

export const onboardingRouter = Router()

/** Showcase answers that should switch on a specific section. */
const SHOWCASE_SECTIONS: Record<string, SectionId> = {
  showreel: 'showreel',
  youtube: 'videos',
  shortform: 'videos',
  '3d': 'videos',
  motiongraphics: 'videos',
  animation: 'videos',
  instagram: 'socials',
  tiktok: 'socials',
  podcast: 'socials',
  newsletter: 'writing',
  newsletters: 'writing',
  articles: 'writing',
  copy: 'writing',
  writing: 'writing',
  technical: 'writing',
  fiction: 'writing',
  portrait: 'gallery',
  commercial: 'gallery',
  events: 'gallery',
  landscape: 'gallery',
  product: 'gallery',
  documentary: 'gallery',
  gallery: 'gallery',
  campaigns: 'campaigns',
  seo: 'campaigns',
  paid: 'campaigns',
  analytics: 'campaigns',
  growth: 'campaigns',
  brand: 'campaigns',
  workflows: 'automations',
  agents: 'automations',
  integrations: 'automations',
  data: 'automations',
  custom: 'automations',
  systems: 'process',
  research: 'process',
  strategy: 'process',
  process: 'process',
  projects: 'projects',
  casestudies: 'projects',
  casestudy: 'projects',
  opensource: 'projects',
  sites: 'projects',
  clients: 'projects',
  stack: 'skills',
  services: 'services',
  consulting: 'services',
  retainers: 'services',
  testimonials: 'testimonials',
  experience: 'experience',
  contact: 'contact',
}

function fail(res: Response, status: number, message: string): void {
  res.status(status).json({ error: message })
}

function str(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

interface OnboardingAnswers {
  showcase: string[]
  profile: {
    name: string
    title: string
    intro: string
    location: string
    email: string
  }
}

/** Write the onboarding answers into a document without touching the rest. */
function applyAnswers(doc: PortfolioDocument, answers: OnboardingAnswers): PortfolioDocument {
  const { name, title, intro, location, email } = answers.profile
  if (name) doc.content.profile.name = name
  if (title) doc.content.profile.title = title
  if (intro) doc.content.profile.intro = intro
  if (location) doc.content.profile.location = location
  if (email) doc.content.profile.email = email
  doc.meta.title = `${doc.content.profile.name}${doc.content.profile.title ? ` — ${doc.content.profile.title}` : ''}`.trim()
  doc.meta.description = doc.content.profile.intro

  const wanted = Array.from(new Set(answers.showcase.map((id) => SHOWCASE_SECTIONS[id]).filter(Boolean)))
  for (const sectionId of wanted) {
    const setting = doc.presentation.sections.find((section) => section.id === sectionId)
    if (setting) {
      setting.enabled = true
      continue
    }
    if (!doc.presentation.sections.some((section) => section.id === sectionId)) {
      doc.presentation.sections.splice(1, 0, { id: sectionId, enabled: true })
    }
  }
  return doc
}

onboardingRouter.use('/api/onboarding', requireUser)

onboardingRouter.get('/api/onboarding', async (req, res, next) => {
  try {
    const [primary, count] = await Promise.all([
      pool.query<{ id: string }>('SELECT id FROM portfolios WHERE user_id = $1 AND is_primary LIMIT 1', [req.user!.id]),
      countPortfolios(req.user!.id),
    ])
    res.json({
      professionId: req.user!.profession_id,
      answers: req.user!.onboarding_answers ?? null,
      completed: Boolean(req.user!.onboarding_completed_at),
      portfolioCount: count,
      primaryPortfolioId: primary.rows[0]?.id ?? null,
    })
  } catch (err) {
    next(err)
  }
})

onboardingRouter.post(
  '/api/onboarding',
  rateLimit({ name: 'onboarding', windowMs: 60 * 60 * 1000, max: 20 }),
  async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>
      const profession = isProfessionId(str(body.professionId))
        ? getProfession(str(body.professionId))
        : getProfession(req.user!.profession_id ?? undefined)
      const suggested = templatesForProfession(profession.id)[0]
      const templateId = isTemplateId(str(body.templateId)) ? str(body.templateId) : suggested?.id ?? 'atelier'

      const showcase = Array.isArray(body.showcase)
        ? body.showcase.map((value) => str(value, 40)).filter(Boolean).slice(0, 12)
        : []
      const profileInput = (body.profile ?? {}) as Record<string, unknown>
      const answers = {
        professionId: profession.id,
        showcase,
        templateId,
        profile: {
          name: str(profileInput.name, 80),
          title: str(profileInput.title, 120),
          intro: str(profileInput.intro, 400),
          location: str(profileInput.location, 120),
          email: str(profileInput.email, 200),
        },
      }

      await pool.query(
        'UPDATE users SET profession_id = $1, onboarding_answers = $2, onboarding_completed_at = now() WHERE id = $3',
        [profession.id, JSON.stringify(answers), req.user!.id],
      )

      const existing = await countPortfolios(req.user!.id)
      const primary = await pool.query<{ id: string }>(
        'SELECT id FROM portfolios WHERE user_id = $1 AND is_primary LIMIT 1',
        [req.user!.id],
      )

      // A returning user keeps their primary portfolio; onboarding only
      // records their profession and refreshes the design they picked.
      if (existing > 0 && primary.rows[0]) {
        const row = await pool.query<PortfolioRow>('SELECT * FROM portfolios WHERE id = $1 AND user_id = $2', [
          primary.rows[0].id,
          req.user!.id,
        ])
        if (row.rows[0]) {
          const existingDoc = normalizeDocument(row.rows[0].document)
          // Untouched demo content is replaced with the chosen profession's
          // starting content. Real work is always preserved.
          const base = isSampleContent(existingDoc)
            ? createDocument(templateId, { professionId: profession.id })
            : applyTemplate(existingDoc, templateId)
          const doc = applyAnswers(base, answers)
          doc.professionId = profession.id
          const updated = await pool.query<PortfolioRow>(
            `UPDATE portfolios SET document = $1, profession_id = $2, template_id = $3, name = $4, updated_at = now()
             WHERE id = $5 AND user_id = $6 RETURNING *`,
            [
              JSON.stringify(doc),
              profession.id,
              doc.presentation.templateId,
              `${doc.content.profile.name || profession.label} — Portfolio`.slice(0, 80),
              row.rows[0].id,
              req.user!.id,
            ],
          )
          await assignSuggestedUsername(req.user!.id, answers.profile.name, answers.profile.email)
          res.json({ portfolio: serializePortfolio(updated.rows[0], true), professionId: profession.id })
          return
        }
      }

      const entitlements = await entitlementsForUser(req.user!.id)
      if (existing >= entitlements.maxPortfolios) {
        fail(res, 402, 'Your free plan includes one portfolio. Upgrade to Pro to create more.')
        return
      }

      const base = applyAnswers(createDocument(templateId, { professionId: profession.id }), answers)
      const document = normalizeDocument(base)
      const portfolioName = `${document.content.profile.name || profession.label} — Portfolio`.slice(0, 80)
      const id = crypto.randomUUID()
      const inserted = await pool.query<PortfolioRow>(
        `INSERT INTO portfolios (id, user_id, name, document, template_id, profession_id, is_primary)
         VALUES ($1,$2,$3,$4,$5,$6,true) RETURNING *`,
        [id, req.user!.id, portfolioName, JSON.stringify(document), templateId, profession.id],
      )
      await assignSuggestedUsername(req.user!.id, answers.profile.name, answers.profile.email)
      res.status(201).json({ portfolio: serializePortfolio(inserted.rows[0], true), professionId: profession.id })
    } catch (err) {
      next(err)
    }
  },
)
