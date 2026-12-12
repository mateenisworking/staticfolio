import type { PortfolioTemplate } from './types'

/**
 * Lumen — photographer.
 * Warm gallery-white canvas, serif display, images do nearly all the talking.
 */
export const lumen: PortfolioTemplate = {
  id: 'lumen',
  name: 'Lumen',
  professionId: 'photographer',
  description: 'A warm, image-first gallery layout with quiet serif captions.',
  tagline: 'For photographers whose prints should hang, not scroll.',
  tags: ['Photography', 'Light', 'Editorial'],
  defaultPalette: 'sand',
  defaultFont: 'editorial',
  palettes: ['sand', 'porcelain', 'rose', 'ink'],
  fonts: ['editorial', 'classic', 'grotesk', 'modern'],
  supportedSections: ['hero', 'gallery', 'projects', 'about', 'services', 'testimonials', 'contact'],
  defaultSections: ['hero', 'gallery', 'projects', 'about', 'services', 'testimonials', 'contact'],
  layout: {
    hero: 'heroGallery',
    gallery: 'galleryMasonry',
    projects: 'projectsEditorial',
    about: 'aboutProse',
    services: 'servicesCards',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#f2ece2', surface: '#faf6ee', text: '#221d16', accent: '#b4552d' },
  css: () => `
.t-lumen{--radius:0px}
.t-lumen .site-nav{background:color-mix(in srgb,var(--bg) 86%,transparent);border-bottom-color:transparent}
.t-lumen .nav-inner{height:70px}
.t-lumen .nav-brand{font-size:15px;font-weight:500;letter-spacing:0}
.t-lumen .nav-links{font-family:var(--font-heading);font-size:12px;letter-spacing:.02em;gap:26px}
.t-lumen .nav-cta{border-radius:0;padding:9px 18px;font-size:12px}
.t-lumen .hero{padding-top:clamp(40px,6vw,72px);padding-bottom:clamp(48px,7vw,96px)}
.t-lumen .gallery-hero{gap:clamp(20px,4vw,48px)}
.t-lumen .gallery-hero-copy .hero-title{font-size:clamp(44px,7vw,104px);line-height:.96;letter-spacing:-.02em}
.t-lumen .hero-intro{font-size:16px;max-width:38ch}
.t-lumen .sf-btn{border-radius:0;font-size:12.5px;padding:12px 20px}
.t-lumen .sf-label{font-family:var(--font-heading);font-size:13px;font-style:italic;font-weight:400;text-transform:none;letter-spacing:.02em;color:var(--accent)}
.t-lumen .sf-eyebrow{font-family:var(--font-heading);font-style:italic;text-transform:none;letter-spacing:.06em}
.t-lumen .gallery-masonry{gap:clamp(8px,1.6vw,14px)}
.t-lumen .gallery-item,.t-lumen .gallery-strip-item{border-radius:0}
.t-lumen .gallery-img{transition:filter .4s ease}
.t-lumen .gallery-item:hover .gallery-img{filter:brightness(1.05)}
.t-lumen .work-ed{gap:clamp(28px,5vw,64px) clamp(24px,4vw,48px)}
.t-lumen .work-ed-media{border-radius:0;aspect-ratio:5/4}
.t-lumen .work-ed-copy h3{font-size:clamp(24px,3.4vw,38px);font-weight:500}
.t-lumen .work-ed-copy>p:last-of-type{font-size:15px;line-height:1.7}
.t-lumen .about-prose{border-top:0;padding-top:0}
.t-lumen .about-prose-title{font-size:clamp(26px,3.6vw,40px);font-weight:500}
.t-lumen .about-prose-body{font-size:16px;line-height:1.8}
.t-lumen .svc-card{border-radius:0;background:transparent}
.t-lumen .svc-card:hover{transform:none;border-color:var(--text)}
.t-lumen .svc-card h3{font-family:var(--font-heading);font-weight:500;font-size:21px}
.t-lumen .quote blockquote{font-size:clamp(22px,3.2vw,34px);font-weight:400;line-height:1.35}
.t-lumen .contact-centered h2{font-size:clamp(40px,7vw,88px)}
.t-lumen .contact-email{font-family:var(--font-heading)}
.t-lumen .sf-ph{border-radius:0}
.t-lumen .site-footer{border-top:0;font-size:12px}
`,
}
