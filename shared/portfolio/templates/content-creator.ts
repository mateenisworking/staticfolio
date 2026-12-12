import type { PortfolioTemplate } from './types'

/**
 * Creator — content creator.
 * Social-native, rounded and warm, follower counts front and centre.
 */
export const creator: PortfolioTemplate = {
  id: 'creator',
  name: 'Creator',
  professionId: 'content-creator',
  description: 'A warm, rounded portfolio built around your channels.',
  tagline: 'For creators whose audience is the headline.',
  tags: ['Creator', 'Warm', 'Social'],
  defaultPalette: 'sand',
  defaultFont: 'modern',
  palettes: ['sand', 'porcelain', 'rose', 'ocean'],
  fonts: ['modern', 'grotesk', 'editorial', 'classic'],
  supportedSections: ['hero', 'socials', 'videos', 'projects', 'about', 'services', 'testimonials', 'contact'],
  defaultSections: ['hero', 'socials', 'videos', 'projects', 'about', 'services', 'testimonials', 'contact'],
  layout: {
    hero: 'heroCreator',
    socials: 'socialsPlatforms',
    videos: 'videosGrid',
    projects: 'projectsGrid',
    about: 'aboutProse',
    services: 'servicesCards',
    testimonials: 'testimonialsCards',
    contact: 'contactCentered',
  },
  preview: { bg: '#f2ece2', surface: '#faf6ee', text: '#221d16', accent: '#b4552d' },
  css: () => `
.t-creator{--radius:18px}
.t-creator .site-nav{background:color-mix(in srgb,var(--bg) 90%,transparent)}
.t-creator .nav-inner{height:64px}
.t-creator .nav-brand{font-size:15px}
.t-creator .nav-mark{border-radius:60% 40% 55% 45%}
.t-creator .nav-links{font-size:13px;gap:22px}
.t-creator .nav-cta{background:var(--text);color:var(--bg);border-color:var(--text)}
.t-creator .nav-cta:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-creator .hero{padding-top:clamp(48px,7vw,88px)}
.t-creator .hero--creator .hero-title{font-size:clamp(44px,7.4vw,104px)}
.t-creator .creator-portrait{border-radius:50%;border:3px solid var(--accent);padding:6px;background:var(--surface)}
.t-creator .creator-handle{background:var(--surface-alt);border:0;border-radius:999px;padding:4px 12px;color:var(--text)}
.t-creator .hero-intro{font-size:16.5px}
.t-creator .sf-eyebrow{color:var(--accent);letter-spacing:.14em}
.t-creator .sf-btn{padding:13px 26px;font-weight:600}
.t-creator .sf-btn--solid{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
.t-creator .sf-btn--solid:hover{transform:translateY(-2px)}
.t-creator .socials-head h2{font-size:clamp(30px,5vw,56px)}
.t-creator .platform-card{border-color:transparent;box-shadow:0 12px 32px -20px rgba(34,29,22,.45)}
.t-creator .platform-card:hover{transform:translateY(-4px) rotate(-.5deg)}
.t-creator .platform-card-followers{font-size:clamp(28px,3vw,38px)}
.t-creator .platform-followers{font-size:15px}
.t-creator .video-grid,.t-creator .work-grid{gap:clamp(18px,3vw,32px)}
.t-creator .video-card,.t-creator .work--card{border-color:transparent;box-shadow:0 12px 32px -20px rgba(34,29,22,.45)}
.t-creator .video-card:hover,.t-creator .work--card:hover{transform:translateY(-4px)}
.t-creator .work-card-body{padding:18px 20px 22px}
.t-creator .about-prose-body{font-size:16.5px;line-height:1.8}
.t-creator .svc-card{border-color:transparent;box-shadow:0 12px 32px -20px rgba(34,29,22,.45)}
.t-creator .svc-card:hover{transform:translateY(-4px)}
.t-creator .svc-num{color:var(--accent)}
.t-creator .tst-card{border-color:transparent;box-shadow:0 12px 32px -20px rgba(34,29,22,.45)}
.t-creator .tst-card blockquote{font-size:16px}
.t-creator .contact-centered h2{font-size:clamp(44px,8vw,104px)}
.t-creator .contact-email{border-bottom:2px solid var(--accent)}
.t-creator .site-footer{border-top-color:var(--border)}
.t-creator .footer-brand{font-family:var(--font-heading)}
`,
}

/**
 * Spotlight — content creator.
 * Editorial, high-contrast and bold; hard rules and a strong accent.
 */
