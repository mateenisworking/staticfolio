import type { ThemeSettings } from './types'

export interface Palette {
  id: string
  name: string
  mode: 'light' | 'dark'
  bg: string
  surface: string
  surfaceAlt: string
  text: string
  muted: string
  border: string
  accent: string
  accentText: string
}

export interface FontPair {
  id: string
  name: string
  heading: string
  body: string
  headingWeight: number
  headingTracking: string
  headingCase: 'none' | 'uppercase'
  googleFamilies: string[]
  note: string
}

export const palettes: Palette[] = [
  {
    id: 'porcelain',
    name: 'Porcelain',
    mode: 'light',
    bg: '#f6f5f2',
    surface: '#ffffff',
    surfaceAlt: '#eeece6',
    text: '#171613',
    muted: '#6f6a60',
    border: '#e2ded4',
    accent: '#2f2ae4',
    accentText: '#ffffff',
  },
  {
    id: 'ink',
    name: 'Ink',
    mode: 'dark',
    bg: '#0c0c0e',
    surface: '#141417',
    surfaceAlt: '#1b1b20',
    text: '#f4f3ef',
    muted: '#a09c94',
    border: '#2a2a30',
    accent: '#c7f464',
    accentText: '#101108',
  },
  {
    id: 'sand',
    name: 'Sand',
    mode: 'light',
    bg: '#f2ece2',
    surface: '#faf6ee',
    surfaceAlt: '#e9e0d1',
    text: '#221d16',
    muted: '#77695a',
    border: '#ded2c0',
    accent: '#b4552d',
    accentText: '#fff7f0',
  },
  {
    id: 'forest',
    name: 'Forest',
    mode: 'dark',
    bg: '#0e1512',
    surface: '#14201b',
    surfaceAlt: '#1a2a23',
    text: '#eef3ed',
    muted: '#9aada3',
    border: '#26382f',
    accent: '#8ce0b0',
    accentText: '#08150e',
  },
  {
    id: 'slate',
    name: 'Slate',
    mode: 'light',
    bg: '#f4f6f8',
    surface: '#ffffff',
    surfaceAlt: '#e9edf1',
    text: '#12171d',
    muted: '#5d6873',
    border: '#dde3e9',
    accent: '#1f6feb',
    accentText: '#ffffff',
  },
  {
    id: 'noir',
    name: 'Noir',
    mode: 'dark',
    bg: '#08090a',
    surface: '#101214',
    surfaceAlt: '#17191c',
    text: '#f5f5f4',
    muted: '#8e9499',
    border: '#232629',
    accent: '#e8e6e1',
    accentText: '#0a0a0b',
  },
  {
    id: 'rose',
    name: 'Rose',
    mode: 'light',
    bg: '#fbf4f3',
    surface: '#fffdfc',
    surfaceAlt: '#f6e7e5',
    text: '#1e1414',
    muted: '#7c6361',
    border: '#eddad7',
    accent: '#c2185b',
    accentText: '#ffffff',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    mode: 'dark',
    bg: '#071018',
    surface: '#0d1a24',
    surfaceAlt: '#12242f',
    text: '#eef4f8',
    muted: '#8fa6b6',
    border: '#1e3442',
    accent: '#38bdf8',
    accentText: '#04131c',
  },
]

