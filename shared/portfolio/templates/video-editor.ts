import type { PortfolioTemplate } from './types'

/**
 * Frame — video editor / post-production.
 * Full-width reel, rec-light micro-labels, huge uppercase display type.
 */
export const frame: PortfolioTemplate = {
  id: 'frame',
  name: 'Frame',
  professionId: 'video-editor',
  description: 'A dark, full-width reel with poster-first film cards.',
  tagline: 'For editors whose work should play edge to edge.',
  tags: ['Video', 'Dark', 'Wide'],
  defaultPalette: 'ink',
  defaultFont: 'grotesk-caps',
  palettes: ['ink', 'noir', 'ocean', 'forest'],
  fonts: ['grotesk-caps', 'grotesk', 'modern', 'technical'],
  supportedSections: ['hero', 'showreel', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
  defaultSections: ['hero', 'showreel', 'projects', 'about', 'services', 'skills', 'contact'],
  layout: {
    hero: 'heroCinema',
    showreel: 'showreelCinema',
    projects: 'projectsFilms',
    about: 'aboutSide',
    services: 'servicesCards',
    skills: 'skillsInline',
    testimonials: 'testimonialsCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#0c0c0e', surface: '#141417', text: '#f4f3ef', accent: '#c7f464' },
  css: () => `
.t-frame{--radius:0}
.t-frame .wrap{max-width:1260px}
.t-frame .site-nav{background:rgba(12,12,14,.72);backdrop-filter:blur(16px);border-bottom-color:rgba(255,255,255,.07)}
.t-frame .nav-inner{height:64px}
.t-frame .nav-brand{text-transform:uppercase;letter-spacing:.2em;font-size:11px;font-family:var(--font-body);font-weight:600}
.t-frame .nav-mark{background:var(--accent);color:var(--accent-text);border-radius:0;width:24px;height:24px;font-size:8px}
.t-frame .nav-links{text-transform:uppercase;letter-spacing:.18em;font-size:9.5px;gap:24px}
.t-frame .nav-cta{border-radius:0;background:var(--accent);color:var(--accent-text);border-color:var(--accent);text-transform:uppercase;letter-spacing:.18em;font-size:9.5px;padding:9px 16px}
.t-frame .hero{padding-top:clamp(40px,6vw,88px)}
.t-frame .cinema-head .hero-title{font-size:clamp(52px,11vw,150px);line-height:.88}
.t-frame .hero-intro{color:rgba(255,255,255,.6);max-width:36ch}
.t-frame .sf-eyebrow{color:var(--accent);letter-spacing:.3em;font-size:10px}
.t-frame .cinema-reel{border-radius:0;aspect-ratio:16/6.8;box-shadow:0 50px 140px rgba(0,0,0,.6)}
.t-frame .cinema-credits{letter-spacing:.24em;font-size:9.5px}
.t-frame .sf-label{text-transform:uppercase;letter-spacing:.28em;font-size:9.5px;color:rgba(255,255,255,.45);margin-bottom:clamp(24px,3vw,36px)}
.t-frame .sf-label::before{content:"●";color:var(--accent);font-size:8px;margin-right:10px;vertical-align:2px}
.t-frame .showreel-title{text-transform:uppercase}
.t-frame .reel-frame--wide{border-radius:0;box-shadow:0 40px 120px rgba(0,0,0,.55)}
.t-frame .reel-play span{border-radius:0;background:var(--accent);color:var(--accent-text);border-color:var(--accent);text-transform:uppercase;letter-spacing:.2em;font-size:10px}
.t-frame .film-grid{gap:clamp(14px,2vw,24px)}
.t-frame .film-media{border-radius:0;box-shadow:0 24px 60px rgba(0,0,0,.45)}
.t-frame .film-card:hover .film-media img{transform:scale(1.04)}
.t-frame .film-cap{border-top:1px solid rgba(255,255,255,.08);padding-top:10px}
.t-frame .film-cap h3{font-size:17px}
.t-frame .film-cap p{text-transform:uppercase;letter-spacing:.14em;font-size:9.5px}
.t-frame .skills-inline{gap:8px 10px}
.t-frame .skills-inline li{border:1px solid rgba(255,255,255,.14);border-bottom:0;border-radius:0;padding:7px 14px;font-family:var(--font-body);font-size:10.5px;letter-spacing:.18em;text-transform:uppercase}
.t-frame .about-side-media{border-left:2px solid var(--accent);padding-left:16px}
.t-frame .about-photo{border-radius:0;filter:grayscale(1) contrast(1.05)}
.t-frame .about-side-copy h2{font-size:clamp(28px,4.2vw,52px)}
.t-frame .svc-card{border-radius:0;background:transparent;border-color:rgba(255,255,255,.08)}
.t-frame .svc-card:hover{transform:none;border-color:var(--accent)}
.t-frame .tst-card{border-radius:0;background:transparent;border-color:rgba(255,255,255,.08)}
.t-frame .sf-btn{border-radius:0;text-transform:uppercase;letter-spacing:.16em;font-size:10px}
.t-frame .sf-btn--solid{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
.t-frame .contact-split h2{font-size:clamp(26px,4.4vw,54px)}
.t-frame .contact-email{color:var(--accent)}
.t-frame .site-footer{border-top-color:rgba(255,255,255,.08)}
.t-frame .footer-brand{text-transform:uppercase;letter-spacing:.2em;font-family:var(--font-body);font-size:10.5px}
`,
}
