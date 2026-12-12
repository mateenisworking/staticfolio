import type { PortfolioTemplate } from './types'

/**
 * Reel — video editor / colourist.
 * Cinematic dark canvas, letterboxed frames, uppercase micro-labels.
 */
export const reel: PortfolioTemplate = {
  id: 'reel',
  name: 'Cinema',
  professionId: 'video-editor',
  description: 'A showreel-first, cinematic layout for editors and colourists.',
  tagline: 'For video editors whose reel should open the conversation.',
  tags: ['Video', 'Dark', 'Cinematic'],
  defaultPalette: 'noir',
  defaultFont: 'grotesk',
  palettes: ['noir', 'ocean', 'ink', 'forest'],
  fonts: ['grotesk', 'grotesk-caps', 'modern', 'technical'],
  supportedSections: ['hero', 'showreel', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
  defaultSections: ['hero', 'showreel', 'projects', 'about', 'services', 'contact'],
  layout: {
    hero: 'heroShowreel',
    showreel: 'showreelCinema',
    projects: 'projectsRows',
    skills: 'skillsInline',
    about: 'aboutSide',
    services: 'servicesCards',
    testimonials: 'testimonialsCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#08090a', surface: '#101214', text: '#f5f5f4', accent: '#e8e6e1' },
  css: () => `
.t-reel{--radius:2px}
.t-reel body{background:var(--bg)}
.t-reel .site-nav{background:rgba(8,9,10,.55);backdrop-filter:blur(14px);border-bottom-color:rgba(255,255,255,.08)}
.t-reel .nav-inner{height:72px}
.t-reel .nav-brand{text-transform:uppercase;letter-spacing:.16em;font-size:11.5px;font-family:var(--font-body);font-weight:500}
.t-reel .nav-mark{background:transparent;border:1px solid rgba(255,255,255,.25);color:var(--text);width:26px;height:26px;font-size:9px}
.t-reel .nav-links{text-transform:uppercase;letter-spacing:.14em;font-size:10px;gap:28px}
.t-reel .nav-cta{border-radius:0;text-transform:uppercase;letter-spacing:.14em;font-size:10px;border-color:rgba(255,255,255,.25)}
.t-reel .hero{padding-top:clamp(48px,7vw,96px)}
.t-reel .hero-title{text-transform:uppercase;font-size:clamp(38px,7vw,84px);line-height:.95}
.t-reel .hero-intro{color:rgba(255,255,255,.62);font-size:15.5px}
.t-reel .sf-eyebrow{color:var(--accent);letter-spacing:.24em;font-size:10px}
.t-reel .reel-frame{box-shadow:0 40px 120px rgba(0,0,0,.55)}
.t-reel .reel-play span{border-radius:0;text-transform:uppercase;letter-spacing:.18em;font-size:10.5px}
.t-reel .sf-label{display:flex;align-items:center;gap:12px;text-transform:uppercase;letter-spacing:.22em;font-size:10px;color:rgba(255,255,255,.5)}
.t-reel .sf-label::after{content:"";height:1px;flex:1;background:rgba(255,255,255,.12)}
.t-reel .work--wide{border-radius:2px}
.t-reel .work-wide-cap{padding:clamp(18px,3vw,30px);background:linear-gradient(0deg,rgba(0,0,0,.8),transparent 70%)}
.t-reel .work-wide-cap h3{text-transform:uppercase;letter-spacing:.02em;font-size:clamp(17px,2.4vw,26px)}
.t-reel .work-num{color:rgba(255,255,255,.6)}
.t-reel .work:hover .work-media{transform:scale(1.02)}
.t-reel .about-photo{border-radius:2px;filter:grayscale(.2)}
.t-reel .about-side-copy h2{text-transform:uppercase;font-size:clamp(26px,3.6vw,40px);letter-spacing:.01em}
.t-reel .svc-card{background:rgba(255,255,255,.02);border-color:rgba(255,255,255,.1);border-radius:2px}
.t-reel .svc-card:hover{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.25)}
.t-reel .svc-num{color:var(--accent)}
.t-reel .tst-card{background:rgba(255,255,255,.02);border-color:rgba(255,255,255,.1);border-radius:2px}
.t-reel .sf-btn{border-radius:0;text-transform:uppercase;letter-spacing:.12em;font-size:10.5px}
.t-reel .sf-btn--solid{background:var(--text);color:var(--bg);border-color:var(--text)}
.t-reel .contact-split h2{text-transform:uppercase;font-size:clamp(26px,4.4vw,48px)}
.t-reel .contact-email{font-size:clamp(16px,2.2vw,22px)}
.t-reel .site-footer{border-top-color:rgba(255,255,255,.1);text-transform:uppercase;letter-spacing:.1em;font-size:10px}
.t-reel .footer-brand{text-transform:uppercase;letter-spacing:.16em;font-size:11px;font-family:var(--font-body)}
`,
}
