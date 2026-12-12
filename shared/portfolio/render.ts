import type { PortfolioDocument, SectionId } from './types'
import { SECTION_LABELS } from './types'
import { resolveTheme, type ResolvedTheme } from './theme'
import { esc, initials, mailto, safeUrl, sectionRenderers, type SectionContext } from './sections'
import { getTemplate, type PortfolioTemplate } from './templates'

export interface RenderOptions {
  /** Adds the editor bridge (selection + scroll reporting) and disables navigation. */
  preview?: boolean
  /** Canonical URL of the published site. */
  siteUrl?: string
  /** Adds the "Made with Staticfolio" badge (free plan). */
  branding?: boolean
  /** Restores the editor preview scroll position after a re-render. */
  initialScroll?: number
}

export interface RenderedFile {
  path: string
  content: string
  contentType: string
}

export interface RenderResult {
  html: string
  files: RenderedFile[]
  title: string
}

function cssVariables(theme: ResolvedTheme): string {
  return `--bg:${theme.bg};--surface:${theme.surface};--surface-alt:${theme.surfaceAlt};--text:${theme.text};--muted:${theme.muted};--border:${theme.border};--accent:${theme.accent};--accent-text:${theme.accentText};--font-heading:${theme.fontHeading};--font-body:${theme.fontBody};--heading-weight:${theme.headingWeight};--heading-tracking:${theme.headingTracking};--radius:${theme.radius};`
}

