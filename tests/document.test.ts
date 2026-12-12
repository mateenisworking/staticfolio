import { describe, expect, it } from 'vitest'
import { applyTemplate, createDocument, isSampleContent, normalizeDocument, url } from '../shared/portfolio/document'
import { templates } from '../shared/portfolio/templates'

describe('portfolio document', () => {
  it('creates a sample document for every template', () => {
    for (const template of templates) {
      const doc = createDocument(template.id)
      expect(doc.schemaVersion).toBe(1)
      expect(doc.presentation.templateId).toBe(template.id)
      expect(doc.content.projects.length).toBeGreaterThan(0)
      expect(doc.presentation.sections.every((s) => template.supportedSections.includes(s.id))).toBe(true)
      expect(isSampleContent(doc)).toBe(true)
    }
  })

  it('keeps content when switching templates', () => {
    const doc = createDocument('atelier')
    const originalProjects = JSON.parse(JSON.stringify(doc.content.projects))
    const switched = applyTemplate(doc, 'signal')
    expect(switched.presentation.templateId).toBe('signal')
    expect(switched.content.projects).toEqual(originalProjects)
    expect(switched.content.profile.name).toBe(doc.content.profile.name)
    expect(switched.presentation.sections.every((s) => templates.find((t) => t.id === 'signal')!.supportedSections.includes(s.id))).toBe(true)
  })

  it('drops unsupported sections but keeps the rest when switching', () => {
    const doc = createDocument('atelier')
    doc.presentation.sections.push({ id: 'education', enabled: true })
    const switched = applyTemplate(doc, 'aperture')
    expect(switched.presentation.sections.some((s) => s.id === 'education')).toBe(false)
    expect(switched.presentation.sections.some((s) => s.id === 'projects')).toBe(true)
  })

  it('normalizes untrusted input and rejects unsafe URLs', () => {
    const doc = normalizeDocument({
      schemaVersion: 999,
      presentation: { templateId: 'not-real', sections: [{ id: 'hero', enabled: true }, { id: 'nonsense', enabled: true }] },
      content: {
        profile: {
          name: 'A'.repeat(200),
          email: 'not-an-email',
          photoUrl: 'javascript:alert(1)',
          socials: [{ label: 'x', url: 'data:text/html,hi' }, { label: 'GitHub', url: 'https://github.com/x' }],
        },
        projects: [{ id: 'p1', title: 'X'.repeat(400), coverImage: 'ftp://example.com/a.png' }],
        skills: ['Go', 'Go', 42],
      },
    })
    expect(doc.presentation.templateId).toBe('atelier')
    expect(doc.content.profile.name.length).toBe(80)
    expect(doc.content.profile.email).toBe('')
    expect(doc.content.profile.photoUrl).toBe('')
    expect(doc.content.profile.socials).toHaveLength(1)
    expect(doc.content.projects[0]!.title.length).toBe(120)
    expect(doc.content.projects[0]!.coverImage).toBe('')
    expect(doc.content.skills).toEqual(['Go', 'Go'])
    expect(doc.presentation.sections.some((s) => (s.id as string) === 'nonsense')).toBe(false)
    expect(doc.schemaVersion).toBe(1)
  })

  it('caps collection sizes', () => {
    const doc = normalizeDocument({
      content: { projects: Array.from({ length: 500 }, (_, i) => ({ title: `P${i}` })) },
    })
    expect(doc.content.projects.length).toBe(60)
  })

  it('validates URLs', () => {
    expect(url('https://example.com/a')).toBe('https://example.com/a')
    expect(url('http://example.com')).toBe('http://example.com/')
    expect(url('javascript:alert(1)')).toBe('')
    expect(url('data:image/png;base64,xx')).toBe('')
    expect(url('not a url')).toBe('')
  })

  it('detects edited content', () => {
    const doc = createDocument('folio')
    expect(isSampleContent(doc)).toBe(true)

    // Onboarding personalises the name but keeps the sample projects, so the
    // warning must stay until the work itself is replaced.
    doc.content.profile.name = 'Someone Else'
    expect(isSampleContent(doc)).toBe(true)

    doc.content.projects[0]!.title = 'A real project'
    expect(isSampleContent(doc)).toBe(false)
  })
})
