import type { PortfolioTemplate } from './types'

/**
 * Independent — freelancer / multidisciplinary creative.
 * Warm sand canvas, serif display, hairline rules, offer first.
 */
export const independent: PortfolioTemplate = {
  id: 'independent',
  name: 'Independent',
  professionId: 'freelancer',
  description: 'A warm, editorial layout that leads with your offer.',
  tagline: 'For freelancers who sell a service, not just a portfolio.',
  tags: ['Freelance', 'Editorial', 'Warm'],
  defaultPalette: 'sand',
  defaultFont: 'editorial',
  palettes: ['sand', 'porcelain', 'rose', 'ink'],
  fonts: ['editorial', 'classic', 'grotesk', 'modern'],
  supportedSections: ['hero', 'services', 'projects', 'about', 'skills', 'testimonials', 'experience', 'contact'],
  defaultSections: ['hero', 'services', 'projects', 'about', 'skills', 'testimonials', 'experience', 'contact'],
  layout: {
    hero: 'heroStatement',
    services: 'servicesCards',
    projects: 'projectsStaggered',
    about: 'aboutProse',
    skills: 'skillsInline',
    testimonials: 'testimonialsCards',
    experience: 'experienceTimeline',
    contact: 'contactCentered',
  },
  preview: { bg: '#f2ece2', surface: '#faf6ee', text: '#221d16', accent: '#b4552d' },
  css: () => `
.t-independent{--radius:2px}
.t-independent .site-nav{background:color-mix(in srgb,var(--bg) 90%,transparent)}
.t-independent .nav-inner{height:76px}
.t-independent .nav-brand{font-size:16px;letter-spacing:-.01em}
.t-independent .nav-mark{border-radius:50%;background:transparent;border:1px solid var(--text);color:var(--text)}
.t-independent .nav-links{font-size:12.5px;gap:26px}
.t-independent .nav-cta{border-radius:0;padding:10px 18px}
.t-independent .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-independent .hero{padding-top:clamp(64px,9vw,128px)}
.t-independent .hero-title{font-size:clamp(42px,8vw,104px);line-height:1;letter-spacing:-.025em}
.t-independent .hero-title em{font-style:italic;color:var(--accent)}
.t-independent .hero-statement-row{border-top:1px solid var(--text);margin-top:clamp(28px,4vw,44px);padding-top:24px}
.t-independent .hero-intro{font-size:clamp(15px,1.6vw,18px);max-width:46ch}
.t-independent .sf-btn{border-radius:0;padding:13px 24px;font-size:13.5px}
.t-independent .sf-btn--solid{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-independent .sf-btn--solid:hover{background:var(--text);border-color:var(--text);color:var(--bg)}
.t-independent .sf-label{color:var(--accent);letter-spacing:.18em}
.t-independent .svc-card{border-radius:0;border-top:2px solid var(--text);border-left:0;border-right:0;border-bottom:0;background:transparent;padding:24px 0}
.t-independent .svc-card:hover{transform:none;border-top-color:var(--accent)}
.t-independent .svc-num{font-family:var(--font-body);font-size:10.5px}
.t-independent .work-block-copy h3{font-size:clamp(26px,3.8vw,42px)}
.t-independent .work-block-copy>p:not(.sf-label){font-size:15.5px}
.t-independent .sf-card-cta{border-bottom-color:var(--text)}
.t-independent .about-prose{border-top:1px solid var(--text)}
.t-independent .about-prose-body{font-size:16.5px}
.t-independent .skills-inline li{font-size:clamp(17px,2.2vw,24px);font-style:italic}
.t-independent .exp-list{border-top:1px solid var(--border)}
.t-independent .exp-item{grid-template-columns:160px 1fr}
.t-independent .exp-company{color:var(--accent)}
.t-independent .tst-card{border-radius:0;background:transparent;border:0;border-top:1px solid var(--border);padding:24px 0}
.t-independent .tst-card blockquote{font-style:italic;font-size:17px}
.t-independent .contact-centered h2{font-size:clamp(40px,8vw,92px);font-style:italic}
.t-independent .contact-email{font-style:italic}
.t-independent .site-footer{border-top:2px solid var(--text)}
`,
}
