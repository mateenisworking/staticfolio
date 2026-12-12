import type { Platform, PortfolioContent, PortfolioMeta, Project, Profile, SocialLink } from './types'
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
/* Profession-specific pieces                                          */
/* ------------------------------------------------------------------ */

function playButton(video: VideoRef, title: string, text = 'Play'): string {
  return `<button type="button" class="sf-play" data-video="${esc(video.embedUrl)}" data-video-title="${esc(title)}" aria-label="${esc(text || `Play ${title}`)}"><span aria-hidden="true"></span>${esc(text)}</button>`
}

function posterFor(project: Project): string {
  return safeUrl(project.coverImage) || parseVideo(project.videoUrl)?.thumbUrl || ''
}

function reelFor(content: PortfolioContent): VideoRef | null {
  const profileReel = parseVideo(content.profile.showreelUrl) || parseVideo(content.profile.resumeUrl)
  if (profileReel) return profileReel
  for (const project of content.projects) {
    const video = parseVideo(project.videoUrl)
    if (video) return video
  }
  return null
}

function platformsRow(platforms: Platform[], className = 'platform-row'): string {
  const items = platforms.filter((p) => safeUrl(p.url))
  if (!items.length) return ''
  return `<ul class="${className}">${items
    .map(
      (p) =>
        `<li><a href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer"><span class="platform-name">${esc(p.label || 'Platform')}</span>${
          p.handle ? `<span class="platform-handle">${esc(p.handle)}</span>` : ''
        }${p.followers ? `<span class="platform-followers">${esc(p.followers)}</span>` : ''}</a></li>`,
    )
    .join('')}</ul>`
}

function platformCards(platforms: Platform[]): string {
  const items = platforms.filter((p) => safeUrl(p.url))
  if (!items.length) return ''
  return `<div class="platform-cards">${items
    .map(
      (p, i) =>
        `<a class="platform-card${i === 0 ? ' is-primary' : ''}" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">
          <span class="platform-card-label">${esc(p.label || 'Platform')}</span>
          <span class="platform-card-handle">${esc(p.handle)}</span>
          ${p.followers ? `<span class="platform-card-followers">${esc(p.followers)}</span>` : ''}
          <span class="platform-card-arrow" aria-hidden="true">↗</span>
        </a>`,
    )
    .join('')}</div>`
}

function galleryImages(content: PortfolioContent): { src: string; alt: string }[] {
  const seen = new Set<string>()
  const result: { src: string; alt: string }[] = []
  for (const project of content.projects) {
    const sources = project.images.length ? project.images : [project.coverImage]
    sources.forEach((raw, index) => {
      const src = safeUrl(raw)
      if (!src || seen.has(src)) return
      seen.add(src)
      result.push({ src, alt: `${project.title}${sources.length > 1 ? ` — ${index + 1}` : ''}` })
    })
  }
  return result
}

const heroCinema: Renderer = ({ content }) => {
  const p = content.profile
  const reel = reelFor(content)
  const first = content.projects[0]
  const poster = reel?.thumbUrl || safeUrl(p.photoUrl) || (first ? posterFor(first) : '')
  return `<section id="hero" data-section="hero" class="sec hero hero--cinema" aria-label="Introduction">
  <div class="wrap">
    <div class="cinema-head">
      <p class="sf-eyebrow">${esc(p.availability || p.title || 'Showreel')}</p>
      <h1 class="hero-title">${esc(p.name)}</h1>
      <p class="hero-intro">${esc(p.intro)}</p>
    </div>
    <div class="cinema-reel${poster ? ' has-poster' : ''}">
      ${poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async"/>` : ''}
      ${
        reel
          ? playButton(reel, `${p.name} — Showreel`, 'Play showreel')
          : `<div class="cinema-reel-fallback"><span>${esc(p.title || 'Showreel')}</span></div>`
      }
      <div class="cinema-reel-meta"><span>${esc(p.title)}</span><span>${esc(p.location)}</span></div>
    </div>
    <div class="cinema-foot">
      <div class="cinema-credits">
        ${content.projects
          .slice(0, 3)
          .map((project) => `<span>${esc(project.client || project.category || project.title)}</span>`)
          .join('')}
      </div>
      ${socialsRow(p)}
    </div>
  </div>
