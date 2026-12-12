import type { ProfessionId, SectionId } from './types'

export interface ShowcaseOption {
  id: string
  label: string
  hint?: string
}

export interface Profession {
  id: ProfessionId
  label: string
  /** Short label for chips and tabs. */
  short: string
  /** Plural label for gallery headings. */
  plural: string
  blurb: string
  /** Icon key resolved by the interface (see src/lib/professions.tsx). */
  icon: string
  showcaseQuestion: string
  showcaseOptions: ShowcaseOption[]
  /** Sections a portfolio for this profession starts with. */
  sections: SectionId[]
  /** Templates designed for this profession, best first. */
  templateIds: string[]
}

export const professions: Profession[] = [
  {
    id: 'video-editor',
    label: 'Video Editor',
    short: 'Video',
    plural: 'Video editors',
    blurb: 'Showreels, films, client work and the craft behind the cut.',
    icon: 'film',
    showcaseQuestion: 'What kind of work do you want to show?',
    showcaseOptions: [
      { id: 'showreel', label: 'Showreel', hint: 'One reel that opens the portfolio' },
      { id: 'client', label: 'Client projects', hint: 'Brand films, commercials, campaigns' },
      { id: 'youtube', label: 'YouTube videos', hint: 'Long-form or episodic work' },
      { id: 'shortform', label: 'Short-form', hint: 'Reels, shorts, social cuts' },
      { id: 'music', label: 'Music videos', hint: 'Performance and narrative' },
      { id: 'documentary', label: 'Documentary', hint: 'Long-form storytelling' },
    ],
    sections: ['hero', 'showreel', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
    templateIds: ['reel', 'frame'],
  },
  {
    id: 'content-creator',
    label: 'Content Creator',
    short: 'Creator',
    plural: 'Content creators',
    blurb: 'Your channels, your audience and the work that built them.',
    icon: 'sparkles',
    showcaseQuestion: 'Where does your audience live?',
    showcaseOptions: [
      { id: 'youtube', label: 'YouTube', hint: 'Long-form video is the main channel' },
      { id: 'instagram', label: 'Instagram', hint: 'Reels, carousels and stories' },
      { id: 'tiktok', label: 'TikTok', hint: 'Short-form, high-volume content' },
      { id: 'podcast', label: 'Podcast', hint: 'Audio-first show and guests' },
      { id: 'newsletter', label: 'Newsletter', hint: 'Written editions and essays' },
      { id: 'brands', label: 'Brand collaborations', hint: 'Sponsored and partner work' },
    ],
    sections: ['hero', 'socials', 'videos', 'projects', 'about', 'services', 'testimonials', 'contact'],
    templateIds: ['creator', 'spotlight'],
  },
  {
    id: 'graphic-designer',
    label: 'Graphic Designer',
    short: 'Graphic',
    plural: 'Graphic designers',
    blurb: 'Identity, packaging, editorial and the visual systems behind them.',
    icon: 'pen',
    showcaseQuestion: 'What should lead your portfolio?',
    showcaseOptions: [
      { id: 'branding', label: 'Brand identity', hint: 'Marks, systems, guidelines' },
      { id: 'packaging', label: 'Packaging', hint: 'Product and retail design' },
      { id: 'editorial', label: 'Editorial', hint: 'Books, magazines, reports' },
      { id: 'illustration', label: 'Illustration', hint: 'Drawn and painted work' },
      { id: 'print', label: 'Print & posters', hint: 'Campaign and cultural print' },
      { id: 'casestudy', label: 'Case studies', hint: 'Process and outcomes' },
    ],
    sections: ['hero', 'projects', 'about', 'services', 'experience', 'testimonials', 'contact'],
    templateIds: ['atelier', 'form'],
  },
  {
    id: 'ui-ux-designer',
    label: 'UI/UX Designer',
    short: 'UI/UX',
    plural: 'UI/UX designers',
    blurb: 'Product thinking, interface craft and the decisions in between.',
    icon: 'layout',
    showcaseQuestion: 'What kind of product work do you do?',
    showcaseOptions: [
      { id: 'casestudies', label: 'Product case studies', hint: 'Problem, process, outcome' },
      { id: 'systems', label: 'Design systems', hint: 'Components and documentation' },
      { id: 'mobile', label: 'Mobile apps', hint: 'iOS and Android products' },
      { id: 'web', label: 'Web products', hint: 'SaaS, dashboards, tools' },
      { id: 'research', label: 'UX research', hint: 'Studies, testing, synthesis' },
      { id: 'prototypes', label: 'Prototypes', hint: 'Interactive explorations' },
    ],
    sections: ['hero', 'projects', 'about', 'process', 'skills', 'experience', 'testimonials', 'contact'],
    templateIds: ['folio', 'product'],
  },
  {
    id: 'developer',
    label: 'Web Developer',
    short: 'Developer',
    plural: 'Web developers',
    blurb: 'Shipped products, live sites, open source and the stack behind them.',
    icon: 'code',
    showcaseQuestion: 'What should people see first?',
    showcaseOptions: [
      { id: 'projects', label: 'Personal projects', hint: 'Products you built end to end' },
      { id: 'client', label: 'Client work', hint: 'Shipped for a team or client' },
      { id: 'opensource', label: 'Open source', hint: 'Libraries, tools, contributions' },
      { id: 'sites', label: 'Live websites', hint: 'Production sites you can visit' },
      { id: 'stack', label: 'Technical expertise', hint: 'Stack, systems, depth' },
      { id: 'writing', label: 'Technical writing', hint: 'Posts and documentation' },
    ],
    sections: ['hero', 'projects', 'about', 'skills', 'experience', 'achievements', 'contact'],
    templateIds: ['signal', 'terminal'],
  },
  {
    id: 'photographer',
    label: 'Photographer',
    short: 'Photo',
    plural: 'Photographers',
    blurb: 'Images first: series, commissions and the stories behind them.',
    icon: 'camera',
    showcaseQuestion: 'What do you photograph?',
    showcaseOptions: [
      { id: 'portrait', label: 'Portraits', hint: 'People, editorial, studio' },
      { id: 'commercial', label: 'Commercial', hint: 'Brand and product campaigns' },
      { id: 'events', label: 'Events', hint: 'Weddings, culture, live' },
      { id: 'landscape', label: 'Landscapes', hint: 'Place, travel, environment' },
      { id: 'product', label: 'Product', hint: 'Still life and e-commerce' },
      { id: 'documentary', label: 'Documentary', hint: 'Long-form reportage' },
    ],
    sections: ['hero', 'gallery', 'projects', 'about', 'services', 'testimonials', 'contact'],
    templateIds: ['aperture', 'lumen'],
  },
  {
    id: 'social-media-manager',
    label: 'Social Media Manager',
    short: 'Social',
    plural: 'Social media managers',
    blurb: 'Campaigns, content systems and the growth they produced.',
    icon: 'megaphone',
    showcaseQuestion: 'What kind of social work do you lead?',
    showcaseOptions: [
      { id: 'strategy', label: 'Content strategy', hint: 'Planning and calendars' },
      { id: 'campaigns', label: 'Campaigns', hint: 'Launches and always-on' },
      { id: 'community', label: 'Community', hint: 'Moderation and engagement' },
      { id: 'growth', label: 'Growth', hint: 'Audience and reach' },
      { id: 'paid', label: 'Paid social', hint: 'Meta, TikTok, LinkedIn ads' },
      { id: 'influencer', label: 'Influencer', hint: 'Creator partnerships' },
    ],
    sections: ['hero', 'campaigns', 'services', 'process', 'testimonials', 'skills', 'contact'],
    templateIds: ['pulse', 'reach'],
  },
  {
    id: 'digital-marketer',
    label: 'Digital Marketer',
    short: 'Marketing',
    plural: 'Digital marketers',
    blurb: 'Growth work measured in outcomes, not impressions.',
    icon: 'trending',
    showcaseQuestion: 'Where do you create the most impact?',
    showcaseOptions: [
      { id: 'seo', label: 'SEO', hint: 'Organic search and content' },
      { id: 'paid', label: 'Paid advertising', hint: 'Search, social, display' },
      { id: 'lifecycle', label: 'Lifecycle & email', hint: 'Retention and CRM' },
      { id: 'analytics', label: 'Analytics', hint: 'Measurement and insight' },
      { id: 'growth', label: 'Growth strategy', hint: 'Full-funnel programmes' },
      { id: 'brand', label: 'Brand marketing', hint: 'Positioning and launches' },
    ],
    sections: ['hero', 'campaigns', 'services', 'skills', 'experience', 'testimonials', 'contact'],
    templateIds: ['growth', 'proof'],
  },
  {
    id: 'motion-designer',
    label: '3D / Motion Designer',
    short: 'Motion',
    plural: '3D and motion designers',
    blurb: 'Motion systems, 3D worlds and animation that moves the story.',
    icon: 'box',
    showcaseQuestion: 'What kind of motion work do you make?',
    showcaseOptions: [
      { id: 'showreel', label: 'Showreel', hint: 'A single reel of the best work' },
      { id: '3d', label: '3D & CGI', hint: 'Product, environment, character' },
      { id: 'motiongraphics', label: 'Motion graphics', hint: 'Titles, explainers, idents' },
      { id: 'animation', label: 'Animation', hint: 'Character and frame-by-frame' },
      { id: 'brand', label: 'Brand motion', hint: 'Identity systems in motion' },
      { id: 'interactive', label: 'Interactive', hint: 'Web, installation, realtime' },
    ],
    sections: ['hero', 'showreel', 'videos', 'projects', 'about', 'skills', 'services', 'contact'],
    templateIds: ['motion', 'form3d'],
  },
  {
    id: 'writer',
    label: 'Writer / Copywriter',
    short: 'Writing',
    plural: 'Writers and copywriters',
    blurb: 'Published work, voice, and the words that did the job.',
    icon: 'feather',
    showcaseQuestion: 'What kind of writing should lead?',
    showcaseOptions: [
      { id: 'articles', label: 'Articles & essays', hint: 'By-lined editorial' },
      { id: 'copy', label: 'Brand copy', hint: 'Campaigns and websites' },
      { id: 'content', label: 'Content strategy', hint: 'Editorial systems' },
      { id: 'technical', label: 'Technical writing', hint: 'Docs and explainers' },
      { id: 'fiction', label: 'Fiction', hint: 'Short stories and books' },
      { id: 'newsletters', label: 'Newsletters', hint: 'Recurring editions' },
    ],
    sections: ['hero', 'writing', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
    templateIds: ['ink', 'byline'],
  },
  {
    id: 'ai-automation',
    label: 'AI Automation Specialist',
    short: 'Automation',
    plural: 'AI automation specialists',
    blurb: 'Workflows, integrations and the hours they give back.',
    icon: 'workflow',
    showcaseQuestion: 'What do you automate?',
    showcaseOptions: [
      { id: 'workflows', label: 'Business workflows', hint: 'Ops, sales, support' },
      { id: 'agents', label: 'AI agents', hint: 'Assistants and copilots' },
      { id: 'integrations', label: 'Integrations', hint: 'Connecting tools and data' },
      { id: 'content', label: 'Content automation', hint: 'Research and publishing' },
      { id: 'data', label: 'Data pipelines', hint: 'Ingestion and enrichment' },
      { id: 'custom', label: 'Custom tools', hint: 'Internal apps and dashboards' },
    ],
    sections: ['hero', 'automations', 'projects', 'about', 'services', 'skills', 'contact'],
    templateIds: ['flow', 'loop'],
  },
  {
    id: 'freelancer',
    label: 'Freelancer / Creative',
    short: 'Freelance',
    plural: 'Freelancers and creatives',
    blurb: 'A clear offer, selected work and the proof that it works.',
    icon: 'compass',
    showcaseQuestion: 'What do you want to be hired for?',
    showcaseOptions: [
      { id: 'services', label: 'Services', hint: 'A clear menu of what you do' },
      { id: 'projects', label: 'Selected projects', hint: 'The strongest case studies' },
      { id: 'clients', label: 'Client work', hint: 'Long-term partnerships' },
      { id: 'consulting', label: 'Consulting', hint: 'Advice and workshops' },
      { id: 'retainers', label: 'Retainers', hint: 'Ongoing monthly work' },
      { id: 'testimonials', label: 'Testimonials', hint: 'Social proof first' },
    ],
    sections: ['hero', 'services', 'projects', 'about', 'skills', 'testimonials', 'experience', 'contact'],
    templateIds: ['studio', 'independent'],
  },
  {
    id: 'other',
    label: 'Something else',
    short: 'Other',
    plural: 'other creative work',
    blurb: 'A flexible portfolio that adapts to any creative practice.',
    icon: 'user',
    showcaseQuestion: 'What would you like to show?',
    showcaseOptions: [
      { id: 'projects', label: 'Projects', hint: 'Selected work' },
      { id: 'services', label: 'Services', hint: 'What you offer' },
      { id: 'writing', label: 'Writing', hint: 'Published work' },
      { id: 'gallery', label: 'Gallery', hint: 'Images and visual work' },
      { id: 'experience', label: 'Experience', hint: 'Roles and clients' },
      { id: 'contact', label: 'Contact', hint: 'How to reach you' },
    ],
    sections: ['hero', 'projects', 'about', 'services', 'skills', 'experience', 'testimonials', 'contact'],
    templateIds: ['studio', 'independent'],
  },
]

export const fallbackProfession = professions.find((p) => p.id === 'freelancer')!

export function getProfession(id: string | undefined): Profession {
  return professions.find((p) => p.id === id) ?? fallbackProfession
}

export function isProfessionId(id: string | undefined): id is ProfessionId {
  return professions.some((p) => p.id === id)
}

/** Templates grouped by profession, in recommendation order. */
export function professionTemplateIds(): Record<string, string[]> {
  return Object.fromEntries(professions.map((p) => [p.id, p.templateIds]))
}
