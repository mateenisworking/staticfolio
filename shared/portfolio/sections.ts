import type { PortfolioContent, PortfolioMeta, Project, Profile, SocialLink } from './types'
import type { ResolvedTheme } from './theme'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function esc(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function safeUrl(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return url.toString()
  } catch {
    return ''
  }
}

export function mailto(email: string): string {
  const value = email.trim()
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return ''
  return `mailto:${value}`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  if (!parts.length) return 'SF'
  return parts.map((p) => p[0]!.toUpperCase()).join('')
}

export function formatRange(start: string, end: string): string {
  const a = start.trim()
  const b = end.trim()
  if (a && b) return `${a} — ${b}`
  return a || b
}

export function youtubeId(url: string): string {
  const safe = safeUrl(url)
  if (!safe) return ''
  try {
    const u = new URL(safe)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || ''
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      if (u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2] || ''
      if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2] || ''
      return u.searchParams.get('v') || ''
    }
  } catch {
    return ''
  }
  return ''
}

export function vimeoId(url: string): string {
  const safe = safeUrl(url)
  if (!safe) return ''
  try {
    const u = new URL(safe)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const parts = u.pathname.split('/').filter(Boolean)
      const candidate = parts[parts.length - 1] || ''
      return /^\d+$/.test(candidate) ? candidate : ''
    }
  } catch {
    return ''
  }
  return ''
}

export interface VideoRef {
  provider: 'youtube' | 'vimeo'
  id: string
  embedUrl: string
  thumbUrl: string
}

/** Resolve a YouTube/Vimeo URL (public or unlisted) into a privacy-conscious embed. */
export function parseVideo(url: string): VideoRef | null {
  const yt = youtubeId(url)
  if (yt && /^[\w-]{6,20}$/.test(yt)) {
    return {
      provider: 'youtube',
      id: yt,
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1`,
      thumbUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
    }
  }
  const vm = vimeoId(url)
  if (vm) {
    return {
      provider: 'vimeo',
      id: vm,
      embedUrl: `https://player.vimeo.com/video/${vm}?dnt=1&byline=0&portrait=0`,
      thumbUrl: '',
    }
  }
  return null
}

export function image(url: string, alt: string, className: string, extra = ''): string {
  const safe = safeUrl(url)
  if (!safe) return ''
  return `<img src="${esc(safe)}" alt="${esc(alt)}" class="${className}" loading="lazy" decoding="async" ${extra}/>`
}

export function imageOrPlaceholder(url: string, alt: string, className: string, label: string): string {
  const safe = safeUrl(url)
  if (safe) {
    return `<img src="${esc(safe)}" alt="${esc(alt)}" class="${className}" loading="lazy" decoding="async" onerror="this.classList.add('is-missing')"/>`
  }
  return `<div class="${className} sf-ph" aria-hidden="true"><span>${esc(label)}</span></div>`
}

function socialsRow(profile: Profile, className = 'sf-socials'): string {
  const links = profile.socials.filter((s: SocialLink) => safeUrl(s.url))
  if (!links.length) return ''
  return `<ul class="${className}">${links
    .map(
      (s) =>
        `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.label || 'Link')}</a></li>`,
    )
    .join('')}</ul>`
}

function projectLinkOpen(p: Project, cls: string): string {
  const url = safeUrl(p.url)
  const video = parseVideo(p.videoUrl)
  if (url) return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">`
  if (video) return `<button type="button" class="${cls}" data-video="${esc(video.embedUrl)}" data-video-title="${esc(p.title)}">`
  return `<div class="${cls}">`
}

function projectLinkClose(p: Project): string {
  if (safeUrl(p.url)) return '</a>'
  if (parseVideo(p.videoUrl)) return '</button>'
  return '</div>'
}

function projectCta(p: Project): string {
  if (safeUrl(p.url)) return `<span class="sf-card-cta">Visit project <span aria-hidden="true">↗</span></span>`
  if (parseVideo(p.videoUrl)) return `<span class="sf-card-cta">Play video <span aria-hidden="true">▶</span></span>`
  return ''
}

export interface SectionContext {
  content: PortfolioContent
  theme: ResolvedTheme
  meta: PortfolioMeta
  templateId: string
}

type Renderer = (ctx: SectionContext) => string

function section(id: string, className: string, inner: string, label: string): string {
  if (!inner.trim()) return ''
  return `<section id="${id}" data-section="${id}" class="sec ${className}" aria-label="${esc(label)}"><div class="wrap">${inner}</div></section>`
}

