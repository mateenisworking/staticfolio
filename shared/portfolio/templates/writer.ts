import type { PortfolioTemplate } from './types'

/**
 * Ink — writer / copywriter.
 * Paper-quiet light canvas, classic serif, bookish double rules and long
 * reading columns that stay out of the words' way.
 */
export const ink: PortfolioTemplate = {
  id: 'ink',
  name: 'Ink',
  professionId: 'writer',
  description: 'A paper-quiet, bookish layout for writers and copywriters.',
  tagline: 'For writers whose published work should speak first.',
  tags: ['Writing', 'Light', 'Classic'],
  defaultPalette: 'porcelain',
  defaultFont: 'classic',
  palettes: ['porcelain', 'sand', 'slate', 'ink'],
  fonts: ['classic', 'editorial', 'modern'],
  supportedSections: ['hero', 'writing', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
  defaultSections: ['hero', 'writing', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
  layout: {
    hero: 'heroEditorial',
    writing: 'writingFeatures',
    projects: 'projectsList',
    about: 'aboutProse',
    services: 'servicesCards',
    skills: 'skillsInline',
    testimonials: 'testimonialsQuote',
    contact: 'contactCentered',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#2f2ae4' },
  css: () => `
.t-ink{--radius:0px}
.t-ink .site-nav{background:var(--bg);border-bottom-color:var(--border)}
.t-ink .nav-inner{height:76px}
.t-ink .nav-brand{font-family:var(--font-heading);font-weight:400;font-size:19px}
.t-ink .nav-mark{background:transparent;border:1px solid var(--border);color:var(--text);font-family:var(--font-heading)}
.t-ink .nav-links{font-size:12.5px;color:var(--muted);gap:28px}
.t-ink .nav-cta{border-radius:0}
.t-ink .nav-cta:hover{background:transparent;color:var(--text);border-color:var(--text)}
.t-ink .hero{padding-top:clamp(76px,10vw,144px);padding-bottom:clamp(56px,8vw,100px)}
.t-ink .hero--editorial .hero-title{font-size:clamp(50px,11vw,148px);line-height:.94;font-weight:400}
.t-ink .sf-eyebrow{font-family:var(--font-heading);font-style:italic;text-transform:none;letter-spacing:.02em;font-size:16px;color:var(--muted)}
.t-ink .hero-editorial-row{border-top:3px double var(--border);padding-top:30px}
.t-ink .hero-editorial-meta span{font-style:italic;text-transform:none;letter-spacing:.02em}
.t-ink .hero-intro{font-size:clamp(17px,2vw,21px);line-height:1.7}
.t-ink .sf-label{font-size:10px;letter-spacing:.24em}
.t-ink .sf-btn{border-radius:0;padding:12px 24px;font-size:13px}
.t-ink .sf-btn--solid{background:var(--text);border-color:var(--text);color:var(--bg)}
.t-ink .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-ink .writing-lead{border-top:3px double var(--border)}
.t-ink .writing-lead h3{font-weight:400;line-height:1.08}
.t-ink .writing-row{padding:26px 0}
.t-ink .writing-main h3{font-weight:400}
.t-ink .writing-meta{font-style:italic;font-size:12px;letter-spacing:.01em}
.t-ink .work-rows{border-top:3px double var(--border)}
.t-ink .about-prose{border-top:3px double var(--border)}
.t-ink .about-prose-title{font-weight:400;font-style:italic}
.t-ink .about-prose-body{font-size:16.5px;line-height:1.8}
.t-ink .skills-inline li{font-weight:400;font-style:italic}
.t-ink .svc-card{border-radius:0;border:0;border-top:1px solid var(--border);background:transparent;padding:22px 0}
.t-ink .svc-card:hover{transform:none;background:transparent;border-top-color:var(--accent)}
.t-ink .quote blockquote{font-weight:400;font-size:clamp(26px,4vw,46px);line-height:1.3}
.t-ink .contact-centered h2{font-weight:400;font-size:clamp(44px,8vw,104px);line-height:1}
.t-ink .contact-email{font-family:var(--font-heading)}
.t-ink .site-footer{border-top:3px double var(--border)}
`,
}

/**
 * Byline — writer / copywriter.
 * Modern editorial on a cool canvas: grotesk headlines, sharp rules and
 * publication metadata raised to the front of every entry.
 */
export const byline: PortfolioTemplate = {
  id: 'byline',
  name: 'Byline',
  professionId: 'writer',
  description: 'A modern editorial layout that puts the bylines first.',
  tagline: 'For writers whose credits do the introductions.',
  tags: ['Writing', 'Modern', 'Minimal'],
  defaultPalette: 'porcelain',
  defaultFont: 'grotesk',
  palettes: ['porcelain', 'slate', 'noir', 'rose'],
  fonts: ['grotesk', 'grotesk-caps', 'modern'],
  supportedSections: ['hero', 'writing', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
  defaultSections: ['hero', 'writing', 'projects', 'about', 'services', 'skills', 'testimonials', 'contact'],
  layout: {
    hero: 'heroMinimal',
    writing: 'writingList',
    projects: 'projectsList',
    socials: 'socialsStrip',
    about: 'aboutSide',
    services: 'servicesCards',
    skills: 'skillsInline',
    testimonials: 'testimonialsCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#f6f5f2', surface: '#ffffff', text: '#171613', accent: '#2f2ae4' },
  css: () => `
.t-byline{--radius:0px}
.t-byline .site-nav{background:color-mix(in srgb,var(--bg) 90%,transparent);border-bottom-color:var(--border)}
.t-byline .nav-inner{height:66px}
.t-byline .nav-brand{text-transform:uppercase;letter-spacing:.1em;font-size:12.5px;font-weight:600}
.t-byline .nav-mark{border-radius:0;width:26px;height:26px;font-size:9.5px}
.t-byline .nav-links{text-transform:uppercase;letter-spacing:.09em;font-size:11.5px;gap:26px}
.t-byline .nav-cta{border-radius:0}
.t-byline .hero--minimal{padding-top:clamp(88px,13vw,176px)}
.t-byline .hero-avatar{border-radius:0;width:76px;height:76px}
.t-byline .hero-title{font-size:clamp(46px,9.4vw,124px);letter-spacing:-.03em;line-height:.96}
.t-byline .hero-intro{font-size:clamp(16px,1.9vw,20px)}
.t-byline .sf-eyebrow{text-transform:uppercase;letter-spacing:.2em;color:var(--accent)}
.t-byline .sf-btn{border-radius:0}
.t-byline .sf-btn--solid{background:var(--text);border-color:var(--text);color:var(--bg)}
.t-byline .sf-btn--solid:hover{background:var(--accent);border-color:var(--accent);color:var(--accent-text)}
.t-byline .writing-rows{border-top:2px solid var(--text)}
.t-byline .writing-row{padding:24px 0}
.t-byline .writing-num{font-family:var(--font-heading);font-size:11px;padding-top:8px}
.t-byline .writing-main h3{font-size:clamp(20px,2.8vw,30px);letter-spacing:-.02em}
.t-byline .writing-meta{color:var(--accent);text-transform:uppercase;letter-spacing:.1em;font-weight:600;font-size:10.5px}
.t-byline .writing-row:hover .writing-arrow{transform:translateX(4px)}
.t-byline .platform-row--wide{margin-top:20px}
.t-byline .platform-handle{color:var(--text)}
.t-byline .platform-followers{color:var(--muted)}
.t-byline .about-side{grid-template-columns:.72fr 1.28fr}
.t-byline .about-side-copy h2{letter-spacing:-.03em}
.t-byline .about-side-copy h2 em{color:var(--accent)}
.t-byline .svc-card{border-radius:0;border-left:2px solid var(--border)}
.t-byline .svc-card:hover{transform:none;border-left-color:var(--accent)}
.t-byline .svc-num{letter-spacing:.16em}
.t-byline .tst-card{border-radius:0}
.t-byline .tst-card blockquote::before{content:"“";display:block;font-family:var(--font-heading);font-size:30px;line-height:1;color:var(--accent);margin-bottom:10px}
.t-byline .contact-split{border-top:2px solid var(--text)}
.t-byline .contact-split h2{letter-spacing:-.03em}
.t-byline .contact-email{font-size:clamp(18px,2.4vw,26px)}
`,
}
