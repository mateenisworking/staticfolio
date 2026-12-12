import type { PortfolioTemplate } from './types'

/**
 * Motion — 3D / motion designer.
 * Cinema-dark canvas, oversized uppercase type, loud accent, kinetic rhythm.
 */
export const motion: PortfolioTemplate = {
  id: 'motion',
  name: 'Motion',
  professionId: 'motion-designer',
  description: 'Cinema-scale type and showreel-first pacing for 3D and motion work.',
  tagline: 'For motion designers who want the page to feel like a title sequence.',
  tags: ['Motion', '3D', 'Dark'],
  defaultPalette: 'ocean',
  defaultFont: 'grotesk',
  palettes: ['ocean', 'noir', 'ink', 'forest'],
  fonts: ['grotesk', 'grotesk-caps', 'modern', 'technical'],
  supportedSections: ['hero', 'showreel', 'videos', 'projects', 'about', 'skills', 'services', 'contact'],
  defaultSections: ['hero', 'showreel', 'videos', 'projects', 'about', 'skills', 'services', 'contact'],
  layout: {
    hero: 'heroCinema',
    showreel: 'showreelSplit',
    videos: 'videosRows',
    projects: 'projectsMasonry',
    about: 'aboutSide',
    skills: 'skillsInline',
    services: 'servicesCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#071018', surface: '#0d1a24', text: '#eef4f8', accent: '#38bdf8' },
  css: () => `
.t-motion{--radius:0px}
.t-motion .site-nav{background:color-mix(in srgb,var(--bg) 78%,transparent);border-bottom-color:color-mix(in srgb,var(--text) 8%,transparent)}
.t-motion .nav-inner{height:68px}
.t-motion .nav-brand{text-transform:uppercase;letter-spacing:.06em;font-size:14px;font-weight:600}
.t-motion .nav-links{text-transform:uppercase;letter-spacing:.12em;font-size:11.5px;gap:26px}
.t-motion .nav-cta{border-radius:0;text-transform:uppercase;letter-spacing:.1em;font-size:11px}
.t-motion .sf-eyebrow{color:var(--accent);letter-spacing:.28em;font-size:11px}
.t-motion .sf-label{display:flex;align-items:center;gap:14px;font-size:10.5px;letter-spacing:.26em}
.t-motion .sf-label::after{content:"";flex:1;height:1px;background:color-mix(in srgb,var(--text) 12%,transparent)}
.t-motion .sec{padding:clamp(64px,10vw,140px) 0}
.t-motion .hero{padding-top:clamp(40px,6vw,80px)}
.t-motion .cinema-head .hero-title{font-size:clamp(52px,10vw,152px);line-height:.88;text-transform:uppercase;letter-spacing:-.02em}
.t-motion .cinema-reel{border-radius:0;border:1px solid color-mix(in srgb,var(--text) 10%,transparent)}
.t-motion .cinema-reel img{opacity:.85}
.t-motion .sf-btn{border-radius:0;text-transform:uppercase;letter-spacing:.14em;font-size:11px;padding:13px 22px}
.t-motion .showreel-split-copy h2{font-size:clamp(30px,5vw,64px);text-transform:uppercase}
.t-motion .reel-frame{border-radius:0}
.t-motion .video-row{padding:18px 0}
.t-motion .video-row:hover{background:color-mix(in srgb,var(--accent) 7%,transparent)}
.t-motion .video-row-main h3{font-size:20px;text-transform:uppercase;letter-spacing:.01em}
.t-motion .video-row-thumb{border-radius:0}
.t-motion .work--masonry{border-radius:0}
.t-motion .work-cap h3{text-transform:uppercase;letter-spacing:.02em;font-size:16px}
.t-motion .work:hover .work-media{transform:scale(1.045)}
.t-motion .skills-inline li{font-size:clamp(22px,3.4vw,40px);text-transform:uppercase;border-bottom-color:color-mix(in srgb,var(--text) 15%,transparent)}
.t-motion .skills-inline li:hover{color:var(--accent)}
.t-motion .svc-card{border-radius:0;border-color:color-mix(in srgb,var(--text) 10%,transparent)}
.t-motion .svc-card:hover{border-color:var(--accent);transform:translateY(-4px)}
.t-motion .about-side-copy h2{font-size:clamp(30px,4.6vw,56px);text-transform:uppercase}
.t-motion .contact-split h2{font-size:clamp(34px,5.4vw,64px);text-transform:uppercase}
.t-motion .contact-email{font-size:clamp(16px,2.2vw,22px)}
`,
}

