/**
 * Staticfolio portfolio document — the single source of truth.
 *
 * The document is split into two deliberately separate halves:
 *  - `content`      structured portfolio data (reusable across templates)
 *  - `presentation` template, theme and section configuration
 *
 * `professionId` records the professional identity the content was written
 * for. Templates only decide how that content is presented, so switching
 * design never destroys the work.
 */

export const SCHEMA_VERSION = 1

export type ProfessionId =
  | 'video-editor'
  | 'content-creator'
  | 'graphic-designer'
  | 'ui-ux-designer'
  | 'developer'
  | 'photographer'
  | 'social-media-manager'
  | 'digital-marketer'
  | 'motion-designer'
  | 'writer'
  | 'ai-automation'
  | 'freelancer'
  | 'other'

export type SectionId =
  | 'hero'
  | 'showreel'
  | 'projects'
  | 'videos'
  | 'gallery'
  | 'about'
  | 'skills'
  | 'experience'
  | 'education'
  | 'services'
  | 'process'
  | 'campaigns'
  | 'writing'
  | 'automations'
  | 'socials'
  | 'testimonials'
  | 'achievements'
  | 'contact'

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Introduction',
  showreel: 'Showreel',
  projects: 'Projects',
  videos: 'Videos',
  gallery: 'Gallery',
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  education: 'Education',
  services: 'Services',
  process: 'Process',
  campaigns: 'Campaigns',
  writing: 'Writing',
  automations: 'Automations',
  socials: 'Platforms',
  testimonials: 'Testimonials',
  achievements: 'Recognition',
  contact: 'Contact',
}

export const SECTION_IDS: SectionId[] = [
  'hero',
  'showreel',
  'projects',
  'videos',
  'gallery',
  'about',
  'skills',
  'experience',
  'education',
  'services',
  'process',
  'campaigns',
  'writing',
  'automations',
  'socials',
  'testimonials',
  'achievements',
  'contact',
]

export interface SocialLink {
  id: string
  label: string
  url: string
}

/** A primary online platform, with the audience size that matters to the work. */
export interface Platform {
  id: string
  label: string
  handle: string
  url: string
  followers: string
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
  /** A CV, media kit or press kit. */
  resumeUrl: string
  /** The video that opens a showreel-led portfolio. */
  showreelUrl: string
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
  /** The outcome or result, e.g. "+182% reach" or "61% faster". */
  metric: string
  /** The person's role, e.g. "Edit & colour" or "Design lead". */
  role: string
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
  platforms: Platform[]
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
  /** The professional identity the content was written for. */
  professionId: ProfessionId
  meta: PortfolioMeta
  content: PortfolioContent
  presentation: Presentation
}

export interface PortfolioSummary {
  id: string
  name: string
  templateId: string
  professionId: ProfessionId
  isPrimary: boolean
  revision: number
  createdAt: string
  updatedAt: string
  publishedUrl: string | null
  publishedAt: string | null
  lastDeploymentStatus: string | null
  activeDeploymentId?: string | null
  publicSlug?: string | null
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
  showreelUrl: '',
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
  platforms: [],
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
    metric: '',
    role: '',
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

export function emptyPlatform(): Platform {
  return { id: newId('plt'), label: '', handle: '', url: '', followers: '' }
}
