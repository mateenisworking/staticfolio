import type { ProfessionId } from '../types'
import { getProfession } from '../professions'
import type { PortfolioTemplate } from './types'
import { reel } from './reel'
import { frame } from './video-editor'
import { creator, spotlight } from './content-creator'
import { atelier } from './atelier'
import { form } from './graphic-designer'
import { folio } from './folio'
import { product } from './ui-ux'
import { signal } from './signal'
import { terminal } from './developer'
import { aperture } from './aperture'
import { lumen } from './photographer'
import { pulse, reach } from './social-media'
import { growth, proof } from './marketer'
import { motion, form3d } from './motion'
import { ink, byline } from './writer'
import { flow, loop } from './automation'
import { studio } from './studio'
import { independent } from './freelancer'

/**
 * The library, grouped by profession in the same order as `professions`.
 * Adding a profession is: one sample file, one template file, one entry here
 * and one entry in professions.ts.
 */
export const templates: PortfolioTemplate[] = [
  reel,
  frame,
  creator,
  spotlight,
  atelier,
  form,
  folio,
  product,
  signal,
  terminal,
  aperture,
  lumen,
  pulse,
  reach,
  growth,
  proof,
  motion,
  form3d,
  ink,
  byline,
  flow,
  loop,
  studio,
  independent,
]

export const fallbackTemplate = atelier

export function getTemplate(id: string | undefined): PortfolioTemplate {
  return templates.find((t) => t.id === id) ?? fallbackTemplate
}

export function isTemplateId(id: string): boolean {
  return templates.some((t) => t.id === id)
}

export function templatesForProfession(professionId: ProfessionId | string | undefined): PortfolioTemplate[] {
  if (!professionId) return []
  const profession = getProfession(professionId)
  const ordered = profession.templateIds
    .map((id) => templates.find((t) => t.id === id))
    .filter((t): t is PortfolioTemplate => Boolean(t))
  const extra = templates.filter((t) => t.professionId === professionId && !ordered.includes(t))
  return [...ordered, ...extra]
}

export function templateSummaries() {
  return templates.map((t) => ({
    id: t.id,
    name: t.name,
    professionId: t.professionId,
    professionLabel: getProfession(t.professionId).label,
    description: t.description,
    tagline: t.tagline,
    tags: t.tags,
    preview: t.preview,
    supportedSections: t.supportedSections,
  }))
}

export type { PortfolioTemplate }
