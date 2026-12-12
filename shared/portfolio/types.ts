/**
 * Staticfolio portfolio document — the single source of truth.
 *
 * The document is split into two deliberately separate halves:
 *  - `content`      structured portfolio data (reusable across templates)
 *  - `presentation` template, theme and section configuration
 *
 * The editor mutates the document, the renderer consumes it, and the
 * deployment pipeline turns it into static files. No template ever reads
 * the database shape directly.
 */

export const SCHEMA_VERSION = 1

export type SectionId =
  | 'hero'
  | 'projects'
  | 'about'
  | 'skills'
  | 'experience'
  | 'education'
  | 'services'
  | 'testimonials'
  | 'achievements'
  | 'contact'

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Introduction',
  projects: 'Projects',
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  education: 'Education',
  services: 'Services',
  testimonials: 'Testimonials',
  achievements: 'Achievements',
  contact: 'Contact',
}

export const SECTION_IDS: SectionId[] = [
  'hero',
  'projects',
  'about',
  'skills',
  'experience',
  'education',
  'services',
  'testimonials',
  'achievements',
  'contact',
]

export interface SocialLink {
  id: string
  label: string
  url: string
}

export interface Profile {
  name: string
  title: string
  intro: string
  bio: string
  photoUrl: string
  location: string
  email: string
  availability: string
  resumeUrl: string
  socials: SocialLink[]
}

export interface Project {
  id: string
  title: string
  category: string
  description: string
  coverImage: string
  images: string[]
  url: string
  videoUrl: string
  date: string
  client: string
  featured: boolean
}

export interface ExperienceItem {
  id: string
  role: string
  company: string
  start: string
  end: string
  description: string
}

export interface EducationItem {
  id: string
  school: string
  degree: string
  start: string
  end: string
}

export interface ServiceItem {
  id: string
  title: string
  description: string
}

export interface Testimonial {
  id: string
  quote: string
  author: string
  role: string
}

export interface PortfolioContent {
  profile: Profile
  projects: Project[]
  skills: string[]
  experience: ExperienceItem[]
  education: EducationItem[]
  services: ServiceItem[]
  testimonials: Testimonial[]
  achievements: string[]
  certifications: string[]
}

export interface ThemeSettings {
  paletteId: string
  accent: string
  fontPairId: string
  mode: 'light' | 'dark'
  density: 'comfortable' | 'compact'
}

export interface SectionSetting {
  id: SectionId
  enabled: boolean
}

export interface Presentation {
  templateId: string
  theme: ThemeSettings
  /** Ordered list of sections. Order here is the order on the published site. */
  sections: SectionSetting[]
}

export interface PortfolioMeta {
  title: string
  description: string
  ogImage: string
}

export interface PortfolioDocument {
  schemaVersion: number
  meta: PortfolioMeta
  content: PortfolioContent
  presentation: Presentation
}

export interface PortfolioSummary {
  id: string
  name: string
  templateId: string
  revision: number
  createdAt: string
  updatedAt: string
  publishedUrl: string | null
  publishedAt: string | null
  lastDeploymentStatus: string | null
  customDomain: string | null
  customDomainStatus: string | null
  document?: PortfolioDocument
}

export const emptyProfile: Profile = {
  name: '',
  title: '',
  intro: '',
  bio: '',
  photoUrl: '',
  location: '',
  email: '',
  availability: '',
  resumeUrl: '',
  socials: [],
}

export const emptyContent: PortfolioContent = {
  profile: emptyProfile,
  projects: [],
  skills: [],
  experience: [],
  education: [],
  services: [],
  testimonials: [],
  achievements: [],
  certifications: [],
}

export function newId(prefix = 'i'): string {
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${Date.now().toString(36)}${rand}`
}

export function emptyProject(): Project {
  return {
    id: newId('prj'),
    title: '',
    category: '',
    description: '',
    coverImage: '',
    images: [],
    url: '',
    videoUrl: '',
    date: '',
    client: '',
    featured: false,
  }
}

export function emptyExperience(): ExperienceItem {
  return { id: newId('exp'), role: '', company: '', start: '', end: '', description: '' }
}

export function emptyEducation(): EducationItem {
  return { id: newId('edu'), school: '', degree: '', start: '', end: '' }
}

export function emptyService(): ServiceItem {
  return { id: newId('svc'), title: '', description: '' }
}

export function emptyTestimonial(): Testimonial {
  return { id: newId('tst'), quote: '', author: '', role: '' }
}
