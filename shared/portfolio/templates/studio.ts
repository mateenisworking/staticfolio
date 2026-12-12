import type { PortfolioTemplate } from './types'

/**
 * Studio — creative director / freelancer.
 * Warm sand canvas, oversized statement hero, rounded blocks, accent surfaces.
 */
export const studio: PortfolioTemplate = {
  id: 'studio',
  name: 'Studio',
  professionId: 'freelancer',
  description: 'A confident, warm layout that leads with what you offer.',
  tagline: 'For freelancers and independent creatives with range.',
  tags: ['Freelance', 'Warm', 'Bold'],
  defaultPalette: 'sand',
  defaultFont: 'grotesk',
  palettes: ['sand', 'porcelain', 'rose', 'ink'],
  fonts: ['grotesk', 'grotesk-caps', 'modern', 'editorial'],
  supportedSections: ['hero', 'services', 'projects', 'about', 'skills', 'experience', 'testimonials', 'achievements', 'contact'],
  defaultSections: ['hero', 'services', 'projects', 'about', 'skills', 'testimonials', 'contact'],
  layout: {
    hero: 'heroStatement',
    services: 'servicesCards',
    experience: 'experienceTimeline',
    projects: 'projectsGrid',
    about: 'aboutProse',
    skills: 'skillsInline',
    testimonials: 'testimonialsCards',
    achievements: 'achievementsList',
    contact: 'contactCentered',
  },
  preview: { bg: '#f2ece2', surface: '#faf6ee', text: '#221d16', accent: '#b4552d' },
  css: () => `
.t-studio{--radius:14px}
.t-studio .site-nav{background:color-mix(in srgb,var(--bg) 85%,transparent);border-bottom-color:transparent}
.t-studio .nav-inner{height:74px}
.t-studio .nav-brand{font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.t-studio .nav-mark{background:var(--text);color:var(--bg);width:30px;height:30px;border-radius:8px;font-size:10px}
.t-studio .nav-links{font-size:12.5px;gap:24px}
.t-studio .nav-cta{background:var(--text);color:var(--bg);border-color:var(--text);padding:10px 18px}
.t-studio .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-studio .hero{padding-top:clamp(56px,8vw,110px)}
.t-studio .hero-title{text-transform:uppercase;font-size:clamp(38px,8.4vw,110px);letter-spacing:-.03em;line-height:.9;font-weight:600}
.t-studio .hero-title em{color:var(--accent);font-style:normal;font-size:.52em;letter-spacing:.01em;margin-top:.12em;display:block}
.t-studio .hero-statement-row{border-top:2px solid var(--text);margin-top:clamp(24px,4vw,40px);padding-top:22px}
.t-studio .hero-intro{font-size:clamp(15px,1.8vw,19px);color:var(--muted);max-width:44ch}
.t-studio .sf-btn{border-radius:999px;padding:13px 24px;font-size:13px;font-weight:600}
.t-studio .sf-btn--solid{background:var(--text);color:var(--bg);border-color:var(--text)}
.t-studio .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-studio .sf-label{color:var(--accent);font-weight:600}
.t-studio .work--card{border-radius:16px;background:var(--surface);border-color:transparent;box-shadow:0 1px 0 rgba(0,0,0,.03)}
.t-studio .work--card:nth-child(3n+2){background:color-mix(in srgb,var(--accent) 8%,var(--surface))}
.t-studio .work--card:nth-child(3n+3){background:color-mix(in srgb,var(--text) 6%,var(--surface))}
.t-studio .work-card-body h3{font-weight:600;text-transform:uppercase;letter-spacing:.01em;font-size:16px}
.t-studio .work-card-body{padding:20px}
.t-studio .work-media{border-radius:0}
.t-studio .about-prose{border-top:2px solid var(--text);padding-top:28px}
.t-studio .about-prose-title{text-transform:uppercase;font-size:clamp(24px,3.4vw,38px);letter-spacing:-.02em}
.t-studio .about-prose-body{font-size:16.5px}
.t-studio .skills-inline li{border:1px solid var(--border);border-radius:999px;padding:8px 16px;font-family:var(--font-body);font-size:13px;font-weight:500;background:var(--surface);border-bottom-width:1px}
.t-studio .svc-card{border-radius:16px;border-color:transparent;background:var(--surface)}
.t-studio .svc-card:nth-child(2){background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
.t-studio .svc-card:hover{transform:translateY(-4px);border-color:transparent;box-shadow:0 18px 40px rgba(34,29,22,.08)}
.t-studio .svc-card h3{text-transform:uppercase;font-size:17px;letter-spacing:.01em}
.t-studio .tst-card{border-radius:16px;border-color:transparent;background:var(--surface)}
.t-studio .ach-list li{font-size:14.5px}
.t-studio .contact-centered h2{text-transform:uppercase;font-size:clamp(38px,8vw,96px);letter-spacing:-.03em}
.t-studio .contact-email{font-weight:600}
.t-studio .site-footer{border-top-color:transparent;background:var(--text);color:var(--surface);margin-top:clamp(32px,5vw,56px);padding:28px 0}
.t-studio .site-footer a{color:var(--surface)}
.t-studio .footer-brand{color:var(--surface)}
.t-studio .footer-made a{border-bottom-color:rgba(255,255,255,.3)}
`,
}