const baseCss = `
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font-family:var(--font-body);font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit}
h1,h2,h3,h4{font-family:var(--font-heading);font-weight:var(--heading-weight);letter-spacing:var(--heading-tracking);line-height:1.05;margin:0}
p{margin:0}
ul,ol{margin:0;padding:0;list-style:none}
::selection{background:var(--accent);color:var(--accent-text)}
.wrap{width:100%;max-width:1140px;margin:0 auto;padding:0 clamp(20px,4vw,48px)}
.skip-link{position:absolute;left:-9999px;top:0;z-index:100;background:var(--accent);color:var(--accent-text);padding:10px 16px;font-size:12px;font-weight:500;border-radius:0 0 8px 0}
.skip-link:focus{left:0}
.sec{padding:clamp(56px,8vw,104px) 0;position:relative}
.sf-label{font-family:var(--font-body);font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:clamp(20px,3vw,32px)}
.sf-eyebrow{font-size:11.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.sf-chip{display:inline-flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.04em;border:1px solid var(--border);border-radius:999px;padding:6px 12px;color:var(--muted)}
.sf-chip::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent)}
.sf-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--border);border-radius:999px;padding:12px 22px;font-size:14px;font-weight:500;transition:background .18s ease,color .18s ease,border-color .18s ease,transform .18s ease}
.sf-btn:hover{border-color:var(--text);transform:translateY(-1px)}
.sf-btn--solid{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
.sf-btn--solid:hover{opacity:.9;border-color:var(--accent)}
.sf-textlink{display:inline-block;border-bottom:1px solid var(--border);padding-bottom:2px;font-size:14px;color:var(--muted);transition:color .18s,border-color .18s}
.sf-textlink:hover{color:var(--text);border-color:var(--text)}
.sf-socials{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:var(--muted)}
.sf-socials a{position:relative;transition:color .18s}
.sf-socials a::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .2s}
.sf-socials a:hover{color:var(--text)}
.sf-socials a:hover::after{transform:scaleX(1)}
.sf-socials--inline{display:inline-flex}
.sf-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.sf-tags li{font-size:12px;border:1px solid var(--border);border-radius:999px;padding:4px 10px;color:var(--muted)}
.is-missing{opacity:0}
.sf-ph{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--surface-alt),var(--surface));color:var(--muted);font-family:var(--font-heading);font-size:clamp(28px,6vw,64px);letter-spacing:.04em;overflow:hidden}
.sf-ph span{opacity:.45}

/* Nav */
.site-nav{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent)}
.nav-inner{display:flex;align-items:center;justify-content:space-between;gap:24px;height:68px}
.nav-brand{display:flex;align-items:center;gap:10px;font-family:var(--font-heading);font-size:15px;font-weight:600;letter-spacing:var(--heading-tracking)}
.nav-mark{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:var(--accent);color:var(--accent-text);font-size:11px;font-family:var(--font-body);font-weight:700;letter-spacing:.02em}
.nav-links{display:flex;align-items:center;gap:26px;font-size:13px;color:var(--muted)}
.nav-links a{transition:color .18s}
.nav-links a:hover{color:var(--text)}
.nav-cta{font-size:13px;border:1px solid var(--border);border-radius:999px;padding:8px 16px;transition:background .18s,color .18s,border-color .18s}
.nav-cta:hover{background:var(--text);color:var(--bg);border-color:var(--text)}
.nav-toggle{display:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}

/* Hero */
.hero{padding-top:clamp(64px,10vw,140px);padding-bottom:clamp(64px,9vw,120px)}
.hero-title{font-size:clamp(44px,9vw,116px);line-height:.96;margin:18px 0 0}
.hero-meta{color:var(--muted);font-size:14px;margin-top:18px;letter-spacing:.02em}
.hero-intro{max-width:52ch;color:var(--muted);font-size:clamp(16px,1.6vw,19px);line-height:1.65;margin-top:24px}
.hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:32px}
.hero-inner{display:flex;flex-direction:column;align-items:flex-start}
.hero .sf-socials{margin-top:28px}
.hero--bleed{min-height:min(88vh,780px);display:flex;align-items:flex-end;padding-bottom:clamp(48px,7vw,96px);overflow:hidden}
.hero--bleed .hero-media{position:absolute;inset:0;background:linear-gradient(180deg,color-mix(in srgb,var(--bg) 20%,transparent),var(--bg)),var(--hero-image) center/cover no-repeat;opacity:.9}
.hero--bleed .hero-inner{position:relative}
.hero--bleed .hero-intro,.hero--bleed .hero-meta{color:color-mix(in srgb,var(--text) 78%,var(--bg))}
.hero--split .hero-grid{display:grid;grid-template-columns:1.25fr .75fr;gap:clamp(32px,6vw,80px);align-items:end}
.hero-side{display:flex;flex-direction:column;gap:20px}
.hero-portrait{aspect-ratio:4/5;width:100%;object-fit:cover;border-radius:calc(var(--radius) * 1.6);border:1px solid var(--border)}
.hero-stats{display:grid;grid-template-columns:1fr 1fr;gap:16px;border-top:1px solid var(--border);padding-top:16px}
.hero-stats dt{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.hero-stats dd{margin:4px 0 0;font-family:var(--font-heading);font-size:22px}
.hero--editorial .hero-title{font-size:clamp(56px,12vw,168px);line-height:.9}
.hero-editorial-row{display:grid;grid-template-columns:1.4fr .6fr;gap:clamp(24px,6vw,72px);margin-top:clamp(28px,5vw,56px);align-items:end}
.hero-editorial-meta{display:flex;flex-direction:column;gap:12px;font-size:14px;color:var(--text)}
.hero-editorial-meta p{display:flex;flex-direction:column;gap:2px}
.hero-editorial-meta span{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.hero--statement .hero-title{display:flex;flex-direction:column;font-size:clamp(40px,8vw,104px);line-height:.98}
.hero--statement .hero-title em{font-style:normal;color:var(--muted)}
.hero-statement-row{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:clamp(24px,4vw,40px);border-top:1px solid var(--border);padding-top:24px}
.hero-statement-row .hero-intro{margin-top:0}
.hero--minimal{padding-top:clamp(72px,12vw,160px);text-align:center}
.hero--minimal .hero-inner{align-items:center}
.hero--minimal .hero-intro{margin-left:auto;margin-right:auto;text-align:center}
.hero--minimal .hero-actions{justify-content:center}
.hero-avatar{width:84px;height:84px;border-radius:50%;object-fit:cover;margin-bottom:28px;border:1px solid var(--border)}
.hero--reel .hero-reel-head{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;flex-wrap:wrap;margin-bottom:clamp(28px,4vw,44px)}
.hero--reel .hero-intro{margin-top:0;max-width:34ch}
.reel-frame{position:relative;aspect-ratio:16/9;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden}
.reel-frame img,.reel-poster{width:100%;height:100%;object-fit:cover;opacity:.7}
.reel-play{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2}
.reel-play span{display:inline-flex;align-items:center;gap:12px;border:1px solid color-mix(in srgb,var(--text) 40%,transparent);background:color-mix(in srgb,var(--bg) 60%,transparent);backdrop-filter:blur(8px);border-radius:999px;padding:14px 26px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;transition:background .2s,transform .2s}
.reel-play span::before{content:"";border-left:12px solid currentColor;border-top:7px solid transparent;border-bottom:7px solid transparent}
.reel-play:hover span{background:var(--accent);color:var(--accent-text);transform:scale(1.03)}
.reel-meta{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-top:20px}

/* Work */
.work{display:block;position:relative;overflow:hidden;color:inherit}
.work-media{width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.16,1,.3,1)}
.work:hover .work-media{transform:scale(1.03)}
.work-masonry{columns:2;column-gap:clamp(16px,3vw,28px)}
.work--masonry{break-inside:avoid;margin-bottom:clamp(16px,3vw,28px);border-radius:var(--radius);background:var(--surface)}
.work--masonry .work-media,.work--masonry .sf-ph{aspect-ratio:4/5;height:auto}
.work--masonry.work--tall .work-media,.work--masonry.work--tall .sf-ph{aspect-ratio:3/4.4}
.work--masonry.work--wide .work-media,.work--masonry.work--wide .sf-ph{aspect-ratio:4/3}
.work-cap{padding:14px 4px 18px;display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.work-cap h3{font-size:17px}
.work-cap p{font-size:12px;color:var(--muted);letter-spacing:.03em}
.work-rows{border-top:1px solid var(--border)}
.work--row{display:grid;grid-template-columns:56px 1fr auto 28px;gap:20px;align-items:center;padding:clamp(18px,3vw,28px) 0;border-bottom:1px solid var(--border);transition:padding .2s ease}
.work--row:hover{padding-left:10px}
.work-num{font-size:11px;letter-spacing:.12em;color:var(--muted)}
.work-row-main h3{font-size:clamp(20px,3vw,30px);transition:color .2s}
.work--row:hover .work-row-main h3{color:var(--accent)}
.work-row-main p{color:var(--muted);font-size:13.5px;margin-top:6px;max-width:56ch}
.work-row-meta{font-size:12px;color:var(--muted);text-align:right;white-space:nowrap}
.work-row-arrow{font-size:18px;transition:transform .2s}
.work--row:hover .work-row-arrow{transform:translateX(4px)}
.work-stagger{display:flex;flex-direction:column;gap:clamp(40px,7vw,88px)}
.work-block{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(24px,5vw,64px);align-items:center}
.work-block.is-reverse .work-block-media{order:2}
.work-block-media{display:block;border-radius:var(--radius);overflow:hidden;background:var(--surface);aspect-ratio:4/3}
.work-block-copy h3{font-size:clamp(24px,4vw,40px);margin-bottom:14px}
.work-block-copy>p:not(.sf-label){color:var(--muted);font-size:15px;max-width:46ch}
.sf-card-cta{display:inline-flex;gap:6px;align-items:center;margin-top:18px;font-size:13px;color:var(--text);border-bottom:1px solid var(--border);padding-bottom:2px}
.work-wides{display:flex;flex-direction:column;gap:clamp(20px,3vw,32px)}
.work--wide{position:relative;border-radius:var(--radius);overflow:hidden;background:var(--surface);aspect-ratio:16/8.5}
.work--wide .work-media,.work--wide .sf-ph{width:100%;height:100%}
.work-wide-cap{position:absolute;inset:auto 0 0 0;display:flex;align-items:baseline;gap:16px;padding:clamp(16px,3vw,28px);background:linear-gradient(0deg,rgba(0,0,0,.62),transparent);color:#fff}
.work-wide-cap h3{font-size:clamp(20px,3vw,30px);color:#fff}
.work-wide-cap p{font-size:12px;color:rgba(255,255,255,.7);margin-left:auto;letter-spacing:.06em;text-transform:uppercase}
.work-wide-cap .work-num{color:rgba(255,255,255,.7)}
.work-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,3vw,28px)}
.work--card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;display:flex;flex-direction:column}
.work--card .work-media,.work--card .sf-ph{aspect-ratio:4/3;height:auto}
.work-card-body{padding:18px 18px 20px;display:flex;flex-direction:column;gap:6px;flex:1}
.work-card-body h3{font-size:18px}
.work-card-body p{font-size:13px;color:var(--muted)}
.work-card-body .sf-card-cta{margin-top:auto;padding-top:14px;font-size:12px;border-bottom:0;color:var(--muted)}
.work--card:hover .sf-card-cta{color:var(--text)}
.work-ed-head{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--border);margin-bottom:clamp(24px,4vw,44px)}
.work-count{font-size:12px;color:var(--muted)}
.work-ed{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,64px) clamp(24px,4vw,48px)}
.work-ed.is-offset{margin-top:clamp(24px,6vw,72px)}
.work-ed-media{display:block;overflow:hidden;border-radius:var(--radius);background:var(--surface);aspect-ratio:4/3;margin-bottom:18px}
.work-ed-copy h3{font-size:clamp(22px,3vw,32px)}
.work-ed-meta{font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:8px 0 12px}
.work-ed-copy>p:last-of-type{color:var(--muted);font-size:14.5px}

/* About */
.about-side{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(28px,6vw,80px);align-items:center}
.about-photo{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:var(--radius)}
.about-side-copy h2{font-size:clamp(28px,4.4vw,46px);margin-bottom:20px}
.about-side-copy h2 em{font-style:normal;color:var(--muted)}
.about-bio{color:var(--muted);font-size:16px;max-width:56ch;white-space:pre-line}
.about-prose{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(24px,6vw,72px);border-top:1px solid var(--border);padding-top:clamp(24px,4vw,40px)}
.about-prose-title{font-size:clamp(28px,4vw,44px)}
.about-prose-body{display:flex;flex-direction:column;gap:16px;color:var(--muted);font-size:16px;max-width:58ch}
.about-loc{font-size:13px!important;letter-spacing:.04em;color:var(--text)!important;padding-top:8px}

/* Skills */
.skills-inline{display:flex;flex-wrap:wrap;gap:10px 26px}
.skills-inline li{font-family:var(--font-heading);font-size:clamp(18px,2.6vw,28px);color:var(--text);border-bottom:1px solid var(--border);padding-bottom:4px}
.skills-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:1px;background:var(--border);border:1px solid var(--border)}
.skills-grid li{background:var(--bg);padding:18px;display:flex;flex-direction:column;gap:10px;font-size:14px}
.skills-grid li span{font-size:10.5px;letter-spacing:.12em;color:var(--muted)}

/* Experience / education */
.exp-list,.edu-list{border-top:1px solid var(--border)}
.exp-item,.edu-item{display:grid;grid-template-columns:180px 1fr;gap:24px;padding:clamp(18px,3vw,28px) 0;border-bottom:1px solid var(--border)}
.exp-range{font-size:12px;color:var(--muted);letter-spacing:.04em;padding-top:4px}
.exp-main h3,.edu-item h3{font-size:clamp(18px,2.4vw,24px)}
.exp-company,.edu-item p{color:var(--muted);font-size:14px;margin-top:4px}
.exp-desc{color:var(--muted);font-size:14px;margin-top:10px;max-width:60ch}

/* Services */
.svc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:clamp(16px,3vw,28px)}
.svc-card{border:1px solid var(--border);border-radius:var(--radius);padding:clamp(20px,3vw,28px);background:var(--surface);display:flex;flex-direction:column;gap:12px;transition:transform .25s,border-color .25s}
.svc-card:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--accent) 50%,var(--border))}
.svc-num{font-size:11px;letter-spacing:.14em;color:var(--accent)}
.svc-card h3{font-size:20px}
.svc-card p{color:var(--muted);font-size:14px}

/* Testimonials */
.quote{margin:0;border-top:1px solid var(--border);padding-top:clamp(24px,4vw,40px);max-width:900px}
.quote blockquote{margin:0;font-family:var(--font-heading);font-size:clamp(24px,4.2vw,44px);line-height:1.22;letter-spacing:var(--heading-tracking)}
.quote figcaption{display:flex;gap:10px;align-items:baseline;margin-top:24px;font-size:13px;color:var(--muted)}
.quote figcaption strong{color:var(--text);font-weight:600}
.quote-more{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:clamp(28px,5vw,56px);border-top:1px solid var(--border);padding-top:28px}
.quote-more p{font-size:14.5px;color:var(--muted);line-height:1.6}
.quote-more span{display:block;margin-top:10px;font-size:12px;color:var(--text)}
.tst-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:clamp(16px,3vw,24px)}
.tst-card{margin:0;border:1px solid var(--border);border-radius:var(--radius);padding:clamp(20px,3vw,28px);background:var(--surface);display:flex;flex-direction:column;justify-content:space-between;gap:20px}
.tst-card blockquote{margin:0;font-size:15px;line-height:1.65}
.tst-card figcaption{display:flex;flex-direction:column;gap:2px;font-size:12.5px}
.tst-card figcaption span{color:var(--muted)}

/* Achievements */
.ach-list{border-top:1px solid var(--border)}
.ach-list li{display:flex;gap:24px;align-items:baseline;padding:16px 0;border-bottom:1px solid var(--border);font-size:15px}
.ach-list li span{font-size:11px;letter-spacing:.12em;color:var(--muted)}

/* Contact */
.contact-centered{text-align:center;padding:clamp(16px,3vw,32px) 0}
.contact-centered h2{font-size:clamp(40px,8vw,96px);line-height:.98;margin-bottom:32px}
.contact-email{display:inline-block;font-size:clamp(16px,2.4vw,24px);border-bottom:1px solid var(--accent);padding-bottom:4px;transition:color .2s}
.contact-email:hover{color:var(--accent)}
.contact-centered .sf-socials{justify-content:center;margin-top:24px}
.contact-loc{font-size:12.5px;color:var(--muted);margin-top:16px;letter-spacing:.04em}
.contact-split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,6vw,80px);border-top:1px solid var(--border);padding-top:clamp(24px,4vw,40px)}
.contact-split h2{font-size:clamp(30px,5vw,56px);max-width:12ch}
.contact-avail{font-size:13px;color:var(--muted);margin-top:16px}
.contact-links{display:flex;flex-direction:column;align-items:flex-start;gap:18px}

/* Footer */
.site-footer{border-top:1px solid var(--border);padding:clamp(28px,4vw,40px) 0;margin-top:clamp(24px,4vw,48px)}
.footer-inner{display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between;font-size:12.5px;color:var(--muted)}
.footer-brand{display:flex;align-items:center;gap:10px;color:var(--text);font-family:var(--font-heading);font-size:14px}
.footer-made a{border-bottom:1px solid var(--border);transition:color .2s,border-color .2s}
.footer-made a:hover{color:var(--text);border-color:var(--text)}

/* Video modal */
.sf-modal{position:fixed;inset:0;z-index:100;display:none;align-items:center;justify-content:center;background:rgba(5,5,6,.86);padding:clamp(16px,4vw,48px)}
.sf-modal.is-open{display:flex}
.sf-modal-inner{width:min(1100px,100%);aspect-ratio:16/9;background:#000;border-radius:8px;overflow:hidden;position:relative}
.sf-modal-inner iframe{width:100%;height:100%;border:0;display:block}
.sf-modal-close{position:absolute;top:-40px;right:0;color:#fff;font-size:12px;letter-spacing:.14em;text-transform:uppercase}

/* Reveal */
.reveal{opacity:0;transform:translateY(18px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}
.reveal.is-in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}html{scroll-behavior:auto}}

@media (max-width:900px){
  .hero--split .hero-grid{grid-template-columns:1fr}
  .hero-side{flex-direction:row;align-items:center}
  .hero-portrait{width:140px;aspect-ratio:1;border-radius:50%}
  .hero-stats{flex:1}
  .hero-editorial-row{grid-template-columns:1fr}
  .work-grid{grid-template-columns:1fr 1fr}
  .work-block,.work-ed{grid-template-columns:1fr}
  .work-block.is-reverse .work-block-media{order:0}
  .about-side{grid-template-columns:1fr}
  .about-side-media{max-width:280px}
  .about-prose{grid-template-columns:1fr}
  .contact-split{grid-template-columns:1fr}
  .exp-item,.edu-item{grid-template-columns:1fr;gap:8px}
  .quote-more{grid-template-columns:1fr}
  .nav-links{position:absolute;top:68px;left:0;right:0;flex-direction:column;align-items:flex-start;gap:0;background:var(--bg);border-bottom:1px solid var(--border);padding:8px clamp(20px,4vw,48px) 16px;display:none}
  .nav-links.is-open{display:flex}
  .nav-links a{padding:10px 0;width:100%}
  .nav-cta{display:none}
  .nav-toggle{display:block}
}
@media (max-width:640px){
  .work-masonry{columns:1}
  .work-grid{grid-template-columns:1fr}
  .work--row{grid-template-columns:36px 1fr 20px}
  .work-row-meta{display:none}
  .work-wide-cap{flex-wrap:wrap;gap:8px}
  .work-wide-cap p{margin-left:0}
  .hero-side{flex-direction:column;align-items:flex-start}
  .hero-portrait{width:100%;aspect-ratio:4/3}
  .hero-stats{width:100%}
  .skills-inline{gap:8px 18px}
  .quote-more{gap:18px}
}
`

