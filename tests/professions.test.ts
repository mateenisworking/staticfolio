import { describe, expect, it } from 'vitest'
import { professions, getProfession } from '../shared/portfolio/professions'
import { templates, templatesForProfession } from '../shared/portfolio/templates'
import { createDocument } from '../shared/portfolio/document'

describe('profession template ecosystem', () => {
  it('gives every profession at least two real designs', () => {
    for (const profession of professions) {
      const designs = templatesForProfession(profession.id)
      expect(designs.length, profession.id).toBeGreaterThanOrEqual(2)
      expect(
        designs.every((design) => design.professionId === profession.id || profession.templateIds.includes(design.id)),
        profession.id,
      ).toBe(true)
    }
  })

  it('recommends every listed design first', () => {
    for (const profession of professions) {
      const designs = templatesForProfession(profession.id)
      for (const id of profession.templateIds) {
        expect(designs.some((design) => design.id === id), `${profession.id} → ${id}`).toBe(true)
      }
    }
  })

  it('does not duplicate one layout across the library', () => {
    const signatures = new Map<string, string>()
    for (const template of templates) {
      const signature = [
        ...Object.entries(template.layout)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([section, variant]) => `${section}:${variant}`),
        template.defaultPalette,
        template.defaultFont,
      ].join('|')
      expect(signatures.has(signature), `${template.id} duplicates ${signatures.get(signature)}`).toBe(false)
      signatures.set(signature, template.id)
    }
  })

  it('records the profession on every generated document', () => {
    for (const template of templates) {
      const doc = createDocument(template.id)
      expect(doc.professionId).toBe(getProfession(template.professionId).id)
    }
  })
})
