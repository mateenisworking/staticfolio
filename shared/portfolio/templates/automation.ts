import type { PortfolioTemplate } from './types'

/**
 * Flow — AI automation specialist, dark technical direction.
 * Ink canvas, mono headings, numbered flow rows wired like a diagram.
 */
export const flow: PortfolioTemplate = {
  id: 'flow',
  name: 'Flow',
  professionId: 'ai-automation',
  description: 'A dark, technical layout that reads like a systems diagram.',
  tagline: 'For automation specialists who ship measurable outcomes.',
  tags: ['Automation', 'Dark', 'Technical'],
  defaultPalette: 'ink',
  defaultFont: 'technical',
  palettes: ['ink', 'ocean', 'noir', 'forest'],
  fonts: ['technical', 'modern', 'grotesk'],
  supportedSections: ['hero', 'automations', 'projects', 'about', 'services', 'skills', 'contact'],
  defaultSections: ['hero', 'automations', 'projects', 'about', 'services', 'skills', 'contact'],
  layout: {
    hero: 'heroDeveloper',
    automations: 'automationsFlow',
    projects: 'projectsDev',
    about: 'aboutSide',
    services: 'servicesCards',
    skills: 'skillsGrid',
    contact: 'contactSplit',
  },
  preview: { bg: '#0c0c0e', surface: '#141417', text: '#f4f3ef', accent: '#c7f464' },
  css: () => `
.t-flow{--radius:4px}
.t-flow .site-nav{background:color-mix(in srgb,var(--bg) 90%,transparent);border-bottom-color:var(--border)}
.t-flow .nav-inner{height:62px}
.t-flow .nav-brand,.t-flow .nav-links,.t-flow .nav-cta{font-family:var(--font-body)}
.t-flow .nav-mark{border-radius:3px}
.t-flow .nav-links{font-size:12px;gap:20px}
.t-flow .nav-cta{border-radius:3px;border-color:var(--accent);color:var(--accent);padding:8px 14px}
.t-flow .nav-cta:hover{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
.t-flow .hero{padding-top:clamp(48px,6vw,80px)}
.t-flow .sf-eyebrow{font-family:var(--font-body);color:var(--accent);letter-spacing:.14em}
.t-flow .hero-title{font-size:clamp(36px,5.8vw,68px);letter-spacing:-.02em}
.t-flow .hero-intro{font-size:16px;max-width:50ch}
.t-flow .dev-stack li{border-radius:3px;color:var(--text);background:var(--surface)}
.t-flow .dev-panel{background:var(--surface);border-radius:6px}
.t-flow .sf-btn{border-radius:3px;font-family:var(--font-body);font-size:12.5px;padding:11px 18px;letter-spacing:.02em}
.t-flow .sf-btn--solid{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-flow .sf-label{font-family:var(--font-body);color:var(--accent)}
.t-flow .auto-flow{border-top:1px solid var(--border)}
.t-flow .auto-flow-row{position:relative;grid-template-columns:64px 1fr auto;gap:20px;padding:26px 0;border-bottom:1px solid var(--border)}
.t-flow .auto-flow-row:not(:last-child)::before{content:"";position:absolute;left:16px;top:64px;bottom:0;width:1px;background:var(--border)}
.t-flow .auto-flow-num{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:1px solid var(--accent);border-radius:50%;color:var(--accent);font-family:var(--font-body);font-size:11px;position:relative;z-index:1;background:var(--bg)}
.t-flow .auto-flow-metric{border:1px solid var(--accent);color:var(--accent);border-radius:3px;padding:5px 12px;font-size:13px}
.t-flow .auto-tools{letter-spacing:.14em}
.t-flow .dev-grid{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.t-flow .dev-card:hover{border-color:var(--accent)}
.t-flow .dev-card-metric{font-family:var(--font-body)}
.t-flow .about-photo{border-radius:6px}
.t-flow .about-side-copy h2 em{color:var(--accent)}
.t-flow .svc-card:hover{border-color:var(--accent)}
.t-flow .svc-num{font-family:var(--font-body)}
.t-flow .contact-email{font-family:var(--font-body)}
.t-flow .site-footer{font-family:var(--font-body)}
`,
}

