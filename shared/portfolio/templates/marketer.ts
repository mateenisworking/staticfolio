import type { PortfolioTemplate } from './types'

/**
 * Growth — digital marketer.
 * Slate dashboard restraint: hairline grids, oversized metrics, tight rows
 * and nothing on the page that does not earn its place.
 */
export const growth: PortfolioTemplate = {
  id: 'growth',
  name: 'Growth',
  professionId: 'digital-marketer',
  description: 'A data-dashboard layout for full-funnel growth marketers.',
  tagline: 'For marketers whose case studies read like dashboards.',
  tags: ['Marketing', 'Data', 'Clean'],
  defaultPalette: 'slate',
  defaultFont: 'modern',
  palettes: ['slate', 'porcelain', 'ink', 'ocean'],
  fonts: ['modern', 'grotesk', 'technical'],
  supportedSections: ['hero', 'campaigns', 'services', 'skills', 'experience', 'testimonials', 'contact'],
  defaultSections: ['hero', 'campaigns', 'services', 'skills', 'experience', 'testimonials', 'contact'],
  layout: {
    hero: 'heroCampaign',
    campaigns: 'campaignsList',
    services: 'servicesCards',
    skills: 'skillsGrid',
    experience: 'experienceTimeline',
    testimonials: 'testimonialsCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#f4f6f8', surface: '#ffffff', text: '#12171d', accent: '#1f6feb' },
  css: () => `
.t-growth{--radius:6px}
.t-growth .site-nav{background:color-mix(in srgb,var(--bg) 92%,transparent);border-bottom-color:var(--border)}
.t-growth .nav-inner{height:64px}
.t-growth .nav-brand{font-size:14px;font-weight:600}
.t-growth .nav-mark{border-radius:6px}
.t-growth .nav-links{font-size:12px;gap:26px}
.t-growth .nav-cta{border-radius:6px;padding:8px 15px;font-size:12px}
.t-growth .hero{padding-top:clamp(56px,8vw,104px);padding-bottom:clamp(48px,6vw,80px)}
.t-growth .hero-title{font-size:clamp(40px,7.6vw,100px);letter-spacing:-.04em;line-height:.98}
.t-growth .hero-intro{font-size:clamp(15px,1.7vw,18px);max-width:48ch}
.t-growth .campaign-hero-row{border-top:2px solid var(--text);padding-top:20px}
.t-growth .campaign-stats{gap:20px}
.t-growth .campaign-stats dd{color:var(--text)}
.t-growth .sf-label{font-size:10.5px;letter-spacing:.14em}
.t-growth .sf-btn{border-radius:6px;padding:12px 20px;font-size:13px;font-weight:500}
.t-growth .sf-btn--solid{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-growth .campaign-rows{border-top-color:var(--border)}
.t-growth .campaign-row{grid-template-columns:160px 1fr 1fr 24px;padding:22px 0}
.t-growth .campaign-row:hover{background:color-mix(in srgb,var(--surface-alt) 55%,transparent)}
.t-growth .campaign-row-metric{font-size:clamp(28px,3.4vw,42px);letter-spacing:-.02em;color:var(--text);padding-bottom:4px;border-bottom:4px solid var(--accent)}
.t-growth .campaign-row:hover .campaign-row-metric{color:var(--accent)}
.t-growth .skills-grid{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.t-growth .skills-grid li{padding:22px}
.t-growth .skills-grid li span{color:var(--accent)}
.t-growth .exp-list{border-top-color:var(--border)}
.t-growth .exp-item{padding:26px 0}
.t-growth .exp-main h3{font-size:19px}
.t-growth .svc-card:hover{transform:none;border-color:var(--accent)}
.t-growth .tst-card{border-radius:6px}
.t-growth .contact-split{border-top:2px solid var(--text)}
.t-growth .contact-split h2{font-size:clamp(32px,5.4vw,64px);letter-spacing:-.04em}
.t-growth .contact-email{font-family:var(--font-heading)}
`,
}

/**
 * Proof — digital marketer.
 * Warm, case-study editorial: generous whitespace, serif italics on the
 * numbers, and reading-first typography for long-form results.
 */
export const proof: PortfolioTemplate = {
  id: 'proof',
  name: 'Proof',
  professionId: 'digital-marketer',
  description: 'A warm, case-study editorial layout built on evidence.',
  tagline: 'For marketers who explain the work before showing the number.',
  tags: ['Marketing', 'Warm', 'Editorial'],
  defaultPalette: 'sand',
  defaultFont: 'classic',
  palettes: ['sand', 'forest', 'porcelain', 'ink'],
  fonts: ['classic', 'editorial', 'grotesk'],
  supportedSections: ['hero', 'campaigns', 'projects', 'about', 'services', 'achievements', 'contact'],
  defaultSections: ['hero', 'campaigns', 'projects', 'about', 'services', 'achievements', 'contact'],
  layout: {
    hero: 'heroStatement',
    campaigns: 'campaignsCards',
    projects: 'projectsCases',
    about: 'aboutProse',
    services: 'servicesCards',
    achievements: 'achievementsList',
    contact: 'contactCentered',
  },
  preview: { bg: '#f2ece2', surface: '#faf6ee', text: '#221d16', accent: '#b4552d' },
  css: () => `
.t-proof{--radius:2px}
.t-proof .sec{padding:clamp(68px,9vw,132px) 0}
.t-proof .site-nav{background:transparent;border-bottom-color:transparent}
.t-proof .nav-inner{height:84px}
.t-proof .nav-brand{font-family:var(--font-heading);font-weight:400;font-size:17px}
.t-proof .nav-mark{background:transparent;border:1px solid var(--border);color:var(--text)}
.t-proof .nav-links{font-size:12px;letter-spacing:.03em}
.t-proof .nav-cta{border-radius:0;background:var(--text);color:var(--bg);border-color:var(--text)}
.t-proof .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-proof .hero{padding-top:clamp(80px,11vw,152px)}
.t-proof .hero-title{font-size:clamp(42px,7.8vw,108px);font-weight:400;line-height:1.02}
.t-proof .hero-title em{font-style:italic;color:var(--accent)}
.t-proof .hero-statement-row{border-top-color:var(--border)}
.t-proof .hero-intro{font-size:clamp(16px,1.9vw,20px);max-width:46ch}
.t-proof .sf-label{letter-spacing:.2em;color:var(--muted)}
.t-proof .sf-btn{border-radius:0;padding:13px 26px}
.t-proof .sf-btn--solid{background:var(--text);border-color:var(--text);color:var(--bg)}
.t-proof .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-proof .campaign-grid{grid-template-columns:1fr}
.t-proof .campaign-card{border-radius:0;background:transparent;border:0;border-top:1px solid var(--border);padding:30px 0 6px}
.t-proof .campaign-card:hover{transform:none;border-top-color:var(--accent)}
.t-proof .campaign-metric{font-style:italic;font-size:clamp(28px,3.4vw,40px)}
.t-proof .case-copy h3{font-weight:400}
.t-proof .case-metric{font-style:italic;font-weight:400}
.t-proof .about-prose{border-top-color:var(--border)}
.t-proof .about-prose-title{font-style:italic;font-weight:400}
.t-proof .about-prose-body p:first-child::first-letter{font-family:var(--font-heading);font-size:3.4em;float:left;line-height:.82;padding-right:12px;color:var(--accent)}
.t-proof .ach-list li{padding:20px 0;font-size:15.5px}
.t-proof .contact-centered h2{font-weight:400;line-height:1.02}
.t-proof .contact-email{font-family:var(--font-heading);font-size:clamp(18px,2.6vw,28px)}
`,
}
