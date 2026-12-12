import type { PortfolioTemplate } from './types'

/**
 * Aperture — documentary photographer.
 * Full-bleed imagery, square corners, uppercase gallery labels, restrained type.
 */
export const aperture: PortfolioTemplate = {
  id: 'aperture',
  name: 'Aperture',
  professionId: 'photographer',
  description: 'A dark, full-bleed gallery where the photographs do the talking.',
  tagline: 'For photographers whose work deserves a gallery, not a grid.',
  tags: ['Photography', 'Dark', 'Image-led'],
  defaultPalette: 'noir',
  defaultFont: 'grotesk-caps',
  palettes: ['noir', 'ink', 'sand', 'porcelain'],
  fonts: ['grotesk-caps', 'grotesk', 'editorial', 'modern'],
  supportedSections: ['hero', 'gallery', 'projects', 'about', 'services', 'testimonials', 'contact'],
  defaultSections: ['hero', 'gallery', 'projects', 'about', 'services', 'contact'],
  layout: {
    hero: 'heroFullBleed',
    gallery: 'galleryMasonry',
    projects: 'projectsMasonry',
    about: 'aboutSide',
    services: 'servicesCards',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#08090a', surface: '#141416', text: '#f5f5f4', accent: '#e8e6e1' },
  css: () => `
.t-aperture{--radius:0px}
.t-aperture .site-nav{background:color-mix(in srgb,var(--bg) 82%,transparent);border-bottom-color:transparent}
.t-aperture .nav-brand{font-family:var(--font-body);font-weight:600;text-transform:uppercase;letter-spacing:.18em;font-size:12px}
.t-aperture .nav-mark{display:none}
.t-aperture .nav-links{text-transform:uppercase;letter-spacing:.14em;font-size:10.5px;gap:30px}
.t-aperture .nav-cta{text-transform:uppercase;letter-spacing:.14em;font-size:10.5px;border-radius:0;padding:9px 16px}
.t-aperture .hero--bleed{min-height:min(92vh,860px)}
.t-aperture .hero--bleed .hero-media{opacity:1;background:linear-gradient(0deg,var(--bg) 2%,rgba(0,0,0,.05) 55%,rgba(0,0,0,.35)),var(--hero-image) center/cover no-repeat}
.t-aperture .hero-title{text-transform:uppercase;font-size:clamp(40px,8.5vw,120px);letter-spacing:-.02em;max-width:14ch}
.t-aperture .hero .sf-eyebrow{color:color-mix(in srgb,var(--text) 70%,transparent)}
.t-aperture .hero-intro{color:color-mix(in srgb,var(--text) 72%,transparent);max-width:46ch}
.t-aperture .sf-btn{border-radius:0;text-transform:uppercase;letter-spacing:.12em;font-size:11px;padding:13px 22px}
.t-aperture .sf-label{display:flex;align-items:center;gap:14px;font-size:10px;letter-spacing:.22em}
.t-aperture .sf-label::after{content:"";height:1px;flex:1;background:var(--border)}
.t-aperture .work-cap h3{font-family:var(--font-body);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.14em}
.t-aperture .work-cap p{font-size:11px;text-transform:uppercase;letter-spacing:.1em}
.t-aperture .work{background:transparent}
.t-aperture .work--masonry .work-media{filter:saturate(.9) contrast(1.02)}
.t-aperture .work:hover .work-media{filter:saturate(1) contrast(1.05);transform:scale(1.015)}
.t-aperture .about-photo{border-radius:0;filter:grayscale(.15)}
.t-aperture .about-side-copy h2{font-family:var(--font-body);text-transform:uppercase;letter-spacing:.02em;font-weight:500}
.t-aperture .svc-card{border-radius:0;background:transparent;border-color:var(--border)}
.t-aperture .svc-card:hover{transform:none;background:var(--surface)}
.t-aperture .quote blockquote{font-family:var(--font-body);font-size:clamp(20px,3vw,30px);line-height:1.45;font-weight:400;text-transform:none;letter-spacing:0}
.t-aperture .contact-centered h2{text-transform:uppercase;font-size:clamp(34px,7vw,84px)}
.t-aperture .site-footer{border-top-color:var(--border)}
.t-aperture .sf-ph{background:linear-gradient(140deg,var(--surface-alt),var(--bg));color:color-mix(in srgb,var(--text) 25%,transparent)}
.t-aperture .footer-brand{font-family:var(--font-body);text-transform:uppercase;letter-spacing:.16em;font-size:11px}
`,
}
