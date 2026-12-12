import type { PortfolioTemplate } from './types'

/**
 * Product — UI/UX designer.
 * Documentation-grade case studies, hairline borders, metrics treated as data.
 */
export const product: PortfolioTemplate = {
  id: 'product',
  name: 'Product',
  professionId: 'ui-ux-designer',
  description: 'Case-study layout with spec-sheet precision and metrics up front.',
  tagline: 'For product designers who write the whole story: problem to outcome.',
  tags: ['UI/UX', 'Light', 'Case studies'],
  defaultPalette: 'slate',
  defaultFont: 'grotesk',
  palettes: ['slate', 'porcelain', 'sand', 'ink'],
  fonts: ['grotesk', 'modern', 'technical'],
  supportedSections: ['hero', 'projects', 'about', 'process', 'skills', 'experience', 'testimonials', 'contact'],
  defaultSections: ['hero', 'projects', 'about', 'process', 'skills', 'experience', 'testimonials', 'contact'],
  layout: {
    hero: 'heroProduct',
    projects: 'projectsCases',
    about: 'aboutProse',
    process: 'processSteps',
    skills: 'skillsGrid',
    experience: 'experienceTimeline',
    testimonials: 'testimonialsCards',
    contact: 'contactSplit',
  },
  preview: { bg: '#f4f6f8', surface: '#ffffff', text: '#12171d', accent: '#1f6feb' },
  css: () => `
.t-product{--radius:10px}
.t-product .site-nav{background:color-mix(in srgb,var(--bg) 90%,transparent);border-bottom:1px solid var(--border)}
.t-product .nav-inner{height:64px}
.t-product .nav-brand{font-family:var(--font-body);font-weight:600;font-size:13.5px;letter-spacing:-.01em}
.t-product .nav-mark{border-radius:6px;width:24px;height:24px;font-size:10px}
.t-product .nav-links{font-size:12.5px;gap:22px}
.t-product .nav-cta{border-radius:6px;font-size:12px}
.t-product .sf-label{display:flex;align-items:center;gap:9px;font-family:var(--font-body);font-size:10.5px;letter-spacing:.18em}
.t-product .sf-label::before{content:"";width:7px;height:7px;background:var(--accent);flex:0 0 auto}
.t-product .hero{padding-top:clamp(56px,8vw,104px);padding-bottom:clamp(48px,7vw,88px);border-top:0}
.t-product .product-copy .hero-title{font-size:clamp(38px,5.8vw,76px);letter-spacing:-.035em}
.t-product .hero-intro{font-size:16px;max-width:46ch}
.t-product .sf-btn{border-radius:8px;font-size:13px;padding:11px 18px}
.t-product .product-shot{box-shadow:0 24px 60px -40px rgba(0,0,0,.45)}
.t-product .product-shot-bar span:first-child{background:var(--accent)}
.t-product .sec{padding:clamp(48px,7vw,92px) 0;border-top:1px solid var(--border)}
.t-product .case-stack{gap:0}
.t-product .case-study{gap:clamp(28px,5vw,56px);padding:clamp(32px,5vw,56px) 0;border-bottom:1px solid var(--border)}
.t-product .case-study:last-child{border-bottom:0}
.t-product .case-index{color:var(--accent)}
.t-product .case-metric{display:inline-flex;align-items:center;font-family:var(--font-body);font-size:14.5px;font-weight:600;color:var(--accent);border:1px solid color-mix(in srgb,var(--accent) 35%,var(--border));border-radius:999px;padding:6px 14px;margin-bottom:12px;line-height:1}
.t-product .case-copy h3{font-size:clamp(24px,3.2vw,38px);letter-spacing:-.02em}
.t-product .case-desc{font-size:14px;line-height:1.7}
.t-product .case-role{letter-spacing:.04em}
.t-product .process-grid{border-radius:10px;overflow:hidden}
.t-product .process-step{min-height:160px}
.t-product .process-num{color:var(--accent)}
.t-product .skills-grid{border-radius:10px;overflow:hidden}
.t-product .skills-grid li{font-size:13px;padding:16px 18px}
.t-product .exp-item{grid-template-columns:150px 1fr;padding:20px 0}
.t-product .exp-main h3{font-size:17px}
.t-product .tst-card{border-radius:10px}
.t-product .contact-split h2{font-size:clamp(26px,4vw,44px)}
.t-product .contact-email{font-size:16px}
.t-product .site-footer{border-top:1px solid var(--border)}
`,
}
