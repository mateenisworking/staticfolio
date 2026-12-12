import type { PortfolioTemplate } from './types'

/**
 * Pulse — social media manager.
 * Bright, energetic light canvas with a saturated accent, rounded metric-led
 * cards and confident uppercase labels.
 */
export const pulse: PortfolioTemplate = {
  id: 'pulse',
  name: 'Pulse',
  professionId: 'social-media-manager',
  description: 'A bright, metric-led layout for social media managers.',
  tagline: 'For social managers whose results deserve the spotlight.',
  tags: ['Social', 'Bright', 'Bold'],
  defaultPalette: 'rose',
  defaultFont: 'grotesk-caps',
  palettes: ['rose', 'porcelain', 'sand', 'ink'],
  fonts: ['grotesk-caps', 'grotesk', 'modern'],
  supportedSections: ['hero', 'campaigns', 'services', 'process', 'testimonials', 'skills', 'contact'],
  defaultSections: ['hero', 'campaigns', 'services', 'process', 'testimonials', 'skills', 'contact'],
  layout: {
    hero: 'heroCampaign',
    campaigns: 'campaignsCards',
    services: 'servicesCards',
    process: 'processSteps',
    testimonials: 'testimonialsCards',
    skills: 'skillsInline',
    contact: 'contactSplit',
  },
  preview: { bg: '#fbf4f3', surface: '#fffdfc', text: '#1e1414', accent: '#c2185b' },
  css: () => `
.t-pulse{--radius:18px}
.t-pulse .site-nav{background:color-mix(in srgb,var(--bg) 90%,transparent);border-bottom-color:transparent}
.t-pulse .nav-inner{height:72px}
.t-pulse .nav-brand{text-transform:uppercase;letter-spacing:.08em;font-size:13px;font-weight:700}
.t-pulse .nav-mark{border-radius:10px;width:30px;height:30px}
.t-pulse .nav-links{gap:22px;font-size:12.5px;font-weight:500}
.t-pulse .nav-cta{background:var(--text);color:var(--bg);border-color:var(--text);font-weight:600}
.t-pulse .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-pulse .hero{padding-top:clamp(64px,9vw,124px)}
.t-pulse .hero-title{font-size:clamp(48px,9.4vw,132px);line-height:.94;letter-spacing:-.03em}
.t-pulse .hero-intro{font-size:clamp(16px,1.8vw,20px)}
.t-pulse .sf-eyebrow{color:var(--accent);letter-spacing:.2em}
.t-pulse .sf-label{color:var(--accent);letter-spacing:.18em}
.t-pulse .sf-btn{border-radius:999px;font-weight:600;padding:13px 26px}
.t-pulse .sf-btn--solid{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-pulse .sf-btn--solid:hover{background:var(--text);border-color:var(--text);color:var(--bg);opacity:1}
.t-pulse .campaign-stats dd{font-size:clamp(24px,3.2vw,38px)}
.t-pulse .campaign-grid{gap:20px}
.t-pulse .campaign-card{border-radius:20px;border-color:transparent;background:var(--surface);box-shadow:0 8px 30px rgba(30,20,20,.07);padding:clamp(24px,3.4vw,32px)}
.t-pulse .campaign-card:hover{transform:translateY(-4px);border-color:transparent;box-shadow:0 20px 48px rgba(30,20,20,.12)}
.t-pulse .campaign-metric{font-size:clamp(32px,4.4vw,52px)}
.t-pulse .campaign-client{color:var(--accent)}
.t-pulse .svc-card{border-radius:20px;border-color:transparent;background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
.t-pulse .svc-card:hover{transform:translateY(-4px);border-color:transparent;box-shadow:0 14px 34px rgba(30,20,20,.09)}
.t-pulse .process-num{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:var(--accent);color:var(--accent-text);font-size:13px}
.t-pulse .skills-inline li{font-family:var(--font-body);text-transform:uppercase;letter-spacing:.14em;font-size:12.5px;font-weight:600;border:1px solid var(--border);border-radius:999px;padding:8px 18px;background:var(--surface);border-bottom-width:1px}
.t-pulse .tst-card{border-radius:20px;border-color:transparent;background:var(--surface);box-shadow:0 8px 30px rgba(30,20,20,.06)}
.t-pulse .contact-split{border-top:2px solid var(--text)}
.t-pulse .contact-split h2{text-transform:uppercase;letter-spacing:-.01em;font-size:clamp(34px,5.6vw,64px)}
.t-pulse .contact-email{font-weight:600}
.t-pulse .footer-brand{font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.t-pulse .site-footer{border-top-color:transparent}
`,
}