function label(text: string): string {
  return `<p class="sf-label">${esc(text)}</p>`
}

/* ------------------------------------------------------------------ */
/* Hero variants                                                       */
/* ------------------------------------------------------------------ */

const heroFullBleed: Renderer = ({ content }) => {
  const p = content.profile
  const cover = safeUrl(p.photoUrl) || safeUrl(content.projects.find((x) => safeUrl(x.coverImage))?.coverImage || '')
  const meta = [p.title, p.location].filter(Boolean).join(' · ')
  const style = cover ? ` style="--hero-image:url('${esc(cover)}')"` : ''
  return `<section id="hero" data-section="hero" class="sec hero hero--bleed${cover ? ' has-image' : ''}"${style} aria-label="Introduction">
  <div class="hero-media" aria-hidden="true"></div>
  <div class="wrap hero-inner">
    <p class="sf-eyebrow">${esc(p.availability || p.title || 'Portfolio')}</p>
    <h1 class="hero-title">${esc(p.name)}</h1>
    <p class="hero-meta">${esc(meta)}</p>
    <p class="hero-intro">${esc(p.intro)}</p>
    <div class="hero-actions">
      ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#projects">View work</a>` : ''}
      ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Get in touch</a>` : ''}
    </div>
    ${socialsRow(p)}
  </div>
</section>`
}

const heroSplit: Renderer = ({ content }) => {
  const p = content.profile
  return `<section id="hero" data-section="hero" class="sec hero hero--split" aria-label="Introduction">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      ${p.availability ? `<p class="sf-chip">${esc(p.availability)}</p>` : label(p.title || 'Portfolio')}
      <h1 class="hero-title">${esc(p.name)}</h1>
      <p class="hero-role">${esc(p.title)}</p>
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-actions">
        ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#projects">Selected work</a>` : ''}
        ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Contact</a>` : ''}
      </div>
      ${socialsRow(p)}
    </div>
    <div class="hero-side">
      ${imageOrPlaceholder(p.photoUrl, p.name, 'hero-portrait', initials(p.name))}
      <dl class="hero-stats">
        <div><dt>Projects</dt><dd>${content.projects.length}</dd></div>
        <div><dt>Based in</dt><dd>${esc(p.location || 'Remote')}</dd></div>
      </dl>
    </div>
  </div>
</section>`
}

const heroEditorial: Renderer = ({ content }) => {
  const p = content.profile
  return `<section id="hero" data-section="hero" class="sec hero hero--editorial" aria-label="Introduction">
  <div class="wrap">
    <p class="sf-eyebrow">${esc(p.title || 'Portfolio')}</p>
    <h1 class="hero-title">${esc(p.name)}</h1>
    <div class="hero-editorial-row">
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-editorial-meta">
        ${p.location ? `<p><span>Based in</span>${esc(p.location)}</p>` : ''}
        ${p.email ? `<p><span>Email</span><a href="${esc(mailto(p.email))}">${esc(p.email)}</a></p>` : ''}
        ${socialsRow(p, 'sf-socials sf-socials--inline')}
      </div>
    </div>
  </div>
</section>`
}

const heroStatement: Renderer = ({ content }) => {
  const p = content.profile
  return `<section id="hero" data-section="hero" class="sec hero hero--statement" aria-label="Introduction">
  <div class="wrap">
    <h1 class="hero-title"><span>${esc(p.name)}</span><em>${esc(p.title)}</em></h1>
    <div class="hero-statement-row">
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-actions">
        ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#projects">See the work</a>` : ''}
        ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Start a project</a>` : ''}
      </div>
    </div>
    ${socialsRow(p)}
  </div>
</section>`
}

const heroMinimal: Renderer = ({ content }) => {
  const p = content.profile
  return `<section id="hero" data-section="hero" class="sec hero hero--minimal" aria-label="Introduction">
  <div class="wrap hero-inner">
    ${imageOrPlaceholder(p.photoUrl, p.name, 'hero-avatar', initials(p.name))}
    <p class="sf-eyebrow">${esc(p.title || 'Portfolio')}</p>
    <h1 class="hero-title">${esc(p.name)}</h1>
    <p class="hero-intro">${esc(p.intro)}</p>
    ${socialsRow(p, 'sf-socials sf-socials--inline')}
    ${mailto(p.email) ? `<a class="sf-textlink" href="${esc(mailto(p.email))}">${esc(p.email)}</a>` : ''}
  </div>
</section>`
}

