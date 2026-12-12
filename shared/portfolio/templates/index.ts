import type { PortfolioTemplate } from './types'
import { aperture } from './aperture'
import { signal } from './signal'
import { atelier } from './atelier'
import { reel } from './reel'
import { studio } from './studio'
import { folio } from './folio'

export const templates: PortfolioTemplate[] = [atelier, signal, aperture, reel, studio, folio]

export const fallbackTemplate = atelier

export function getTemplate(id: string | undefined): PortfolioTemplate {
  return templates.find((t) => t.id === id) ?? fallbackTemplate
}

export function isTemplateId(id: string): boolean {
  return templates.some((t) => t.id === id)
}

export function templateSummaries() {
  return templates.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    description: t.description,
    tagline: t.tagline,
    tags: t.tags,
    preview: t.preview,
    supportedSections: t.supportedSections,
  }))
}

export type { PortfolioTemplate }