</section>`
}

const heroGallery: Renderer = ({ content }) => {
  const p = content.profile
  const covers = content.projects.map((project) => safeUrl(project.coverImage)).filter(Boolean)
  const main = safeUrl(p.photoUrl) || covers[0] || ''
  const side = covers[1] || covers[0] || ''
  return `<section id="hero" data-section="hero" class="sec hero hero--gallery" aria-label="Introduction">
  <div class="wrap gallery-hero">
    <figure class="gallery-hero-main">${imageOrPlaceholder(main, p.name, 'gallery-hero-img', initials(p.name))}</figure>
    <div class="gallery-hero-copy">
      <p class="sf-eyebrow">${esc(p.title || 'Photographer')}</p>
      <h1 class="hero-title">${esc(p.name)}</h1>
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-actions">
        ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#gallery">View galleries</a>` : ''}
        ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Book a shoot</a>` : ''}
      </div>
      ${socialsRow(p)}
    </div>
    <figure class="gallery-hero-side">${imageOrPlaceholder(side, p.name, 'gallery-hero-img', initials(p.name))}</figure>
  </div>
</section>`
}

const heroCreator: Renderer = ({ content }) => {
  const p = content.profile
  const primary = content.platforms.find((platform) => safeUrl(platform.url))
  const featured = content.projects.find((project) => parseVideo(project.videoUrl)) || content.projects[0]
  const featuredVideo = featured ? parseVideo(featured.videoUrl) : null
  return `<section id="hero" data-section="hero" class="sec hero hero--creator" aria-label="Introduction">
  <div class="wrap creator-hero">
    <div class="creator-portrait">${imageOrPlaceholder(p.photoUrl, p.name, 'creator-photo', initials(p.name))}</div>
    <div class="creator-copy">
      <p class="sf-eyebrow">${esc(p.title || 'Content creator')}</p>
      <h1 class="hero-title">${esc(p.name)}</h1>
      ${
        primary
          ? `<a class="creator-handle" href="${esc(safeUrl(primary.url))}" target="_blank" rel="noopener noreferrer">${esc(primary.handle || primary.label)} <span aria-hidden="true">↗</span></a>`
          : ''
      }
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-actions">
        ${featured ? `<a class="sf-btn sf-btn--solid" href="#videos">Watch the work</a>` : ''}
        ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Work with me</a>` : ''}
      </div>
      ${platformsRow(content.platforms)}
    </div>
    <div class="creator-feature">
      ${
        featured
          ? `<div class="creator-feature-media">${posterFor(featured) ? `<img src="${esc(posterFor(featured))}" alt="${esc(featured.title)}" loading="lazy" decoding="async"/>` : ''}${
              featuredVideo ? playButton(featuredVideo, featured.title, '') : ''
            }</div>
             <p class="creator-feature-label">${esc(featured.category || 'Latest')}</p>
             <p class="creator-feature-title">${esc(featured.title)}</p>`
          : `<div class="creator-feature-media">${imageOrPlaceholder(p.photoUrl, p.name, 'creator-photo', initials(p.name))}</div>`
      }
    </div>
  </div>
</section>`
}

const heroProduct: Renderer = ({ content }) => {
  const p = content.profile
  const first = content.projects[0]
  return `<section id="hero" data-section="hero" class="sec hero hero--product" aria-label="Introduction">
  <div class="wrap product-hero">
    <div class="product-copy">
      <p class="sf-eyebrow">${esc(p.availability || p.title || 'Product designer')}</p>
      <h1 class="hero-title">${esc(p.name)}</h1>
      <p class="hero-role">${esc(p.title)}</p>
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-actions">
        ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#projects">Read the case studies</a>` : ''}
        ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Contact</a>` : ''}
      </div>
      <dl class="product-stats">
        <div><dt>Case studies</dt><dd>${content.projects.length || '—'}</dd></div>
        <div><dt>Tools</dt><dd>${esc(content.skills.slice(0, 3).join(' · ') || 'Product design')}</dd></div>
      </dl>
    </div>
    <div class="product-shot">
      <div class="product-shot-bar" aria-hidden="true"><span></span><span></span><span></span></div>
      ${first ? imageOrPlaceholder(first.coverImage, first.title, 'product-shot-img', initials(first.title)) : `<div class="product-shot-img sf-ph"><span>${esc(initials(p.name))}</span></div>`}
      ${
        first
          ? `<div class="product-shot-cap"><strong>${esc(first.title)}</strong><span>${esc(first.category || 'Selected case study')}</span></div>`
          : ''
      }
    </div>
  </div>
</section>`
}