const heroShowreel: Renderer = ({ content }) => {
  const p = content.profile
  const reel = parseVideo(p.resumeUrl) || parseVideo(content.projects.find((x) => parseVideo(x.videoUrl))?.videoUrl || '')
  return `<section id="hero" data-section="hero" class="sec hero hero--reel" aria-label="Introduction">
  <div class="wrap">
    <div class="hero-reel-head">
      <div>
        <p class="sf-eyebrow">${esc(p.title || 'Showreel')}</p>
        <h1 class="hero-title">${esc(p.name)}</h1>
      </div>
      <p class="hero-intro">${esc(p.intro)}</p>
    </div>
    <div class="reel-frame">
      ${
        reel
          ? `<button type="button" class="reel-play" data-video="${esc(reel.embedUrl)}" data-video-title="${esc(p.name)} — Showreel" aria-label="Play showreel"><span>Play showreel</span></button>
             ${reel.thumbUrl ? `<img src="${esc(reel.thumbUrl)}" alt="" loading="lazy" decoding="async"/>` : ''}`
          : imageOrPlaceholder(p.photoUrl, p.name, 'reel-poster', initials(p.name))
      }
    </div>
    <div class="reel-meta">
      ${socialsRow(p)}
      ${mailto(p.email) ? `<a class="sf-textlink" href="${esc(mailto(p.email))}">${esc(p.email)}</a>` : ''}
    </div>
  </div>
</section>`
}

/* ------------------------------------------------------------------ */
/* Projects variants                                                   */
/* ------------------------------------------------------------------ */

function projectMeta(p: Project): string {
  return [p.category, p.date].filter(Boolean).map((v) => esc(v)).join(' · ')
}

const projectsMasonry: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const items = content.projects
    .map((p, i) => {
      const ratio = i % 3 === 1 ? 'tall' : i % 4 === 2 ? 'wide' : 'std'
      return `${projectLinkOpen(p, `work work--masonry work--${ratio}`)}
        ${imageOrPlaceholder(p.coverImage, p.title, 'work-media', initials(p.title || content.profile.name))}
        <div class="work-cap"><h3>${esc(p.title)}</h3><p>${projectMeta(p)}</p></div>
        ${projectLinkClose(p)}`
    })
    .join('')
  return section('projects', 'sec--work', `${label('Selected work')}<div class="work-masonry">${items}</div>`, 'Projects')
}

const projectsList: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const rows = content.projects
    .map(
      (p, i) => `${projectLinkOpen(p, 'work work--row')}
        <span class="work-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="work-row-main"><h3>${esc(p.title)}</h3><p>${esc(p.description.split('. ')[0] || '')}</p></span>
        <span class="work-row-meta">${projectMeta(p)}</span>
        <span class="work-row-arrow" aria-hidden="true">→</span>
      ${projectLinkClose(p)}`,
    )
    .join('')
  return section('projects', 'sec--work', `${label('Selected work')}<div class="work-rows">${rows}</div>`, 'Projects')
}

const projectsStaggered: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const blocks = content.projects
    .map(
      (p, i) => `<article class="work-block ${i % 2 ? 'is-reverse' : ''}">
        ${projectLinkOpen(p, 'work-block-media')}${imageOrPlaceholder(p.coverImage, p.title, 'work-media', initials(p.title))}${projectLinkClose(p)}
        <div class="work-block-copy">
          <p class="sf-label">${projectMeta(p)}</p>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.description)}</p>
          ${projectCta(p)}
        </div>
      </article>`,
    )
    .join('')
  return section('projects', 'sec--work', `${label('Projects')}<div class="work-stagger">${blocks}</div>`, 'Projects')
}

const projectsRows: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const rows = content.projects
    .map(
      (p, i) => `${projectLinkOpen(p, 'work work--wide')}
        ${imageOrPlaceholder(p.coverImage, p.title, 'work-media', initials(p.title))}
        <div class="work-wide-cap">
          <span class="work-num">${String(i + 1).padStart(2, '0')}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.category)}</p>
        </div>
      ${projectLinkClose(p)}`,
    )
    .join('')
  return section('projects', 'sec--work', `${label('Selected films')}<div class="work-wides">${rows}</div>`, 'Projects')
}

