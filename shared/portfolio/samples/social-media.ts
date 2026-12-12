import type { PortfolioContent } from '../types'
import { img, social, platform, project, profile, sample } from './base'

/**
 * Sample content for the social media manager templates (Pulse, Reach).
 * Campaigns carry the numbers that matter; platforms carry the audience.
 */
export const socialMediaSample: PortfolioContent = sample({
  profile: profile({
    name: 'Nadia Brooks',
    title: 'Social Media Manager',
    intro:
      'I plan, produce and run social for consumer brands — the kind of always-on content that turns casual scrollers into a community that actually buys.',
    bio: `Eight years in social, four of them in-house at consumer brands before I went independent. I started in community management, which is still where the best insights come from: the comment section tells you what the audience wants before any dashboard does.

These days I run small, focused engagements — one brand at a time, a 90-day calendar, and a weekly reporting rhythm that shows what worked and what we are changing. Short-form video is my strongest channel, but I will always pick the platform that fits the brand over the one that is merely loud.`,
    photoUrl: img('nadia-portrait', 900, 1200),
    location: 'Austin, TX',
    email: 'nadia@example.com',
    availability: 'Taking one new brand for Q3',
    resumeUrl: 'https://www.example.com/nadia-brooks-press-kit',
    socials: [
      social('LinkedIn', 'https://www.linkedin.com/in/nadiabrooks'),
      social('Instagram', 'https://www.instagram.com/nadia.builds'),
      social('Newsletter', 'https://www.example.com/thesocialdesk'),
    ],
  }),
  projects: [
    project({
      title: 'Clear Skin Summer launch',
      category: 'Product launch',
      client: 'Sunroom Skincare',
      date: 'Jun 2025',
      metric: '+182% reach',
      description:
        'A six-week launch built around a UGC "bare face diary" series, seeded with 14 micro-creators. I rewrote the caption system, built the roll-out calendar and ran the daily engagement during the peak two weeks. Reach grew 182% over the previous launch with no paid spend.',
      url: 'https://www.example.com/case-studies/sunroom-clear-skin-summer',
      coverImage: img('sunroom-launch', 1200, 900),
      role: 'Strategy & production',
      featured: true,
    }),
    project({
      title: 'Trail Notes series',
      category: 'Always-on content',
      client: 'Terra Trail',
      date: 'Feb 2025',
      metric: '3.4M organic views',
      description:
        'A weekly short-form series where hikers film one minute from the trail. I designed the format, built the submission pipeline and edited the first twelve episodes. The series became the brand\'s top-performing content in four years and now runs without me.',
      url: 'https://www.example.com/case-studies/terra-trail-trail-notes',
      coverImage: img('terra-trail-notes', 1200, 900),
      role: 'Series development',
    }),
    project({
      title: 'Café rebrand rollout',
      category: 'Brand campaign',
      client: 'Fern & Oak Coffee',
      date: 'Oct 2024',
      metric: '12k new followers',
      description:
        'Six stores, one new identity and a feed that needed to sound like a neighbourhood café again. I built the launch content plan, trained the store teams on stories and wrote the voice guide they still use. Twelve thousand followers arrived in ten weeks, most of them from within a fifteen-minute drive of a store.',
      url: 'https://www.example.com/case-studies/fern-and-oak-rebrand',
      coverImage: img('fern-oak-rebrand', 1200, 900),
      role: 'Content strategy & training',
    }),
    project({
      title: 'Community sprint',
      category: 'Community management',
      client: 'Ledger Live',
      date: 'May 2024',
      metric: '2.8x engagement',
      description:
        'A finance app with a silent comment section. I ran a four-week sprint: a reply SLA, a weekly AMA thread and a moderation guide that let the support team keep the tone after the sprint ended. Engagement rate per post went from 1.1% to 3.1% and stayed there.',
      url: 'https://www.example.com/case-studies/ledger-live-community',
      coverImage: img('ledger-live-community', 1200, 900),
      role: 'Community lead',
    }),
  ],
  platforms: [
    platform('Instagram', '@nadia.builds', 'https://www.instagram.com/nadia.builds', '148k'),
    platform('TikTok', '@nadiabrooks', 'https://www.tiktok.com/@nadiabrooks', '96k'),
    platform('YouTube', 'The Social Desk', 'https://www.youtube.com/@thesocialdesk', '54k'),
    platform('LinkedIn', 'in/nadiabrooks', 'https://www.linkedin.com/in/nadiabrooks', '31k'),
  ],
  skills: [
    'Content strategy',
    'Reels & TikTok',
    'Copywriting',
    'Community management',
    'Creator partnerships',
    'Paid boosting',
    'Social listening',
    'Analytics & reporting',
  ],
  services: [
    {
      id: 'svc_strategy',
      title: 'Social strategy',
      description:
        'Audience research, channel picks and a 90-day calendar with clear pillars, posting cadence and goals we can actually measure.',
    },
    {
      id: 'svc_content',
      title: 'Content production',
      description:
        'Short-form video, carousels and copy written in the brand voice, batched monthly so the feed never goes quiet on a busy week.',
    },
    {
      id: 'svc_community',
      title: 'Community management',
      description:
        'Daily replies, comment triage and moderation guidelines that keep the tone warm, the trolls contained and the regulars coming back.',
    },
  ],
  testimonials: [
    {
      id: 'tst_1',
      quote:
        'Nadia rebuilt our social presence from the ground up — reach tripled, and more importantly, our comment section finally sounds like our brand.',
      author: 'Maya Chen',
      role: 'Founder, Sunroom Skincare',
    },
    {
      id: 'tst_2',
      quote:
        'She treats social like a channel with a budget and a goal, not a mood board. The weekly reports alone were worth the retainer.',
      author: 'Tom Ferris',
      role: 'VP Marketing, Terra Trail',
    },
    {
      id: 'tst_3',
      quote:
        'The first manager we have worked with who leaves documentation behind, so nothing fell apart when she went on holiday.',
      author: 'Priya Anand',
      role: 'Head of Brand, Fern & Oak',
    },
  ],
  certifications: ['Meta Certified Media Buying Professional', 'Google Analytics 4 Certification'],
})
