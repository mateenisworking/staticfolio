import type { PortfolioTemplate } from './types'

/**
 * Folio — quiet personal portfolio.
 * Centered typography, generous whitespace, almost no chrome.
 */
export const folio: PortfolioTemplate = {
  id: 'folio',
  name: 'Folio',
  professionId: 'ui-ux-designer',
  description: 'A calm, typographic product portfolio with case studies that read.',
  tagline: 'For product designers whose thinking is the work.',
  tags: ['UI/UX', 'Minimal', 'Light'],
  defaultPalette: 'porcelain',
  defaultFont: 'modern',
  palettes: ['porcelain', 'slate', 'sand', 'ink'],
  fonts: ['modern', 'editorial', 'grotesk', 'classic'],
  supportedSections: ['hero', 'projects', 'about', 'process', 'experience', 'education', 'skills', 'testimonials', 'contact'],
  defaultSections: ['hero', 'projects', 'about', 'skills', 'experience', 'contact'],
  layout: {
    hero: 'heroMinimal',
    projects: 'projectsStaggered',
    about: 'aboutProse',
    process: 'processSteps',
    experience: 'experienceTimeline',
    education: 'educationList',
    skills: 'skillsInline',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#2f2ae4' },
  css: () => `
.t-folio{--radius:6px}
.t-folio .site-nav{background:transparent;border-bottom:1px solid var(--border);backdrop-filter:none}
.t-folio .nav-inner{height:72px}
.t-folio .nav-brand{font-family:var(--font-body);font-size:13px;font-weight:500;letter-spacing:.01em}
.t-folio .nav-mark{background:transparent;color:var(--text);border:1px solid var(--border);width:26px;height:26px;font-size:9px}
.t-folio .nav-links{font-size:12.5px;gap:24px}
.t-folio .nav-cta{border:0;padding:0;font-size:12.5px;color:var(--muted)}
.t-folio .nav-cta:hover{background:transparent;color:var(--text)}
.t-folio .hero{padding-top:clamp(72px,11vw,150px);padding-bottom:clamp(56px,8vw,96px)}
.t-folio .hero-title{font-size:clamp(34px,5.4vw,60px);letter-spacing:-.035em;margin-top:20px}
.t-folio .hero-intro{font-size:clamp(16px,1.7vw,18.5px);max-width:44ch;line-height:1.7}
.t-folio .hero .sf-socials{margin-top:24px;font-size:12.5px}
.t-folio .sf-eyebrow{font-size:10.5px;letter-spacing:.2em}
.t-folio .sf-label{font-size:10px;letter-spacing:.2em;margin-bottom:20px}
.t-folio .sec{padding:clamp(44px,6vw,76px) 0;border-top:1px solid var(--border)}
.t-folio .hero{border-top:0}
.t-folio .work-block{grid-template-columns:1fr 1fr;gap:clamp(20px,4vw,44px);align-items:start}
.t-folio .work-block-media{aspect-ratio:4/3;background:var(--surface-alt)}
.t-folio .work-block-copy h3{font-size:clamp(18px,2.2vw,24px);letter-spacing:-.02em}
.t-folio .work-block-copy>p:not(.sf-label){font-size:14px;line-height:1.65}
.t-folio .work-block-copy .sf-label{font-size:10px;margin-bottom:10px}
.t-folio .work-stagger{gap:clamp(36px,5vw,60px)}
.t-folio .about-prose{grid-template-columns:1fr;border-top:0;padding-top:0;gap:14px}
.t-folio .about-prose-title{font-size:clamp(20px,2.4vw,26px);font-weight:500}
.t-folio .about-prose-body{font-size:15.5px;line-height:1.75;max-width:62ch}
.t-folio .exp-item,.t-folio .edu-item{grid-template-columns:130px 1fr;padding:16px 0;border-bottom:1px solid var(--border)}
.t-folio .exp-item:last-child,.t-folio .edu-item:last-child{border-bottom:0}
.t-folio .exp-main h3,.t-folio .edu-item h3{font-size:16px;font-weight:500;letter-spacing:-.01em}
.t-folio .exp-range{font-size:11.5px}
.t-folio .skills-inline{gap:6px 18px}
.t-folio .skills-inline li{font-family:var(--font-body);font-size:13.5px;border-bottom:1px solid var(--border);padding-bottom:3px}
.t-folio .contact-centered{text-align:left;padding:0}
.t-folio .contact-centered h2{font-size:clamp(28px,4vw,44px);text-align:left;margin-bottom:24px}
.t-folio .contact-centered .sf-socials{justify-content:flex-start}
.t-folio .contact-email{font-size:15px}
.t-folio .site-footer{border-top:1px solid var(--border);padding:24px 0;font-size:11.5px}
.t-folio .footer-brand{font-family:var(--font-body);font-size:12.5px}
`,
}