const projectsGrid: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const cards = content.projects
    .map(
      (p) => `${projectLinkOpen(p, 'work work--card')}
        ${imageOrPlaceholder(p.coverImage, p.title, 'work-media', initials(p.title))}
        <div class="work-card-body"><h3>${esc(p.title)}</h3><p>${esc(p.category || p.description.split('. ')[0] || '')}</p>${projectCta(p)}</div>
      ${projectLinkClose(p)}`,
    )
    .join('')
  return section('projects', 'sec--work', `${label('Selected work')}<div class="work-grid">${cards}</div>`, 'Projects')
}

const projectsEditorial: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const blocks = content.projects
    .map(
      (p, i) => `<article class="work-ed ${i % 2 ? 'is-offset' : ''}">
        ${projectLinkOpen(p, 'work-ed-media')}${imageOrPlaceholder(p.coverImage, p.title, 'work-media', initials(p.title))}${projectLinkClose(p)}
        <div class="work-ed-copy">
          <h3>${esc(p.title)}</h3>
          <p class="work-ed-meta">${projectMeta(p)}</p>
          <p>${esc(p.description)}</p>
          ${projectCta(p)}
        </div>
      </article>`,
    )
    .join('')
  return section('projects', 'sec--work', `<div class="work-ed-head">${label('Selected work')}${content.projects.length ? `<span class="work-count">${content.projects.length} projects</span>` : ''}</div><div class="work-ed">${blocks}</div>`, 'Projects')
}

/* ------------------------------------------------------------------ */
/* About variants                                                      */
/* ------------------------------------------------------------------ */

