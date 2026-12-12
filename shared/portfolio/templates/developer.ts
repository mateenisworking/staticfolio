import type { PortfolioTemplate } from './types'

/**
 * Terminal — web developer.
 * Monospace headings, prompt-style labels, dark technical surface.
 */
export const terminal: PortfolioTemplate = {
  id: 'terminal',
  name: 'Terminal',
  professionId: 'developer',
  description: 'A dense, monospace-flavoured layout for shipped software.',
  tagline: 'For developers whose README is the portfolio.',
  tags: ['Engineering', 'Dark', 'Technical'],
  defaultPalette: 'forest',
  defaultFont: 'technical',
  palettes: ['forest', 'ink', 'ocean', 'noir'],
  fonts: ['technical', 'modern', 'grotesk'],
  supportedSections: ['hero', 'projects', 'about', 'skills', 'experience', 'achievements', 'contact'],
  defaultSections: ['hero', 'projects', 'about', 'skills', 'experience', 'achievements', 'contact'],
  layout: {
    hero: 'heroDeveloper',
    projects: 'projectsDev',
    about: 'aboutSide',
    skills: 'skillsGrid',
    experience: 'experienceTimeline',
    achievements: 'achievementsList',
    contact: 'contactSplit',
  },
  preview: { bg: '#0e1512', surface: '#14201b', text: '#eef3ed', accent: '#8ce0b0' },
  css: () => `
.t-terminal{--radius:4px}
.t-terminal .site-nav{background:color-mix(in srgb,var(--bg) 92%,transparent);border-bottom:1px solid var(--border)}
.t-terminal .nav-inner{height:60px}
.t-terminal .nav-brand{font-family:var(--font-body);font-size:13px;font-weight:600}
.t-terminal .nav-mark{border-radius:4px;width:24px;height:24px;font-size:10px}
.t-terminal .nav-links{font-family:var(--font-body);font-size:12px;gap:20px}
.t-terminal .nav-cta{font-family:var(--font-body);font-size:12px;border-radius:4px}
.t-terminal .sf-label{font-family:var(--font-heading);font-size:11px;letter-spacing:.06em;text-transform:none}
.t-terminal .sf-label::before{content:"$ ";color:var(--accent)}
.t-terminal .hero{padding-top:clamp(48px,7vw,88px);padding-bottom:clamp(48px,6vw,84px)}
.t-terminal .dev-copy .hero-title{font-size:clamp(36px,5.6vw,76px);letter-spacing:-.03em}
.t-terminal .hero-intro{font-size:15.5px;max-width:46ch}
.t-terminal .sf-btn{font-family:var(--font-body);border-radius:4px;font-size:12.5px;padding:10px 16px}
.t-terminal .dev-stack li{font-family:var(--font-body);font-size:11px;border-radius:3px;padding:4px 8px;color:var(--muted)}
.t-terminal .dev-panel{border-radius:4px}
.t-terminal .dev-panel-label{font-family:var(--font-heading);letter-spacing:.08em}
.t-terminal .dev-item strong{font-family:var(--font-body);font-weight:600;font-size:14.5px}
.t-terminal .dev-card{border-radius:4px;padding:18px 20px}
.t-terminal .dev-card h3{font-size:19px;letter-spacing:-.01em}
.t-terminal .dev-card>p{font-size:12.5px;line-height:1.65}
.t-terminal .dev-card-metric{font-size:13px}
.t-terminal .skills-grid{border-radius:4px;overflow:hidden}
.t-terminal .skills-grid li{font-family:var(--font-body);font-size:13px;padding:14px 16px}
.t-terminal .exp-item{grid-template-columns:150px 1fr;padding:20px 0}
.t-terminal .exp-range{font-family:var(--font-heading);font-size:11px;letter-spacing:.02em}
.t-terminal .exp-main h3{font-size:18px}
.t-terminal .exp-company{color:var(--accent)}
.t-terminal .ach-list li{font-size:14px;padding:14px 0}
.t-terminal .ach-list li span{font-family:var(--font-heading);color:var(--accent)}
.t-terminal .about-photo{border-radius:4px;filter:grayscale(.25)}
.t-terminal .contact-split h2{font-size:clamp(24px,4vw,42px)}
.t-terminal .contact-email{font-family:var(--font-heading);font-size:16px}
.t-terminal .site-footer{font-family:var(--font-body);font-size:11.5px}
`,
}
