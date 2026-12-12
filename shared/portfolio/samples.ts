import type { PortfolioContent } from './types'
import { getTemplate } from './templates'
import { professionSamples } from './samples/index'

/**
 * Demonstration content for each profession. It is clearly sample content:
 * the editor marks it as such and publishing warns until it is replaced.
 * Images are stable public placeholders (picsum.photos) and videos are
 * public sample films embedded through privacy-conscious players.
 */
export function sampleContent(templateId: string): PortfolioContent {
  const template = getTemplate(templateId)
  const source = professionSamples[template.professionId] ?? professionSamples.freelancer
  return JSON.parse(JSON.stringify(source)) as PortfolioContent
}