function navHtml(doc: PortfolioDocument, enabled: SectionId[]): string {
  const p = doc.content.profile
  const links = enabled
    .filter((id) => id !== 'hero')
    .map((id) => `<a href="#${id}">${esc(SECTION_LABELS[id])}</a>`)
    .join('')
  const email = mailto(p.email)
  return `<header class="site-nav">
  <div class="wrap nav-inner">
    <a class="nav-brand" href="#top"><span class="nav-mark">${esc(initials(p.name))}</span>${esc(p.name || 'Portfolio')}</a>
    <nav class="nav-links" id="site-nav-links" aria-label="Sections">${links}</nav>
    ${email ? `<a class="nav-cta" href="${esc(email)}">Get in touch</a>` : ''}
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav-links">Menu</button>
  </div>
</header>`
}

function footerHtml(doc: PortfolioDocument, branding: boolean): string {
  const p = doc.content.profile
  const email = mailto(p.email)
  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <p class="footer-brand"><span class="nav-mark">${esc(initials(p.name))}</span>${esc(p.name)}</p>
    <p>© <span data-year>${new Date().getFullYear()}</span> ${esc(p.name)}. All rights reserved.</p>
    <p class="footer-links">${email ? `<a href="${esc(email)}">${esc(p.email)}</a>` : ''}${
      p.socials
        .filter((s) => safeUrl(s.url))
        .map((s) => ` <a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`)
        .join(' ')
    }</p>
    ${branding ? `<p class="footer-made">Made with <a href="https://staticfolio.app" rel="noopener">Staticfolio</a></p>` : ''}
  </div>
</footer>`
}

const runtimeScript = `
(function(){
  var nav=document.querySelector('.nav-toggle');
  if(nav){nav.addEventListener('click',function(){var l=document.getElementById('site-nav-links');var open=l.classList.toggle('is-open');nav.setAttribute('aria-expanded',open?'true':'false');nav.textContent=open?'Close':'Menu';});}
  document.querySelectorAll('.nav-links a').forEach(function(a){a.addEventListener('click',function(){var l=document.getElementById('site-nav-links');if(l){l.classList.remove('is-open');}var n=document.querySelector('.nav-toggle');if(n){n.setAttribute('aria-expanded','false');n.textContent='Menu';}});});
  var y=document.querySelector('[data-year]'); if(y){y.textContent=String(new Date().getFullYear());}
  var modal=document.querySelector('.sf-modal');
  function close(){if(!modal)return;modal.classList.remove('is-open');var f=modal.querySelector('iframe');if(f){f.src='about:blank';}document.body.style.overflow='';}
  document.querySelectorAll('[data-video]').forEach(function(btn){btn.addEventListener('click',function(e){e.preventDefault();if(!modal)return;var f=modal.querySelector('iframe');if(f){f.src=btn.getAttribute('data-video');}modal.classList.add('is-open');document.body.style.overflow='hidden';var c=modal.querySelector('.sf-modal-close');if(c){c.focus();}});});
  if(modal){modal.addEventListener('click',function(e){if(e.target===modal||e.target.closest('.sf-modal-close')){close();}});document.addEventListener('keydown',function(e){if(e.key==='Escape'){close();}});}
  var items=document.querySelectorAll('.sec');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('is-in');io.unobserve(en.target);}});},{rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(el){el.classList.add('reveal');io.observe(el);});
  }
})();
`

const previewScript = `
(function(){
  var send=function(msg){try{parent.postMessage(msg,'*');}catch(e){}};
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-section]');
    if(t){e.preventDefault();send({type:'staticfolio:select',section:t.getAttribute('data-section')});}
    var link=e.target.closest('a');
    if(link&&!link.getAttribute('href').startsWith('#')){e.preventDefault();}
  },true);
  var last=0;
  window.addEventListener('scroll',function(){
    var now=Date.now(); if(now-last<120)return; last=now;
    send({type:'staticfolio:scroll',y:window.scrollY});
  },{passive:true});
  document.querySelectorAll('.sec').forEach(function(s){s.style.cursor='pointer';});
  send({type:'staticfolio:ready'});
})();
`

export function renderPortfolio(doc: PortfolioDocument, opts: RenderOptions = {}): RenderResult {
  const template: PortfolioTemplate = getTemplate(doc.presentation.templateId)
  const theme = resolveTheme({ ...doc.presentation.theme, paletteId: doc.presentation.theme.paletteId || template.defaultPalette, fontPairId: doc.presentation.theme.fontPairId || template.defaultFont })
  const profile = doc.content.profile
  const enabled = doc.presentation.sections
    .filter((s) => s.enabled && template.supportedSections.includes(s.id))
    .map((s) => s.id)
  const ctx: SectionContext = { content: doc.content, theme, meta: doc.meta, templateId: template.id }

  const bodySections = enabled
    .map((id) => {
      const variant = template.layout[id]
      const renderer = variant ? sectionRenderers[variant] : undefined
      return renderer ? renderer(ctx) : ''
    })
    .filter(Boolean)
    .join('\n')

  const title = (doc.meta.title || `${profile.name}${profile.title ? ` — ${profile.title}` : ''}`).trim() || 'Portfolio'
  const description = (doc.meta.description || profile.intro || profile.bio || '').slice(0, 300)
  const ogImage = safeUrl(doc.meta.ogImage) || safeUrl(profile.photoUrl) || safeUrl(doc.content.projects.find((p) => safeUrl(p.coverImage))?.coverImage || '')
  const canonical = safeUrl(opts.siteUrl || '').replace(/\/$/, '')
  const fonts = theme.googleFamilies.map((f) => `family=${f}`).join('&')
  const fontHref = `https://fonts.googleapis.com/css2?${fonts}&display=swap`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.title || undefined,
    description: description || undefined,
    image: ogImage || undefined,
    url: canonical || undefined,
    email: profile.email ? `mailto:${profile.email}` : undefined,
    address: profile.location || undefined,
    sameAs: profile.socials.filter((s) => safeUrl(s.url)).map((s) => safeUrl(s.url)),
  }

  const previewStyle = opts.preview
    ? `<style>.sec{outline:1px dashed color-mix(in srgb,var(--accent) 35%,transparent);outline-offset:-1px}.sec:hover{outline-color:var(--accent)}</style>`
    : ''

  const html = `<!DOCTYPE html>
<html lang="en" class="t-${esc(template.id)} mode-${esc(theme.mode)}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"/>
<meta name="generator" content="Staticfolio"/>
${canonical ? `<link rel="canonical" href="${esc(canonical)}"/>` : ''}
<meta property="og:type" content="website"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(description)}"/>
${canonical ? `<meta property="og:url" content="${esc(canonical)}"/>` : ''}
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}"/>` : ''}
<meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}"/>
<meta name="twitter:title" content="${esc(title)}"/>
<meta name="twitter:description" content="${esc(description)}"/>
${ogImage ? `<meta name="twitter:image" content="${esc(ogImage)}"/>` : ''}
<meta name="theme-color" content="${esc(theme.bg)}"/>
<link rel="icon" href="favicon.svg" type="image/svg+xml"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="${esc(fontHref)}"/>
<style>:root{${cssVariables(theme)}}${baseCss}${template.css(theme)}${previewStyle}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>
<body id="top" class="t-${esc(template.id)}">
<a class="skip-link" href="#main">Skip to content</a>
${navHtml(doc, enabled)}
<main id="main">
${bodySections}
</main>
${footerHtml(doc, opts.branding !== false)}
<div class="sf-modal" role="dialog" aria-modal="true" aria-label="Video">
  <div class="sf-modal-inner"><button type="button" class="sf-modal-close">Close</button><iframe title="Video player" src="about:blank" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>
