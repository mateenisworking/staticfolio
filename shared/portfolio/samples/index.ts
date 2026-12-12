import type { ProfessionId, PortfolioContent } from '../types'
import { videoEditorSample } from './video-editor'
import { contentCreatorSample } from './content-creator'
import { graphicDesignerSample } from './graphic-designer'
import { uiUxSample } from './ui-ux'
import { developerSample } from './developer'
import { photographerSample } from './photographer'
import { socialMediaSample } from './social-media'
import { marketerSample } from './marketer'
import { motionSample } from './motion'
import { writerSample } from './writer'
import { automationSample } from './automation'
import { freelancerSample } from './freelancer'

export const professionSamples: Record<ProfessionId, PortfolioContent> = {
  'video-editor': videoEditorSample,
  'content-creator': contentCreatorSample,
  'graphic-designer': graphicDesignerSample,
  'ui-ux-designer': uiUxSample,
  developer: developerSample,
  photographer: photographerSample,
  'social-media-manager': socialMediaSample,
  'digital-marketer': marketerSample,
  'motion-designer': motionSample,
  writer: writerSample,
  'ai-automation': automationSample,
  freelancer: freelancerSample,
  other: freelancerSample,
}