const heroDeveloper: Renderer = ({ content }) => {
  const p = content.profile
  const github = p.socials.find((social) => /github/i.test(social.label))
  const featured = content.projects.slice(0, 3)
  return `<section id="hero" data-section="hero" class="sec hero hero--dev" aria-label="Introduction">
  <div class="wrap dev-hero">
    <div class="dev-copy">
      <p class="sf-eyebrow">${esc(p.availability || p.title || 'Developer')}</p>
      <h1 class="hero-title">${esc(p.name)}</h1>
      <p class="hero-intro">${esc(p.intro)}</p>
      <div class="hero-actions">
        ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#projects">View projects</a>` : ''}
        ${github ? `<a class="sf-btn" href="${esc(safeUrl(github.url))}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>` : ''}
        ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Email</a>` : ''}
      </div>
      ${content.skills.length ? `<ul class="dev-stack">${content.skills.slice(0, 8).map((skill) => `<li>${esc(skill)}</li>`).join('')}</ul>` : ''}
    </div>
    <aside class="dev-panel">
      <p class="dev-panel-label">Selected work</p>
      ${
        featured.length
          ? featured
              .map((project, index) => {
                const href = safeUrl(project.url)
                const inner = `<span>${String(index + 1).padStart(2, '0')}</span><strong>${esc(project.title)}</strong><em>${esc(project.category || project.date)}</em>`
                return href
                  ? `<a class="dev-item" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
                  : `<div class="dev-item">${inner}</div>`
              })
              .join('')
          : `<p class="dev-empty">Add projects to fill this panel.</p>`
      }
      <div class="dev-panel-foot">${esc(p.location || 'Available remotely')}${p.email ? ` · <a href="${esc(mailto(p.email))}">${esc(p.email)}</a>` : ''}</div>
    </aside>
  </div>
</section>`
}

const heroCampaign: Renderer = ({ content }) => {
  const p = content.profile
  const stats = content.projects.filter((project) => project.metric).slice(0, 3)
  return `<section id="hero" data-section="hero" class="sec hero hero--campaign" aria-label="Introduction">
  <div class="wrap">
    <p class="sf-eyebrow">${esc(p.title || 'Marketing portfolio')}</p>
    <h1 class="hero-title">${esc(p.name)}</h1>
    <div class="campaign-hero-row">
      <p class="hero-intro">${esc(p.intro)}</p>
      ${
        stats.length
          ? `<dl class="campaign-stats">${stats
              .map((project) => `<div><dt>${esc(project.title)}</dt><dd>${esc(project.metric)}</dd></div>`)
              .join('')}</dl>`
          : ''
      }
    </div>
    <div class="hero-actions">
      ${content.projects.length ? `<a class="sf-btn sf-btn--solid" href="#campaigns">See the results</a>` : ''}
      ${mailto(p.email) ? `<a class="sf-btn" href="${esc(mailto(p.email))}">Start a project</a>` : ''}
    </div>
    ${socialsRow(p)}
  </div>
</section>`
}

/* Showreel ---------------------------------------------------------- */

const showreelCinema: Renderer = ({ content }) => {
  const p = content.profile
  const reel = reelFor(content)
  if (!reel) return ''
  return `<section id="showreel" data-section="showreel" class="sec sec--showreel" aria-label="Showreel">
  <div class="wrap">
    <div class="showreel-head">
      ${label('Showreel')}
      <p class="showreel-title">${esc(p.title || 'A year in motion')}</p>
    </div>
    <div class="reel-frame reel-frame--wide">
      ${reel.thumbUrl ? `<img src="${esc(reel.thumbUrl)}" alt="" loading="lazy" decoding="async"/>` : ''}
      ${playButton(reel, `${p.name} — Showreel`, 'Play showreel')}
    </div>
  </div>
</section>`
}

const showreelSplit: Renderer = ({ content }) => {
  const p = content.profile
  const reel = reelFor(content)
  if (!reel) return ''
  return `<section id="showreel" data-section="showreel" class="sec sec--showreel" aria-label="Showreel">
  <div class="wrap showreel-split">
    <div class="showreel-split-copy">
      ${label('Showreel')}
      <h2>${esc(p.title || 'Selected motion work')}</h2>
      <p>${esc(p.intro)}</p>
      ${p.availability ? `<p class="sf-chip">${esc(p.availability)}</p>` : ''}
    </div>
    <div class="reel-frame">
      ${reel.thumbUrl ? `<img src="${esc(reel.thumbUrl)}" alt="" loading="lazy" decoding="async"/>` : ''}
      ${playButton(reel, `${p.name} — Showreel`, 'Play')}
    </div>
  </div>
