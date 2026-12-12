import type { PortfolioTemplate } from './types'

/**
 * Form — graphic designer.
 * Print-calm gallery: hairline rules, mounted prints, catalogue numbering.
 */
export const form: PortfolioTemplate = {
  id: 'form',
  name: 'Form',
  professionId: 'graphic-designer',
  description: 'A print-calm grid with hairline rules and mounted plates.',
  tagline: 'For graphic designers who think in spreads and margins.',
  tags: ['Print', 'Quiet', 'Grid'],
  defaultPalette: 'porcelain',
  defaultFont: 'grotesk-caps',
  palettes: ['porcelain', 'sand', 'rose', 'ink'],
  fonts: ['grotesk-caps', 'editorial', 'classic', 'modern'],
  supportedSections: ['hero', 'projects', 'about', 'services', 'experience', 'testimonials', 'contact'],
  defaultSections: ['hero', 'projects', 'about', 'services', 'experience', 'testimonials', 'contact'],
  layout: {
    hero: 'heroEditorial',
    projects: 'projectsMasonry',
    about: 'aboutProse',
    services: 'servicesCards',
    experience: 'experienceTimeline',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#b4552d' },
  css: () => `
.t-form{--radius:0}
.t-form .wrap{max-width:1080px}
.t-form .sec{padding:clamp(72px,10vw,144px) 0}
.t-form .site-nav{background:color-mix(in srgb,var(--bg) 94%,transparent);border-bottom-color:var(--border)}
.t-form .nav-inner{height:80px}
.t-form .nav-brand{font-size:13px;letter-spacing:.06em}
.t-form .nav-mark{background:transparent;color:var(--text);border:1px solid var(--text);border-radius:0;width:26px;height:26px;font-size:8.5px}
.t-form .nav-links{font-size:11px;letter-spacing:.12em;gap:26px}
.t-form .nav-cta{border-radius:0;border-color:var(--text);padding:9px 18px}
.t-form .hero{padding-top:clamp(80px,11vw,160px);padding-bottom:clamp(56px,8vw,104px)}
.t-form .hero--editorial .hero-title{font-size:clamp(44px,9vw,120px);line-height:.92}
.t-form .hero-editorial-row{border-top:1px solid var(--border)}
.t-form .hero-intro{font-size:16.5px;max-width:44ch}
.t-form .sf-eyebrow{letter-spacing:.24em;font-size:10px}
.t-form .sf-label{font-size:10px;letter-spacing:.26em}
.t-form .sf-btn{border-radius:0;padding:13px 24px;font-size:12px;letter-spacing:.06em}
.t-form .sf-btn--solid{background:var(--text);border-color:var(--text);color:var(--bg)}
.t-form .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-form .work-masonry{counter-reset:fig;column-gap:clamp(20px,4vw,40px)}
.t-form .work--masonry{border:1px solid var(--border);padding:10px;background:var(--surface);border-radius:0;margin-bottom:clamp(20px,4vw,40px)}
.t-form .work-cap{display:block;padding:12px 2px 0}
.t-form .work-cap::before{counter-increment:fig;content:"Fig. " counter(fig,decimal-leading-zero);display:block;font-family:var(--font-body);font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
.t-form .work-cap h3{font-size:15px}
.t-form .about-prose{border-top:1px solid var(--border);padding-top:clamp(36px,6vw,64px)}
.t-form .about-prose-title{font-weight:500;font-size:clamp(28px,4.2vw,48px)}
.t-form .about-prose-body{font-size:16px;line-height:1.85}
.t-form .svc-card{border:0;border-top:1px solid var(--text);border-radius:0;background:transparent;padding:24px 0 4px}
.t-form .svc-card:hover{transform:none;border-top-color:var(--accent)}
.t-form .svc-num{color:var(--accent)}
.t-form .exp-item{border-bottom:1px solid var(--border)}
.t-form .exp-range{letter-spacing:.08em}
.t-form .quote{border-top:1px solid var(--text)}
.t-form .quote blockquote{font-weight:500;line-height:1.3}
.t-form .contact-centered h2{font-size:clamp(40px,8vw,96px)}
.t-form .contact-email{font-family:var(--font-heading)}
.t-form .site-footer{border-top-color:var(--text)}
`,
}
