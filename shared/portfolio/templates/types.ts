import type { ProfessionId, SectionId } from '../types'
import type { ResolvedTheme } from '../theme'

export interface TemplatePreview {
  bg: string
  surface: string
  text: string
  accent: string
}

export interface PortfolioTemplate {
  id: string
  name: string
  /** The profession this design was built for. */
  professionId: ProfessionId
  /** One line shown on the gallery card. */
  description: string
  /** Longer positioning line. */
  tagline: string
  tags: string[]
  defaultPalette: string
  defaultFont: string
  /** Palettes this design is tuned for (user can pick any, these are highlighted). */
  palettes: string[]
  fonts: string[]
  supportedSections: SectionId[]
  defaultSections: SectionId[]
  layout: Partial<Record<SectionId, string>>
  /** Template-scoped CSS appended after the shared stylesheet. */
  css: (theme: ResolvedTheme) => string
  preview: TemplatePreview
}