</section>`
}

/* Videos ------------------------------------------------------------ */

function videoCard(project: Project, className = 'video-card'): string {
  const video = parseVideo(project.videoUrl)
  const poster = posterFor(project)
  const meta = [project.category, project.client, project.date].filter(Boolean).map((value) => esc(value)).join(' · ')
  const inner = `<div class="video-card-media">${poster ? `<img src="${esc(poster)}" alt="${esc(project.title)}" loading="lazy" decoding="async"/>` : ''}${
    video ? `<span class="video-play" aria-hidden="true"></span>` : ''
  }</div><div class="video-card-body"><h3>${esc(project.title)}</h3><p>${meta}</p></div>`
  if (video) {
    return `<button type="button" class="${className}" data-video="${esc(video.embedUrl)}" data-video-title="${esc(project.title)}">${inner}</button>`
  }
  const href = safeUrl(project.url)
  return href
    ? `<a class="${className}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
    : `<div class="${className}">${inner}</div>`
}

const videosGrid: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section('videos', 'sec--videos', `${label('Videos')}<div class="video-grid">${content.projects.map((project) => videoCard(project)).join('')}</div>`, 'Videos')
}

const videosRows: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const rows = content.projects
    .map((project, index) => {
      const video = parseVideo(project.videoUrl)
      const poster = posterFor(project)
      const inner = `<span class="video-row-num">${String(index + 1).padStart(2, '0')}</span>
        <span class="video-row-thumb">${poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async"/>` : ''}</span>
        <span class="video-row-main"><h3>${esc(project.title)}</h3><p>${esc([project.client, project.category].filter(Boolean).join(' · '))}</p></span>
        <span class="video-row-meta">${esc(project.date)}</span>
        <span class="video-row-arrow" aria-hidden="true">${video ? '▶' : '→'}</span>`
      if (video) {
        return `<button type="button" class="video-row" data-video="${esc(video.embedUrl)}" data-video-title="${esc(project.title)}">${inner}</button>`
      }
      const href = safeUrl(project.url)
      return href ? `<a class="video-row" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>` : `<div class="video-row">${inner}</div>`
    })
    .join('')
  return section('videos', 'sec--videos', `${label('Videos')}<div class="video-rows">${rows}</div>`, 'Videos')
}

/* Gallery ----------------------------------------------------------- */

const galleryMasonry: Renderer = ({ content }) => {
  const images = galleryImages(content)
  if (!images.length) return ''
  return section(
    'gallery',
    'sec--gallery',
    `${label('Selected photographs')}<div class="gallery-masonry">${images
      .map((image, index) => `<figure class="gallery-item${index % 5 === 0 ? ' is-wide' : ''}">${imageOrPlaceholder(image.src, image.alt, 'gallery-img', initials(content.profile.name))}</figure>`)
      .join('')}</div>`,
    'Gallery',
  )
}

const galleryStrip: Renderer = ({ content }) => {
  const images = galleryImages(content)
  if (!images.length) return ''
  return `<section id="gallery" data-section="gallery" class="sec sec--gallery sec--bleed" aria-label="Gallery">
  <div class="wrap gallery-strip-head">${label('Gallery')}<p>${esc(content.profile.title || 'Selected work')}</p></div>
  <div class="gallery-strip">${images
    .slice(0, 8)
    .map((image) => `<figure class="gallery-strip-item">${imageOrPlaceholder(image.src, image.alt, 'gallery-img', initials(content.profile.name))}</figure>`)
    .join('')}</div>
</section>`
}

/* Social platforms -------------------------------------------------- */

const socialsPlatforms: Renderer = ({ content }) => {
  if (!content.platforms.length) return ''
  return section(
    'socials',
    'sec--socials',
    `${label('Find me online')}<div class="socials-head"><h2>${esc(content.profile.name ? `Where ${content.profile.name.split(' ')[0]} posts` : 'Platforms')}</h2><p>${esc(content.profile.availability || 'New work every week')}</p></div>${platformCards(content.platforms)}`,
    'Platforms',
  )
}

const socialsStrip: Renderer = ({ content }) => {
  if (!content.platforms.length) return ''
  return section('socials', 'sec--socials sec--socials-strip', `<div class="socials-strip">${label('Elsewhere')}${platformsRow(content.platforms, 'platform-row platform-row--wide')}</div>`, 'Platforms')
}

/* Campaigns --------------------------------------------------------- */

const campaignsCards: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section(
    'campaigns',
    'sec--campaigns',
    `${label('Campaigns & results')}<div class="campaign-grid">${content.projects
      .map((project) => {
        const href = safeUrl(project.url)
        const inner = `<p class="campaign-metric">${esc(project.metric || project.category || 'Case study')}</p>
          <h3>${esc(project.title)}</h3>
          <p class="campaign-client">${esc([project.client, project.date].filter(Boolean).join(' · '))}</p>
          <p class="campaign-desc">${esc(project.description)}</p>
          ${href ? `<span class="sf-card-cta">Read the case study <span aria-hidden="true">↗</span></span>` : ''}`
        return href
          ? `<a class="campaign-card" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
          : `<article class="campaign-card">${inner}</article>`
      })
      .join('')}</div>`,
    'Campaigns',
  )
}

const campaignsList: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const rows = content.projects
    .map((project) => {
      const href = safeUrl(project.url)
      const inner = `<span class="campaign-row-metric">${esc(project.metric || '—')}</span>
        <span class="campaign-row-main"><h3>${esc(project.title)}</h3><p>${esc([project.client, project.category].filter(Boolean).join(' · '))}</p></span>
        <span class="campaign-row-desc">${esc(project.description.split('. ')[0] || '')}</span>
        <span class="campaign-row-arrow" aria-hidden="true">→</span>`
      return href
        ? `<a class="campaign-row" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
        : `<div class="campaign-row">${inner}</div>`
    })
    .join('')
  return section('campaigns', 'sec--campaigns', `${label('Selected campaigns')}<div class="campaign-rows">${rows}</div>`, 'Campaigns')
}

/* Writing ----------------------------------------------------------- */

function writingRow(project: Project, index?: number): string {
  const href = safeUrl(project.url)
  const inner = `${index !== undefined ? `<span class="writing-num">${String(index + 1).padStart(2, '0')}</span>` : ''}
    <span class="writing-main"><h3>${esc(project.title)}</h3><p>${esc(project.description.split('. ')[0] || '')}</p></span>
    <span class="writing-meta">${esc([project.client || project.category, project.date].filter(Boolean).join(' · '))}</span>
    <span class="writing-arrow" aria-hidden="true">${href ? '↗' : '→'}</span>`
  return href
    ? `<a class="writing-row" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
    : `<div class="writing-row">${inner}</div>`
}

const writingList: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section('writing', 'sec--writing', `${label('Selected writing')}<div class="writing-rows">${content.projects.map((project, index) => writingRow(project, index)).join('')}</div>`, 'Writing')
}

const writingFeatures: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const [lead, ...rest] = content.projects
  const leadHref = safeUrl(lead.url)
  const leadInner = `<p class="sf-label">${esc([lead.client || lead.category, lead.date].filter(Boolean).join(' · '))}</p>
    <h3>${esc(lead.title)}</h3><p>${esc(lead.description)}</p>
    ${leadHref ? `<span class="sf-card-cta">Read the piece <span aria-hidden="true">↗</span></span>` : ''}`
  return section(
    'writing',
    'sec--writing',
    `${label('Published work')}<div class="writing-features">
      ${leadHref ? `<a class="writing-lead" href="${esc(leadHref)}" target="_blank" rel="noopener noreferrer">${leadInner}</a>` : `<article class="writing-lead">${leadInner}</article>`}
      <div class="writing-side">${rest.map((project) => writingRow(project)).join('')}</div>
    </div>`,
    'Writing',
  )
}

/* Automations ------------------------------------------------------- */

const automationsCards: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section(
    'automations',
    'sec--automations',
    `${label('Automations')}<div class="auto-grid">${content.projects
      .map(
        (project) => `<article class="auto-card">
          <div class="auto-card-top"><span class="auto-tools">${esc(project.category || 'Workflow')}</span>${project.metric ? `<span class="auto-metric">${esc(project.metric)}</span>` : ''}</div>
          <h3>${esc(project.title)}</h3>
          <p>${esc(project.description)}</p>
          ${project.client ? `<p class="auto-client">${esc(project.client)}</p>` : ''}
        </article>`,
      )
      .join('')}</div>`,
    'Automations',
  )
}

