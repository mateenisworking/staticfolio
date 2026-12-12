import type { PortfolioTemplate } from './types'

/**
 * Atelier — brand & digital designer.
 * Editorial whitespace, hairline rules, serif display and offset imagery.
 */
export const atelier: PortfolioTemplate = {
  id: 'atelier',
  name: 'Atelier',
  professionId: 'graphic-designer',
  description: 'An editorial, gallery-quiet layout for identity and print work.',
  tagline: 'For graphic designers whose work needs room to breathe.',
  tags: ['Design', 'Editorial', 'Light'],
  defaultPalette: 'porcelain',
  defaultFont: 'editorial',
  palettes: ['porcelain', 'sand', 'rose', 'ink'],
  fonts: ['editorial', 'classic', 'modern', 'grotesk'],
  supportedSections: ['hero', 'projects', 'about', 'services', 'experience', 'testimonials', 'contact'],
  defaultSections: ['hero', 'projects', 'about', 'services', 'testimonials', 'contact'],
  layout: {
    hero: 'heroEditorial',
    projects: 'projectsEditorial',
    about: 'aboutProse',
    services: 'servicesCards',
    experience: 'experienceTimeline',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#2f2ae4' },
  css: () => `
.t-atelier .site-nav{border-bottom-color:var(--border);background:color-mix(in srgb,var(--bg) 92%,transparent)}
.t-atelier .nav-inner{height:76px}
.t-atelier .nav-brand{font-size:15px}
.t-atelier .nav-mark{background:transparent;color:var(--text);border:1px solid var(--border);width:26px;height:26px;font-family:var(--font-body);font-size:9.5px;letter-spacing:.04em}
.t-atelier .nav-links{font-size:12.5px;gap:28px}
.t-atelier .nav-cta{background:var(--text);color:var(--bg);border-color:var(--text);padding:9px 18px}
.t-atelier .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-atelier .hero{padding-top:clamp(64px,9vw,128px);padding-bottom:clamp(48px,7vw,88px)}
.t-atelier .hero-title{font-size:clamp(52px,11vw,150px);line-height:.92;font-weight:400}
.t-atelier .hero-intro{font-size:clamp(17px,2vw,22px);line-height:1.55;color:var(--text);max-width:40ch;margin-top:0}
.t-atelier .hero-editorial-meta{font-size:13px;color:var(--muted)}
.t-atelier .hero-editorial-meta a{color:var(--text)}
.t-atelier .hero-editorial-row{border-top:1px solid var(--border);padding-top:28px}
.t-atelier .hero .sf-eyebrow{color:var(--accent);letter-spacing:.2em}
.t-atelier .sf-label{font-size:10.5px;letter-spacing:.22em;color:var(--muted)}
.t-atelier .sf-btn{border-radius:0;padding:12px 24px;font-size:12.5px;letter-spacing:.02em}
.t-atelier .sf-btn--solid{background:var(--text);border-color:var(--text);color:var(--bg)}
.t-atelier .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-atelier .work-ed-media{border-radius:0;background:var(--surface-alt);aspect-ratio:5/4}
.t-atelier .work-ed-copy h3{font-weight:400;font-size:clamp(24px,3.2vw,36px)}
.t-atelier .work-ed-meta{color:var(--accent);font-size:10.5px}
.t-atelier .work-ed.is-offset{margin-top:clamp(32px,7vw,88px)}
.t-atelier .about-prose{border-top:1px solid var(--border)}
.t-atelier .about-prose-title{font-weight:400;font-size:clamp(26px,3.6vw,40px);font-style:italic}
.t-atelier .about-prose-body{font-size:16px;line-height:1.75}
.t-atelier .svc-card{border:0;border-top:1px solid var(--border);border-radius:0;background:transparent;padding:22px 0 26px}
.t-atelier .svc-card:hover{transform:none;border-top-color:var(--accent);background:transparent}
.t-atelier .svc-card h3{font-weight:400;font-size:22px}
.t-atelier .svc-num{color:var(--accent);font-family:var(--font-body)}
.t-atelier .quote blockquote{font-weight:400;font-size:clamp(26px,4vw,46px);line-height:1.25}
.t-atelier .quote blockquote::before{content:"“";display:block;color:var(--accent);font-size:64px;line-height:.6;margin-bottom:12px}
.t-atelier .contact-centered h2{font-weight:400;font-size:clamp(44px,9vw,110px)}
.t-atelier .contact-email{font-family:var(--font-heading);font-size:clamp(18px,2.6vw,28px)}
.t-atelier .site-footer{font-size:12px}
.t-atelier .footer-brand{font-family:var(--font-heading);font-size:15px}
`,
}