</div>
<script>${runtimeScript}</script>
${opts.preview ? `<script>window.__SF_SCROLL__=${Number(opts.initialScroll) || 0};window.addEventListener('load',function(){window.scrollTo(0,window.__SF_SCROLL__||0);});</script><script>${previewScript}</script>` : ''}
</body>
</html>`

  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${esc(theme.accent)}"/><text x="32" y="43" font-family="Inter,Arial,sans-serif" font-size="26" font-weight="700" fill="${esc(theme.accentText)}" text-anchor="middle">${esc(initials(profile.name))}</text></svg>`

  const notFound = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Page not found — ${esc(profile.name)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:${esc(theme.bg)};color:${esc(theme.text)};font-family:${esc(theme.fontBody)};text-align:center;padding:24px}a{color:${esc(theme.accent)};text-decoration:none;border-bottom:1px solid currentColor}h1{font-family:${esc(theme.fontHeading)};font-size:clamp(32px,8vw,72px);margin:0 0 12px}</style></head><body><div><h1>404</h1><p>This page doesn’t exist.</p><p><a href="/">Back to ${esc(profile.name || 'home')}</a></p></div></body></html>`

  const files: RenderedFile[] = [
    { path: 'index.html', content: html, contentType: 'text/html; charset=utf-8' },
    { path: '404.html', content: notFound, contentType: 'text/html; charset=utf-8' },
    { path: 'favicon.svg', content: favicon, contentType: 'image/svg+xml' },
    {
      path: 'robots.txt',
      content: `User-agent: *\nAllow: /\n${canonical ? `Sitemap: ${canonical.replace(/\/$/, '')}/sitemap.xml\n` : ''}`,
      contentType: 'text/plain; charset=utf-8',
    },
    {
      path: '_headers',
      content: `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n\n/index.html\n  Cache-Control: public, max-age=0, must-revalidate\n`,
      contentType: 'text/plain; charset=utf-8',
    },
  ]

  if (canonical) {
    files.push({
      path: 'sitemap.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(canonical.replace(/\/$/, ''))}/</loc></url></urlset>\n`,
      contentType: 'application/xml; charset=utf-8',
    })
  }

  return { html, files, title }
}

/** Lightweight HTML for template gallery thumbnails (no fonts request, no scripts). */
export function renderGalleryPreview(doc: PortfolioDocument, siteUrl?: string): string {
  const result = renderPortfolio(doc, { siteUrl })
  return result.html
    .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
}