const automationsFlow: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  const rows = content.projects
    .map(
      (project, index) => `<li class="auto-flow-row">
        <span class="auto-flow-num">${String(index + 1).padStart(2, '0')}</span>
        <div class="auto-flow-main">
          <p class="auto-tools">${esc(project.category || 'Workflow')}</p>
          <h3>${esc(project.title)}</h3>
          <p>${esc(project.description)}</p>
        </div>
        ${project.metric ? `<span class="auto-flow-metric">${esc(project.metric)}</span>` : ''}
      </li>`,
    )
    .join('')
  return section('automations', 'sec--automations', `${label('How the work runs')}<ol class="auto-flow">${rows}</ol>`, 'Automations')
}

/* Process ----------------------------------------------------------- */

const processSteps: Renderer = ({ content }) => {
  if (!content.services.length) return ''
  return section(
    'process',
    'sec--process',
    `${label('How I work')}<div class="process-grid">${content.services
      .map(
        (step, index) => `<article class="process-step">
          <span class="process-num">${String(index + 1).padStart(2, '0')}</span>
          <h3>${esc(step.title)}</h3>
          <p>${esc(step.description)}</p>
        </article>`,
      )
      .join('')}</div>`,
    'Process',
  )
}

/* Project variants -------------------------------------------------- */