export const fontPairs: FontPair[] = [
  {
    id: 'editorial',
    name: 'Editorial',
    heading: "'Fraunces', 'Iowan Old Style', Georgia, serif",
    body: "'Inter', -apple-system, system-ui, sans-serif",
    headingWeight: 500,
    headingTracking: '-0.025em',
    headingCase: 'none',
    googleFamilies: ['Fraunces:opsz,wght@9..144,300..700', 'Inter:wght@300..600'],
    note: 'Serif display with a quiet sans',
  },
  {
    id: 'grotesk',
    name: 'Grotesk',
    heading: "'Space Grotesk', 'Inter', system-ui, sans-serif",
    body: "'Inter', -apple-system, system-ui, sans-serif",
    headingWeight: 500,
    headingTracking: '-0.03em',
    headingCase: 'none',
    googleFamilies: ['Space+Grotesk:wght@400..700', 'Inter:wght@300..600'],
    note: 'Geometric headlines, neutral body',
  },
  {
    id: 'modern',
    name: 'Modern',
    heading: "'Inter', -apple-system, system-ui, sans-serif",
    body: "'Inter', -apple-system, system-ui, sans-serif",
    headingWeight: 600,
    headingTracking: '-0.04em',
    headingCase: 'none',
    googleFamilies: ['Inter:wght@300..700'],
    note: 'One family, tight and precise',
  },
  {
    id: 'classic',
    name: 'Classic',
    heading: "'Playfair Display', 'Times New Roman', serif",
    body: "'Source Sans 3', -apple-system, system-ui, sans-serif",
    headingWeight: 500,
    headingTracking: '-0.02em',
    headingCase: 'none',
    googleFamilies: ['Playfair+Display:wght@400..700', 'Source+Sans+3:wght@300..600'],
    note: 'High-contrast serif, humanist body',
  },
  {
    id: 'technical',
    name: 'Technical',
    heading: "'JetBrains Mono', ui-monospace, monospace",
    body: "'Inter', -apple-system, system-ui, sans-serif",
    headingWeight: 500,
    headingTracking: '-0.02em',
    headingCase: 'none',
    googleFamilies: ['JetBrains+Mono:wght@400..700', 'Inter:wght@300..600'],
    note: 'Monospace headings for engineers',
  },
  {
    id: 'grotesk-caps',
    name: 'Grotesk Caps',
    heading: "'Space Grotesk', 'Inter', system-ui, sans-serif",
    body: "'Inter', -apple-system, system-ui, sans-serif",
    headingWeight: 600,
    headingTracking: '0.02em',
    headingCase: 'uppercase',
    googleFamilies: ['Space+Grotesk:wght@400..700', 'Inter:wght@300..600'],
    note: 'Uppercase, gallery-label energy',
  },
]

export interface ResolvedTheme {
  paletteId: string
  mode: 'light' | 'dark'
  bg: string
  surface: string
  surfaceAlt: string
  text: string
  muted: string
  border: string
  accent: string
  accentText: string
  fontHeading: string
  fontBody: string
  headingWeight: number
  headingTracking: string
  headingCase: 'none' | 'uppercase'
  googleFamilies: string[]
  density: 'comfortable' | 'compact'
  radius: string
}

export function getPalette(id: string): Palette {
  return palettes.find((p) => p.id === id) ?? palettes[0]
}

export function getFontPair(id: string): FontPair {
  return fontPairs.find((f) => f.id === id) ?? fontPairs[0]
}

export function resolveTheme(settings: ThemeSettings): ResolvedTheme {
  const palette = getPalette(settings.paletteId)
  const font = getFontPair(settings.fontPairId)
  return {
    paletteId: palette.id,
    mode: palette.mode,
    bg: palette.bg,
    surface: palette.surface,
    surfaceAlt: palette.surfaceAlt,
    text: palette.text,
    muted: palette.muted,
    border: palette.border,
    accent: settings.accent || palette.accent,
    accentText: palette.accentText,
    fontHeading: font.heading,
    fontBody: font.body,
    headingWeight: font.headingWeight,
    headingTracking: font.headingTracking,
    headingCase: font.headingCase,
    googleFamilies: font.googleFamilies,
    density: settings.density,
    radius: settings.density === 'compact' ? '4px' : '10px',
  }
}

/** The default theme for a template's default palette/font. */
export function themeFor(templateId: string, paletteId: string, fontPairId: string, accent?: string): ThemeSettings {
  const palette = getPalette(paletteId)
  return {
    paletteId,
    accent: accent || palette.accent,
    fontPairId,
    mode: palette.mode,
    density: templateId === 'reel' || templateId === 'studio' ? 'compact' : 'comfortable',
  }
}
