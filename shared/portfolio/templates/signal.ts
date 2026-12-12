import type { PortfolioTemplate } from './types'

/**
 * Signal — software engineer.
 * Precise grid, mono accents, numbered lists, light technical surface.
 */
export const signal: PortfolioTemplate = {
  id: 'signal',
  name: 'Signal',
  professionId: 'developer',
  description: 'A precise, technical layout built around shipped projects.',
  tagline: 'For developers who let the work and the code speak.',
  tags: ['Developer', 'Light', 'Structured'],
  defaultPalette: 'slate',
  defaultFont: 'technical',
  palettes: ['slate', 'porcelain', 'ink', 'forest'],
  fonts: ['technical', 'modern', 'grotesk'],
  supportedSections: ['hero', 'projects', 'about', 'skills', 'experience', 'education', 'achievements', 'contact'],
  defaultSections: ['hero', 'projects', 'about', 'skills', 'experience', 'contact'],
  layout: {
    hero: 'heroDeveloper',
    projects: 'projectsDev',
    achievements: 'achievementsList',
    about: 'aboutProse',
    skills: 'skillsGrid',
    experience: 'experienceTimeline',
    education: 'educationList',
    testimonials: 'testimonialsCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#f4f6f8', surface: '#ffffff', text: '#12171d', accent: '#1f6feb' },
  css: () => `
.t-signal .site-nav{height:auto}
.t-signal .nav-inner{height:64px;border-bottom:1px solid var(--border)}
.t-signal .nav-brand{font-family:var(--font-body);font-weight:600;font-size:13.5px;letter-spacing:-.01em}
.t-signal .nav-mark{border-radius:6px;font-family:var(--font-body)}
.t-signal .nav-links{font-size:12.5px;gap:22px}
.t-signal .nav-cta{font-family:var(--font-body);border-radius:6px;font-size:12px}
.t-signal .hero{padding-top:clamp(56px,7vw,92px)}
.t-signal .hero-title{font-size:clamp(34px,5.6vw,64px);letter-spacing:-.03em;line-height:1.02}
.t-signal .hero-role{font-size:13px;color:var(--accent);letter-spacing:.02em;margin-top:10px}
.t-signal .hero-intro{font-size:16px;max-width:48ch;margin-top:18px}
.t-signal .dev-panel{border-radius:10px;background:var(--surface-2,var(--surface));box-shadow:0 20px 50px -42px rgba(0,0,0,.4)}
.t-signal .dev-stack li{border-radius:6px;font-family:var(--font-body)}
.t-signal .dev-item strong{font-family:var(--font-body);font-size:15px}
.t-signal .hero-stats dd{font-family:var(--font-body);font-size:16px;font-weight:600;margin-top:2px}
.t-signal .sf-btn{border-radius:6px;font-size:13px;padding:10px 18px}
.t-signal .sf-label{font-family:var(--font-body);display:flex;align-items:center;gap:10px;margin-bottom:18px}
.t-signal .sf-label::before{content:"";width:14px;height:1px;background:var(--accent)}
.t-signal .sec--work{padding-top:clamp(40px,6vw,72px)}
.t-signal .work--row{grid-template-columns:44px 1fr auto 24px;padding:22px 0}
.t-signal .work-num{font-family:var(--font-body);color:var(--accent)}
.t-signal .work-row-main h3{font-size:clamp(18px,2.2vw,24px);letter-spacing:-.015em}
.t-signal .work-row-main p{font-family:var(--font-body);font-size:13px}
.t-signal .work-row-meta{font-family:var(--font-body);font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.t-signal .work--row:hover{padding-left:0;background:color-mix(in srgb,var(--accent) 4%,transparent)}
.t-signal .about-prose{border-top:1px solid var(--border);padding-top:26px}
.t-signal .about-prose-title{font-size:clamp(24px,3vw,34px)}
.t-signal .about-prose-body{font-size:15px}
.t-signal .skills-grid{border-radius:8px;overflow:hidden}
.t-signal .skills-grid li{background:var(--surface);font-family:var(--font-body);font-size:13px}
.t-signal .exp-item,.t-signal .edu-item{grid-template-columns:150px 1fr}
.t-signal .exp-range{font-family:var(--font-body);font-size:11.5px;letter-spacing:.04em}
.t-signal .exp-main h3{font-size:19px}
.t-signal .exp-company{color:var(--accent);font-size:13px}
.t-signal .contact-split h2{font-size:clamp(28px,4vw,44px)}
.t-signal .contact-email{font-size:clamp(15px,2vw,20px)}
.t-signal .site-footer{font-family:var(--font-body)}
`,
}