export const spotlight: PortfolioTemplate = {
  id: 'spotlight',
  name: 'Spotlight',
  professionId: 'content-creator',
  description: 'A bold editorial spread with hard rules and loud numbers.',
  tagline: 'For creators who want the magazine-cover treatment.',
  tags: ['Editorial', 'Bold', 'Light'],
  defaultPalette: 'porcelain',
  defaultFont: 'grotesk',
  palettes: ['porcelain', 'slate', 'rose', 'ink'],
  fonts: ['grotesk', 'grotesk-caps', 'modern', 'editorial'],
  supportedSections: ['hero', 'socials', 'videos', 'projects', 'about', 'services', 'testimonials', 'contact'],
  defaultSections: ['hero', 'videos', 'socials', 'projects', 'about', 'services', 'testimonials', 'contact'],
  layout: {
    hero: 'heroStatement',
    videos: 'videosRows',
    socials: 'socialsStrip',
    projects: 'projectsEditorial',
    about: 'aboutSide',
    services: 'servicesCards',
    testimonials: 'testimonialsQuote',
    contact: 'contactSplit',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#2f2ae4' },
  css: () => `
.t-spotlight{--radius:0}
.t-spotlight .site-nav{background:var(--bg);border-bottom:2px solid var(--text)}
.t-spotlight .nav-inner{height:70px}
.t-spotlight .nav-brand{font-family:var(--font-body);font-weight:700;font-size:14px}
.t-spotlight .nav-mark{background:var(--text);color:var(--bg);border-radius:0}
.t-spotlight .nav-links{font-size:12px;font-weight:500;gap:26px}
.t-spotlight .nav-cta{border-radius:0;background:var(--accent);color:var(--accent-text);border-color:var(--accent);font-weight:600}
.t-spotlight .hero{padding-top:clamp(56px,8vw,120px)}
.t-spotlight .hero--statement .hero-title{font-size:clamp(48px,9.6vw,136px);line-height:.94}
.t-spotlight .hero--statement .hero-title em{color:var(--accent);font-style:italic}
.t-spotlight .hero-statement-row{border-top:2px solid var(--text)}
.t-spotlight .hero-intro{color:var(--text);max-width:38ch}
.t-spotlight .sf-eyebrow{color:var(--accent)}
.t-spotlight .sf-label{font-weight:700;color:var(--text);letter-spacing:.2em}
.t-spotlight .sf-btn{border-radius:0;padding:13px 26px;font-weight:600}
.t-spotlight .sf-btn--solid{background:var(--text);color:var(--bg);border-color:var(--text)}
.t-spotlight .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-spotlight .video-rows{border-top:2px solid var(--text)}
.t-spotlight .video-row{padding:20px 0}
.t-spotlight .video-row-main h3{font-size:clamp(20px,2.6vw,30px)}
.t-spotlight .video-row:hover .video-row-main h3{color:var(--accent)}
.t-spotlight .video-row-thumb{border-radius:0}
.t-spotlight .socials-strip .socials-strip{border-top:2px solid var(--text)}
.t-spotlight .platform-row--wide{font-family:var(--font-heading)}
.t-spotlight .work-ed-head{border-bottom:2px solid var(--text)}
.t-spotlight .work-ed-media{border-radius:0;aspect-ratio:5/4}
.t-spotlight .work-ed-copy h3{font-size:clamp(26px,3.6vw,42px)}
.t-spotlight .work-ed-meta{color:var(--accent);font-weight:700}
.t-spotlight .about-photo{border-radius:0;filter:grayscale(1)}
.t-spotlight .about-side-copy h2{font-size:clamp(28px,4.4vw,54px)}
.t-spotlight .svc-card{border-radius:0;border-left:3px solid var(--text)}
.t-spotlight .svc-card:hover{transform:none;border-left-color:var(--accent)}
.t-spotlight .svc-num{color:var(--accent)}
.t-spotlight .quote{border-top:2px solid var(--text)}
.t-spotlight .quote blockquote{font-weight:600}
.t-spotlight .contact-split{border-top:2px solid var(--text)}
.t-spotlight .contact-split h2{font-size:clamp(30px,5vw,60px)}
.t-spotlight .contact-email{border-bottom:2px solid var(--accent)}
.t-spotlight .site-footer{border-top:2px solid var(--text)}
.t-spotlight .footer-brand{font-family:var(--font-body);font-weight:700}
`,
}