const aboutSide: Renderer = ({ content }) => {
  const p = content.profile
  const body = p.bio || p.intro
  if (!body) return ''
  return section(
    'about',
    'sec--about',
    `<div class="about-side">
      <div class="about-side-media">${imageOrPlaceholder(p.photoUrl, p.name, 'about-photo', initials(p.name))}</div>
      <div class="about-side-copy">
        ${label('About')}
        <h2>${esc(p.name)}${p.title ? ` <em>${esc(p.title)}</em>` : ''}</h2>
        <p class="about-bio">${esc(body)}</p>
        ${content.certifications.length ? `<ul class="sf-tags">${content.certifications.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>`,
    'About',
  )
}

const aboutProse: Renderer = ({ content }) => {
  const p = content.profile
  const body = p.bio || p.intro
  if (!body) return ''
  return section(
    'about',
    'sec--about',
    `${label('About')}
     <div class="about-prose">
       <h2 class="about-prose-title">${esc(p.title || 'A little about me')}</h2>
       <div class="about-prose-body">
         ${body
           .split(/\n{2,}/)
           .filter(Boolean)
           .map((para) => `<p>${esc(para)}</p>`)
           .join('')}
         ${p.location ? `<p class="about-loc">Based in ${esc(p.location)}${p.availability ? ` · ${esc(p.availability)}` : ''}</p>` : ''}
       </div>
     </div>`,
    'About',
  )
}

/* ------------------------------------------------------------------ */
/* Skills / experience / education                                     */
/* ------------------------------------------------------------------ */

const skillsInline: Renderer = ({ content }) => {
  if (!content.skills.length) return ''
  return section(
    'skills',
    'sec--skills',
    `${label('Capabilities')}<ul class="skills-inline">${content.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`,
    'Skills',
  )
}

const skillsGrid: Renderer = ({ content }) => {
  if (!content.skills.length) return ''
  return section(
    'skills',
    'sec--skills',
    `${label('Toolkit')}<ul class="skills-grid">${content.skills
      .map((s, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(s)}</li>`)
      .join('')}</ul>`,
    'Skills',
  )
}

const experienceTimeline: Renderer = ({ content }) => {
  if (!content.experience.length) return ''
  const rows = content.experience
    .map(
      (e) => `<li class="exp-item">
        <p class="exp-range">${esc(formatRange(e.start, e.end))}</p>
        <div class="exp-main">
          <h3>${esc(e.role)}</h3>
          <p class="exp-company">${esc(e.company)}</p>
          ${e.description ? `<p class="exp-desc">${esc(e.description)}</p>` : ''}
        </div>
      </li>`,
    )
    .join('')
  return section('experience', 'sec--experience', `${label('Experience')}<ol class="exp-list">${rows}</ol>`, 'Experience')
}

const educationList: Renderer = ({ content }) => {
  if (!content.education.length) return ''
  const rows = content.education
    .map(
      (e) => `<li class="edu-item">
        <p class="exp-range">${esc(formatRange(e.start, e.end))}</p>
        <div><h3>${esc(e.degree)}</h3><p>${esc(e.school)}</p></div>
      </li>`,
    )
    .join('')
  return section('education', 'sec--education', `${label('Education')}<ol class="edu-list">${rows}</ol>`, 'Education')
}

/* ------------------------------------------------------------------ */
/* Services / testimonials / achievements                              */
/* ------------------------------------------------------------------ */

const servicesCards: Renderer = ({ content }) => {
  if (!content.services.length) return ''
  return section(
    'services',
    'sec--services',
    `${label('Services')}<div class="svc-grid">${content.services
      .map(
        (s, i) => `<article class="svc-card"><span class="svc-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></article>`,
      )
      .join('')}</div>`,
    'Services',
  )
}

const testimonialsQuote: Renderer = ({ content }) => {
  if (!content.testimonials.length) return ''
  const [first, ...rest] = content.testimonials
  return section(
    'testimonials',
    'sec--testimonials',
    `${label('Kind words')}
     <figure class="quote">
       <blockquote>“${esc(first.quote)}”</blockquote>
       <figcaption><strong>${esc(first.author)}</strong>${first.role ? `<span>${esc(first.role)}</span>` : ''}</figcaption>
     </figure>
     ${
       rest.length
         ? `<ul class="quote-more">${rest
             .map((t) => `<li><p>“${esc(t.quote)}”</p><span>${esc(t.author)}${t.role ? ` · ${esc(t.role)}` : ''}</span></li>`)
             .join('')}</ul>`
         : ''
     }`,
    'Testimonials',
  )
}

const testimonialsCards: Renderer = ({ content }) => {
  if (!content.testimonials.length) return ''
  return section(
    'testimonials',
    'sec--testimonials',
    `${label('Testimonials')}<div class="tst-grid">${content.testimonials
      .map(
        (t) => `<figure class="tst-card"><blockquote>“${esc(t.quote)}”</blockquote><figcaption><strong>${esc(t.author)}</strong>${t.role ? `<span>${esc(t.role)}</span>` : ''}</figcaption></figure>`,
      )
      .join('')}</div>`,
    'Testimonials',
  )
}

const achievementsList: Renderer = ({ content }) => {
  if (!content.achievements.length) return ''
  return section(
    'achievements',
    'sec--achievements',
    `${label('Recognition')}<ul class="ach-list">${content.achievements
      .map((a, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(a)}</li>`)
      .join('')}</ul>`,
    'Achievements',
  )
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

const contactCentered: Renderer = ({ content }) => {
  const p = content.profile
  const email = mailto(p.email)
  if (!email && !p.socials.length) return ''
  return section(
    'contact',
    'sec--contact',
    `<div class="contact-centered">
      ${label('Contact')}
      <h2>Let’s work<br/>together.</h2>
      ${email ? `<a class="contact-email" href="${esc(email)}">${esc(p.email)}</a>` : ''}
      ${socialsRow(p, 'sf-socials sf-socials--inline')}
      ${p.location ? `<p class="contact-loc">${esc(p.location)}</p>` : ''}
    </div>`,
    'Contact',
  )
}

const contactSplit: Renderer = ({ content }) => {
  const p = content.profile
  const email = mailto(p.email)
  if (!email && !p.socials.length) return ''
  return section(
    'contact',
    'sec--contact',
    `<div class="contact-split">
      <div>${label('Contact')}<h2>Have a project in mind?</h2>${p.availability ? `<p class="contact-avail">${esc(p.availability)}</p>` : ''}</div>
      <div class="contact-links">
        ${email ? `<a class="contact-email" href="${esc(email)}">${esc(p.email)}</a>` : ''}
        ${socialsRow(p, 'sf-socials')}
        ${p.location ? `<p class="contact-loc">${esc(p.location)}</p>` : ''}
      </div>
    </div>`,
    'Contact',
  )
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

export const sectionRenderers: Record<string, Renderer> = {
  heroFullBleed,
  heroSplit,
  heroEditorial,
  heroStatement,
  heroMinimal,
  heroShowreel,
  projectsMasonry,
  projectsList,
  projectsStaggered,
  projectsRows,
  projectsGrid,
  projectsEditorial,
  aboutSide,
  aboutProse,
  skillsInline,
  skillsGrid,
  experienceTimeline,
  educationList,
  servicesCards,
  testimonialsQuote,
  testimonialsCards,
  achievementsList,
  contactCentered,
  contactSplit,
}

export type SectionVariant = keyof typeof sectionRenderers