/**
 * Reach — social media manager.
 * High-contrast ink canvas, editorial serif headlines and audience numbers
 * given room to be the argument.
 */
export const reach: PortfolioTemplate = {
  id: 'reach',
  name: 'Reach',
  professionId: 'social-media-manager',
  description: 'A dark, editorial layout that leads with audience numbers.',
  tagline: 'For social managers who let the numbers talk first.',
  tags: ['Social', 'Dark', 'Editorial'],
  defaultPalette: 'ink',
  defaultFont: 'editorial',
  palettes: ['ink', 'noir', 'ocean', 'porcelain'],
  fonts: ['editorial', 'classic', 'grotesk'],
  supportedSections: ['hero', 'campaigns', 'socials', 'process', 'services', 'testimonials', 'contact'],
  defaultSections: ['hero', 'campaigns', 'socials', 'process', 'services', 'testimonials', 'contact'],
  layout: {
    hero: 'heroFullBleed',
    campaigns: 'campaignsList',
    socials: 'socialsPlatforms',
    process: 'processSteps',
    services: 'servicesCards',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#0c0c0e', surface: '#141417', text: '#f4f3ef', accent: '#c7f464' },
  css: () => `
.t-reach{--radius:4px}
.t-reach .site-nav{background:color-mix(in srgb,var(--bg) 76%,transparent);border-bottom-color:var(--border)}
.t-reach .nav-inner{height:78px}
.t-reach .nav-brand{font-family:var(--font-heading);font-size:16px;font-weight:500}
.t-reach .nav-mark{background:transparent;border:1px solid var(--border);color:var(--text)}
.t-reach .nav-links{font-size:11px;text-transform:uppercase;letter-spacing:.18em;color:var(--muted);gap:30px}
.t-reach .nav-cta{border-radius:0;border-color:var(--accent);color:var(--accent);letter-spacing:.1em;text-transform:uppercase;font-size:10.5px}
.t-reach .nav-cta:hover{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
.t-reach .hero--bleed{min-height:min(94vh,880px)}
.t-reach .hero--bleed .hero-media{opacity:.42}
.t-reach .hero-title{font-size:clamp(56px,11vw,152px);line-height:.9;font-weight:500}
.t-reach .hero-intro{font-size:clamp(17px,2vw,22px);max-width:42ch}
.t-reach .sf-eyebrow{color:var(--accent);letter-spacing:.24em}
.t-reach .sf-btn{border-radius:0;padding:14px 26px;letter-spacing:.08em;text-transform:uppercase;font-size:11.5px}
.t-reach .sf-btn--solid{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-reach .sf-label{letter-spacing:.26em;font-size:10px;color:var(--accent)}
.t-reach .campaign-rows{border-top:2px solid var(--text)}
.t-reach .campaign-row{grid-template-columns:150px 1fr 1fr 24px;padding:26px 0}
.t-reach .campaign-row-metric{font-size:clamp(26px,3.4vw,40px);color:var(--accent);line-height:1.15;border-bottom:3px solid color-mix(in srgb,var(--accent) 35%,transparent)}
.t-reach .campaign-row:hover .campaign-row-metric{border-bottom-color:var(--accent)}
.t-reach .campaign-row-main h3{font-family:var(--font-heading);font-size:clamp(20px,2.6vw,28px);font-weight:500}
.t-reach .socials-head{border-bottom-color:var(--border)}
.t-reach .socials-head h2{font-size:clamp(30px,4.6vw,56px);font-weight:500}
.t-reach .platform-card{border-radius:0;border-color:var(--border)}
.t-reach .platform-card.is-primary{background:transparent;border-color:var(--accent)}
.t-reach .platform-card.is-primary .platform-card-followers{color:var(--accent)}
.t-reach .platform-card-followers{font-size:34px;color:var(--text)}
.t-reach .platform-card:hover{border-color:var(--accent)}
.t-reach .process-num{font-size:15px}
.t-reach .quote blockquote{font-weight:500;font-size:clamp(26px,4.4vw,50px);line-height:1.18}
.t-reach .quote blockquote::before{content:"“";display:block;color:var(--accent);font-size:64px;line-height:.6;margin-bottom:14px}
.t-reach .quote-more{border-top-color:var(--border)}
.t-reach .contact-centered h2{font-weight:500;font-size:clamp(48px,9.6vw,124px)}
.t-reach .contact-email{font-family:var(--font-heading)}
.t-reach .site-footer{border-top-color:var(--border)}
`,
}
