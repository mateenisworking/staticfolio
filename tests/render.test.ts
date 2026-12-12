import { describe, expect, it } from 'vitest'
import { createDocument, normalizeDocument } from '../shared/portfolio/document'
import { renderPortfolio } from '../shared/portfolio/render'
import { templates } from '../shared/portfolio/templates'
import type { PortfolioDocument } from '../shared/portfolio/types'

describe('static generation', () => {
  for (const template of templates) {
    it(`renders ${template.id} as a standalone static page`, () => {
      const doc = createDocument(template.id)
      const result = renderPortfolio(doc, { branding: true })

      expect(result.html.startsWith('<!DOCTYPE html>')).toBe(true)
      expect(result.html).toContain('<title>')
      expect(result.html).toContain('name="description"')
      expect(result.html).toContain('application/ld+json')
      expect(result.html).not.toContain('/api/')
      expect(result.html).not.toMatch(/<script[^>]+src=/i)
      expect(result.html).not.toContain('localhost')
      expect(result.html).toContain('Made with')

      const paths = result.files.map((f) => f.path)
      expect(paths).toEqual(expect.arrayContaining(['index.html', 'favicon.svg', 'robots.txt']))
      expect(paths).not.toContain('_headers')
    })

    it(`renders every default section of ${template.id}`, () => {
      const doc = createDocument(template.id)
      const html = renderPortfolio(doc).html
      for (const sectionId of template.defaultSections) {
        expect(html).toContain(`data-section="${sectionId}"`)
      }
    })
  }

  it('omits disabled and empty sections instead of rendering broken layouts', () => {
    const doc = createDocument('atelier')
    doc.presentation.sections = doc.presentation.sections.map((s) => (s.id === 'projects' ? { ...s, enabled: false } : s))
    expect(renderPortfolio(doc).html).not.toContain('data-section="projects"')

    const empty = createDocument('atelier', { sample: false })
    const html = renderPortfolio(empty).html
    expect(html).toContain('data-section="hero"')
    expect(html).not.toContain('data-section="projects"')
    expect(html).not.toContain('data-section="about"')
  })

  it('respects the configured section order', () => {
    const doc = createDocument('signal')
    doc.presentation.sections = [...doc.presentation.sections].reverse()
    const html = renderPortfolio(doc).html
    const first = html.indexOf('data-section="hero"')
    const last = html.indexOf('data-section="contact"')
    expect(first).toBeGreaterThan(last)
  })

  it('escapes user content', () => {
    const doc: PortfolioDocument = normalizeDocument({
      ...createDocument('atelier'),
      content: {
        ...createDocument('atelier').content,
        profile: { ...createDocument('atelier').content.profile, name: '<script>alert(1)</script>', intro: '"><img src=x onerror=alert(1)>' },
      },
    })
    const html = renderPortfolio(doc).html
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).not.toContain('onerror=alert(1)>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('adds canonical, Open Graph and sitemap data when published', () => {
    const doc = createDocument('folio')
    const result = renderPortfolio(doc, { siteUrl: 'https://mara.pages.dev' })
    expect(result.html).toContain('<link rel="canonical" href="https://mara.pages.dev"/>')
    expect(result.html).toContain('property="og:url"')
    expect(result.files.map((f) => f.path)).toContain('sitemap.xml')
  })

  it('removes the Staticfolio badge on paid plans', () => {
    const doc = createDocument('studio')
    expect(renderPortfolio(doc, { branding: true }).html).toContain('Made with')
    expect(renderPortfolio(doc, { branding: false }).html).not.toContain('Made with')
  })

  it('only embeds YouTube and Vimeo through privacy-conscious players', () => {
    const doc = createDocument('reel')
    doc.content.projects[0]!.videoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    doc.content.projects[1]!.videoUrl = 'https://vimeo.com/76979871'
    const html = renderPortfolio(doc).html
    expect(html).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ')
    expect(html).toContain('player.vimeo.com/video/76979871?dnt=1')
    expect(html).not.toContain('youtube.com/watch?v=')
  })

  it('rejects unsafe image and link URLs at render time', () => {
    const doc = createDocument('aperture')
    doc.content.projects[0]!.coverImage = 'javascript:alert(1)'
    doc.content.profile.socials = [{ id: 'x', label: 'bad', url: 'javascript:alert(1)' }]
    const html = renderPortfolio(doc).html
    expect(html).not.toContain('javascript:')
  })
})