const projectsFilms: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section(
    'projects',
    'sec--work',
    `${label('Selected films')}<div class="film-grid">${content.projects
      .map((project) => {
        const video = parseVideo(project.videoUrl)
        const poster = posterFor(project)
        const inner = `<div class="film-media">${poster ? `<img src="${esc(poster)}" alt="${esc(project.title)}" loading="lazy" decoding="async"/>` : ''}${video ? `<span class="video-play" aria-hidden="true"></span>` : ''}</div>
          <div class="film-cap"><h3>${esc(project.title)}</h3><p>${esc([project.role || project.category, project.client, project.date].filter(Boolean).join(' · '))}</p></div>`
        if (video) return `<button type="button" class="film-card" data-video="${esc(video.embedUrl)}" data-video-title="${esc(project.title)}">${inner}</button>`
        const href = safeUrl(project.url)
        return href
          ? `<a class="film-card" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
          : `<article class="film-card">${inner}</article>`
      })
      .join('')}</div>`,
    'Projects',
  )
}

const projectsCases: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section(
    'projects',
    'sec--work',
    `${label('Case studies')}<div class="case-stack">${content.projects
      .map(
        (project, index) => `<article class="case-study">
          <div class="case-media">${imageOrPlaceholder(project.coverImage, project.title, 'case-img', initials(project.title))}</div>
          <div class="case-copy">
            <p class="case-index">${String(index + 1).padStart(2, '0')} — ${esc(project.category || 'Case study')}</p>
            <h3>${esc(project.title)}</h3>
            ${project.metric ? `<p class="case-metric">${esc(project.metric)}</p>` : ''}
            <p class="case-desc">${esc(project.description)}</p>
            <p class="case-role">${esc([project.role, project.client, project.date].filter(Boolean).join(' · '))}</p>
            ${safeUrl(project.url) ? `<a class="sf-textlink" href="${esc(safeUrl(project.url))}" target="_blank" rel="noopener noreferrer">View project ↗</a>` : ''}
          </div>
        </article>`,
      )
      .join('')}</div>`,
    'Projects',
  )
}

const projectsDev: Renderer = ({ content }) => {
  if (!content.projects.length) return ''
  return section(
    'projects',
    'sec--work',
    `${label('Projects')}<div class="dev-grid">${content.projects
      .map((project) => {
        const href = safeUrl(project.url)
        return `<article class="dev-card">
          <div class="dev-card-head"><span class="dev-card-index">${esc(project.date || 'Project')}</span>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(project.title)}">↗</a>` : ''}</div>
          <h3>${esc(project.title)}</h3>
          <p>${esc(project.description)}</p>
          <div class="dev-card-foot">
            <span class="dev-card-stack">${esc(project.category || project.role || 'Project')}</span>
            ${project.metric ? `<span class="dev-card-metric">${esc(project.metric)}</span>` : ''}
          </div>
        </article>`
      })
      .join('')}</div>`,
    'Projects',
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
  heroCinema,
  heroGallery,
  heroCreator,
  heroProduct,
  heroDeveloper,
  heroCampaign,
  showreelCinema,
  showreelSplit,
  videosGrid,
  videosRows,
  galleryMasonry,
  galleryStrip,
  socialsPlatforms,
  socialsStrip,
  campaignsCards,
  campaignsList,
  writingList,
  writingFeatures,
  automationsCards,
  automationsFlow,
  processSteps,
  projectsFilms,
  projectsCases,
  projectsDev,
}

export type SectionVariant = keyof typeof sectionRenderers