/**
 * Volume — 3D / motion designer, the quiet second direction.
 * Sculptural whitespace, soft shadows, large calm type on a light canvas.
 */
export const form3d: PortfolioTemplate = {
  id: 'form3d',
  name: 'Volume',
  professionId: 'motion-designer',
  description: 'A calm, sculptural gallery layout with room around every piece.',
  tagline: 'For 3D artists whose work should be seen like objects in a room.',
  tags: ['Motion', '3D', 'Light'],
  defaultPalette: 'porcelain',
  defaultFont: 'modern',
  palettes: ['porcelain', 'sand', 'rose', 'slate'],
  fonts: ['modern', 'editorial', 'grotesk'],
  supportedSections: ['hero', 'showreel', 'videos', 'projects', 'about', 'skills', 'services', 'contact'],
  defaultSections: ['hero', 'videos', 'projects', 'about', 'skills', 'services', 'contact'],
  layout: {
    hero: 'heroStatement',
    showreel: 'showreelSplit',
    videos: 'videosGrid',
    projects: 'projectsStaggered',
    about: 'aboutProse',
    services: 'servicesCards',
    skills: 'skillsGrid',
    contact: 'contactCentered',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#2f2ae4' },
  css: () => `
.t-form3d{--radius:18px}
.t-form3d .site-nav{background:color-mix(in srgb,var(--bg) 92%,transparent)}
.t-form3d .nav-inner{height:76px}
.t-form3d .nav-brand{font-size:14px;font-weight:500}
.t-form3d .nav-mark{border-radius:10px;width:30px;height:30px}
.t-form3d .nav-links{font-size:12.5px;gap:28px}
.t-form3d .hero{padding-top:clamp(72px,11vw,160px);padding-bottom:clamp(72px,10vw,140px)}
.t-form3d .hero--statement .hero-title{font-size:clamp(48px,9vw,128px);line-height:.98}
.t-form3d .hero--statement .hero-title em{color:var(--accent)}
.t-form3d .hero-statement-row{border-top:0;padding-top:0}
.t-form3d .hero-intro{font-size:clamp(17px,1.9vw,21px);max-width:40ch}
.t-form3d .sf-btn{border-radius:999px;padding:14px 26px;font-size:13.5px}
.t-form3d .sec{padding:clamp(72px,11vw,150px) 0}
.t-form3d .sf-label{font-size:11px;letter-spacing:.2em}
.t-form3d .work-stagger{gap:clamp(72px,12vw,180px)}
.t-form3d .work-block{gap:clamp(32px,6vw,80px)}
.t-form3d .work-block-media{border-radius:calc(var(--radius)*1.4);aspect-ratio:5/4;box-shadow:0 40px 90px -60px rgba(0,0,0,.35)}
.t-form3d .work-block-copy h3{font-size:clamp(28px,4.4vw,52px);letter-spacing:-.03em}
.t-form3d .work-block-copy>p:not(.sf-label){font-size:15.5px;line-height:1.7}
.t-form3d .video-card{border-radius:calc(var(--radius)*1.2);border:0;box-shadow:0 30px 70px -50px rgba(0,0,0,.3)}
.t-form3d .video-card:hover{transform:translateY(-5px)}
.t-form3d .about-prose{border-top:0;padding-top:0;gap:clamp(32px,7vw,96px)}
.t-form3d .about-prose-title{font-size:clamp(30px,4.6vw,56px)}
.t-form3d .about-prose-body{font-size:16.5px;line-height:1.8}
.t-form3d .skills-grid{border-radius:calc(var(--radius)*.9);border:0;background:transparent;gap:10px}
.t-form3d .skills-grid li{border:1px solid var(--border);border-radius:14px;padding:20px;background:var(--surface)}
.t-form3d .skills-grid li span{color:var(--accent)}
.t-form3d .svc-card{border-radius:calc(var(--radius)*1.1);border:0;background:var(--surface);box-shadow:0 24px 60px -48px rgba(0,0,0,.3)}
.t-form3d .svc-card:hover{transform:translateY(-6px)}
.t-form3d .contact-centered h2{font-size:clamp(44px,8vw,110px)}
.t-form3d .site-footer{border-top:0}
`,
}