/**
 * Loop — AI automation specialist, light precise direction.
 * Slate canvas, modern grotesk, calm workflow cards with tool chips.
 */
export const loop: PortfolioTemplate = {
  id: 'loop',
  name: 'Loop',
  professionId: 'ai-automation',
  description: 'A calm, precise layout that explains the work simply.',
  tagline: 'For automation builders who want clients to feel at ease.',
  tags: ['Automation', 'Light', 'Precise'],
  defaultPalette: 'slate',
  defaultFont: 'modern',
  palettes: ['slate', 'porcelain', 'ink', 'ocean'],
  fonts: ['modern', 'grotesk', 'technical'],
  supportedSections: ['hero', 'automations', 'process', 'about', 'services', 'skills', 'testimonials', 'contact'],
  defaultSections: ['hero', 'automations', 'process', 'about', 'services', 'skills', 'testimonials', 'contact'],
  layout: {
    hero: 'heroSplit',
    automations: 'automationsCards',
    process: 'processSteps',
    about: 'aboutProse',
    services: 'servicesCards',
    skills: 'skillsInline',
    testimonials: 'testimonialsCards',
    contact: 'contactCentered',
  },
  preview: { bg: '#f4f6f8', surface: '#ffffff', text: '#12171d', accent: '#1f6feb' },
  css: () => `
.t-loop{--radius:10px}
.t-loop .nav-inner{height:70px}
.t-loop .nav-brand{letter-spacing:-.02em}
.t-loop .nav-links{font-size:12.5px;gap:24px}
.t-loop .nav-cta{background:var(--text);color:var(--bg);border-color:var(--text)}
.t-loop .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-loop .hero{padding-top:clamp(56px,8vw,104px)}
.t-loop .hero-title{font-size:clamp(38px,6.4vw,76px);letter-spacing:-.045em}
.t-loop .hero-role{color:var(--accent)}
.t-loop .hero-intro{font-size:16px;max-width:44ch}
.t-loop .hero-portrait{border-radius:12px}
.t-loop .hero-stats dd{font-size:18px}
.t-loop .sf-btn{border-radius:8px;font-size:13px;padding:12px 20px}
.t-loop .sf-btn--solid{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-loop .sf-label{color:var(--accent)}
.t-loop .auto-card{border-radius:12px;padding:24px;transition:transform .25s,border-color .25s}
.t-loop .auto-card:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--accent) 50%,var(--border))}
.t-loop .auto-tools{display:inline-block;background:color-mix(in srgb,var(--accent) 10%,transparent);color:var(--accent);border-radius:999px;padding:4px 12px;letter-spacing:.06em}
.t-loop .auto-metric{border-radius:999px;border-color:transparent;background:var(--surface-alt);color:var(--text)}
.t-loop .auto-card h3{font-size:19px}
.t-loop .process-step{padding:26px}
.t-loop .process-num{color:var(--accent)}
.t-loop .about-prose{border-top:1px solid var(--border)}
.t-loop .about-prose-title{font-size:clamp(26px,3.6vw,40px)}
.t-loop .about-prose-body{font-size:15.5px}
.t-loop .svc-card{border-radius:12px}
.t-loop .svc-card h3{font-size:18px}
.t-loop .skills-inline li{font-size:clamp(16px,2vw,22px)}
.t-loop .skills-inline li:hover{color:var(--accent);border-bottom-color:var(--accent)}
.t-loop .tst-card{border-radius:12px}
.t-loop .contact-centered h2{font-size:clamp(36px,7vw,84px)}
.t-loop .site-footer{border-top:1px solid var(--border)}
`,
}
