import {
  SCHEMA_VERSION,
  SECTION_IDS,
  type PortfolioContent,
  type PortfolioDocument,
  type ProfessionId,
  type SectionId,
  type SectionSetting,
  type ThemeSettings,
} from './types'
import { getTemplate, isTemplateId } from './templates'
import { getPalette, getFontPair } from './theme'
import { sampleContent } from './samples'
import { getProfession, isProfessionId } from './professions'

const LIMITS = {
  short: 120,
  medium: 400,
  long: 4000,
  lists: 60,
  images: 12,
}

function str(value: unknown, max = LIMITS.short): string {
  if (typeof value !== 'string') return ''
  return value.split('\u0000').join('').trim().slice(0, max)
}

function text(value: unknown, max = LIMITS.long): string {
  if (typeof value !== 'string') return ''
  return value.split('\u0000').join('').replace(/\r\n/g, '\n').trim().slice(0, max)
}

export function url(value: unknown): string {
  const raw = str(value, 2000)
  if (!raw) return ''
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ''
    return parsed.toString().slice(0, 2000)
  } catch {
    return ''
  }
}

function email(value: unknown): string {
  const raw = str(value, 200)
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : ''
}

function id(value: unknown, prefix: string): string {
  const raw = str(value, 64)
  return /^[A-Za-z0-9_-]{3,64}$/.test(raw) ? raw : `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value.slice(0, LIMITS.lists) : []
}

function normalizeContent(input: unknown): PortfolioContent {
  const raw = (input ?? {}) as Record<string, unknown>
  const profileRaw = (raw.profile ?? {}) as Record<string, unknown>
  const socials = list(profileRaw.socials)
    .map((s, i) => {
      const item = (s ?? {}) as Record<string, unknown>
      return { id: id(item.id, `soc${i}`), label: str(item.label, 40), url: url(item.url) }
    })
    .filter((s) => s.label && s.url)

  const platforms = list(raw.platforms)
    .map((p, i) => {
      const item = (p ?? {}) as Record<string, unknown>
      return {
        id: id(item.id, `plt${i}`),
        label: str(item.label, 40),
        handle: str(item.handle, 60),
        url: url(item.url),
        followers: str(item.followers, 30),
      }
    })
    .filter((p) => p.label && p.url)

  return {
    profile: {
      name: str(profileRaw.name, 80),
      title: str(profileRaw.title, 120),
      intro: text(profileRaw.intro, LIMITS.medium),
      bio: text(profileRaw.bio, LIMITS.long),
      photoUrl: url(profileRaw.photoUrl),
      location: str(profileRaw.location, 120),
      email: email(profileRaw.email),
      availability: str(profileRaw.availability, 120),
      resumeUrl: url(profileRaw.resumeUrl),
      showreelUrl: url(profileRaw.showreelUrl),
      socials,
    },
    projects: list(raw.projects).map((p, i) => {
      const item = (p ?? {}) as Record<string, unknown>
      return {
        id: id(item.id, `prj${i}`),
        title: str(item.title, 120),
        category: str(item.category, 80),
        description: text(item.description, 1200),
        coverImage: url(item.coverImage),
        images: list(item.images)
          .map((image) => url(image))
          .filter(Boolean)
          .slice(0, LIMITS.images),
        url: url(item.url),
        videoUrl: url(item.videoUrl),
        date: str(item.date, 40),
        client: str(item.client, 80),
        metric: str(item.metric, 60),
        role: str(item.role, 80),
        featured: Boolean(item.featured),
      }
    }),
    skills: list(raw.skills)
      .map((s) => str(s, 60))
      .filter(Boolean),
    experience: list(raw.experience).map((e, i) => {
      const item = (e ?? {}) as Record<string, unknown>
      return {
        id: id(item.id, `exp${i}`),
        role: str(item.role, 120),
        company: str(item.company, 120),
        start: str(item.start, 40),
        end: str(item.end, 40),
        description: text(item.description, 800),
      }
    }),
    education: list(raw.education).map((e, i) => {
      const item = (e ?? {}) as Record<string, unknown>
      return {
        id: id(item.id, `edu${i}`),
        school: str(item.school, 120),
        degree: str(item.degree, 120),
        start: str(item.start, 40),
        end: str(item.end, 40),
      }
    }),
    services: list(raw.services).map((s, i) => {
      const item = (s ?? {}) as Record<string, unknown>
      return { id: id(item.id, `svc${i}`), title: str(item.title, 120), description: text(item.description, 600) }
    }),
    testimonials: list(raw.testimonials).map((t, i) => {
      const item = (t ?? {}) as Record<string, unknown>
      return {
        id: id(item.id, `tst${i}`),
        quote: text(item.quote, 800),
        author: str(item.author, 120),
        role: str(item.role, 120),
      }
    }),
    achievements: list(raw.achievements)
      .map((a) => str(a, 200))
      .filter(Boolean),
    certifications: list(raw.certifications)
      .map((a) => str(a, 200))
      .filter(Boolean),
    platforms,
  }
}

function normalizeSections(input: unknown, templateId: string): SectionSetting[] {
  const template = getTemplate(templateId)
  const seen = new Set<SectionId>()
  const result: SectionSetting[] = []
  for (const entry of Array.isArray(input) ? input : []) {
    const raw = (entry ?? {}) as Record<string, unknown>
    const sectionId = raw.id as SectionId
    if (!SECTION_IDS.includes(sectionId) || seen.has(sectionId)) continue
    if (!template.supportedSections.includes(sectionId)) continue
    seen.add(sectionId)
    result.push({ id: sectionId, enabled: raw.enabled !== false })
  }
  for (const sectionId of template.defaultSections) {
    if (!seen.has(sectionId)) result.push({ id: sectionId, enabled: true })
  }
  return result
}

function normalizeTheme(input: unknown, templateId: string): ThemeSettings {
  const template = getTemplate(templateId)
  const raw = (input ?? {}) as Record<string, unknown>
  const palette = getPalette(typeof raw.paletteId === 'string' ? raw.paletteId : template.defaultPalette)
  const font = getFontPair(typeof raw.fontPairId === 'string' ? raw.fontPairId : template.defaultFont)
  const accentRaw = typeof raw.accent === 'string' ? raw.accent.trim() : ''
  const accent = /^#[0-9a-fA-F]{6}$/.test(accentRaw) ? accentRaw : palette.accent
  return {
    paletteId: palette.id,
    accent,
    fontPairId: font.id,
    mode: palette.mode,
    density: raw.density === 'compact' ? 'compact' : 'comfortable',
  }
}

export function normalizeDocument(input: unknown): PortfolioDocument {
  const raw = (input ?? {}) as Record<string, unknown>
  const presentation = (raw.presentation ?? {}) as Record<string, unknown>
  const templateId = isTemplateId(String(presentation.templateId)) ? String(presentation.templateId) : 'atelier'
  const content = normalizeContent(raw.content)
  const metaRaw = (raw.meta ?? {}) as Record<string, unknown>
  const template = getTemplate(templateId)

  const enabled = normalizeSections(presentation.sections, templateId)
  if (!enabled.length) {
    for (const sectionId of template.defaultSections) enabled.push({ id: sectionId, enabled: true })
  }

  const professionId: ProfessionId = isProfessionId(String(raw.professionId))
    ? (String(raw.professionId) as ProfessionId)
    : template.professionId

  return {
    schemaVersion: SCHEMA_VERSION,
    professionId,
    meta: {
      title: str(metaRaw.title, 120) || `${content.profile.name}${content.profile.title ? ` — ${content.profile.title}` : ''}`.trim() || 'Portfolio',
      description: text(metaRaw.description, 300) || content.profile.intro.slice(0, 300),
      ogImage: url(metaRaw.ogImage) || content.profile.photoUrl,
    },
    content,
    presentation: {
      templateId,
      theme: normalizeTheme(presentation.theme, templateId),
      sections: enabled,
    },
  }
}

export function createDocument(
  templateId: string,
  options: { sample?: boolean; professionId?: ProfessionId } = {},
): PortfolioDocument {
  const template = getTemplate(templateId)
  const profession = getProfession(options.professionId ?? template.professionId)
  const content = options.sample === false ? normalizeContent({}) : sampleContent(template.id)
  const doc: PortfolioDocument = {
    schemaVersion: SCHEMA_VERSION,
    professionId: profession.id,
    meta: {
      title: `${content.profile.name}${content.profile.title ? ` — ${content.profile.title}` : ''}`,
      description: content.profile.intro,
      ogImage: content.profile.photoUrl,
    },
    content,
    presentation: {
      templateId: template.id,
      theme: normalizeTheme({}, template.id),
      sections: template.defaultSections.map((id) => ({ id, enabled: true })),
    },
  }
  return doc
}

/** Switch templates without touching the user's content or profession. */
export function applyTemplate(doc: PortfolioDocument, templateId: string): PortfolioDocument {
  const template = getTemplate(templateId)
  const current = doc.presentation.sections
  // Adopt the design's intended hierarchy, keeping the user's visibility
  // choices and any extra sections the new design can also render.
  const sections: SectionSetting[] = template.defaultSections.map((sectionId) => {
    const existing = current.find((setting) => setting.id === sectionId)
    return { id: sectionId, enabled: existing ? existing.enabled : true }
  })
  for (const setting of current) {
    if (template.supportedSections.includes(setting.id) && !sections.some((s) => s.id === setting.id)) {
      sections.push(setting)
    }
  }
  return {
    ...doc,
    presentation: {
      templateId: template.id,
      theme: normalizeTheme({}, template.id),
      sections,
    },
  }
}

/**
 * True while the portfolio still contains the template's untouched demo work.
 * Onboarding personalises the name and introduction, so the projects are the
 * honest signal that the sample work has not been replaced yet.
 */
export function isSampleContent(doc: PortfolioDocument): boolean {
  const sample = sampleContent(doc.presentation.templateId)
  const sampleProjects = sample.projects
  if (
    sampleProjects.length > 0 &&
    doc.content.projects.length === sampleProjects.length &&
    doc.content.projects.every((p, i) => p.title === sampleProjects[i]?.title)
  ) {
    return true
  }
  return doc.content.profile.name === sample.profile.name && doc.content.profile.title === sample.profile.title
}

export function emptyDocument(templateId = 'atelier'): PortfolioDocument {
  return createDocument(templateId, { sample: false })
}
