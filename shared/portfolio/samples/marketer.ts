import type { PortfolioContent } from '../types'
import { img, social, platform, project, profile, sample } from './base'

/**
 * Sample content for the digital marketer templates (Growth, Proof).
 * Case studies carry the metric, the client and the channel they came from.
 */
export const marketerSample: PortfolioContent = sample({
  profile: profile({
    name: 'Julian Reyes',
    title: 'Digital Marketing Consultant',
    intro:
      'Growth marketing for B2B and DTC brands — full-funnel programmes across SEO, paid and lifecycle, with dashboards that tell you what to do next week.',
    bio: `I have spent ten years turning marketing budgets into measurable revenue: five in-house at consumer brands and five as an independent consultant. I started as an analyst, so every programme I run begins with instrumentation — if a number cannot be trusted, it cannot be optimised.

My engagements look like this: a two-week audit, a 90-day plan with a forecast, and a weekly experiment cadence. I hand over dashboards and documentation at the end, which is why most clients keep the results long after they stop paying me.`,
    photoUrl: img('julian-portrait', 900, 1200),
    location: 'Chicago, IL (remote-first)',
    email: 'julian@example.com',
    availability: 'Two retainers open for Q3',
    resumeUrl: 'https://www.example.com/julian-reyes-growth-notes',
    socials: [
      social('LinkedIn', 'https://www.linkedin.com/in/julianreyes'),
      social('Growth Notes', 'https://www.example.com/growthnotes'),
    ],
  }),
  projects: [
    project({
      title: 'Organic search rebuild',
      category: 'SEO',
      client: 'Meridian Software',
      date: '2025',
      metric: '+164% organic traffic',
      description:
        'Rewrote the content architecture around fourteen buying-intent clusters, fixed a crawl-budget problem nobody had noticed, and rebuilt the blog briefs around real sales objections. Organic sessions went from 41k to 108k per month in three quarters.',
      url: 'https://www.example.com/case-studies/meridian-organic-search',
      coverImage: img('meridian-seo', 1200, 900),
      role: 'SEO programme lead',
      featured: true,
    }),
    project({
      title: 'Paid social restructure',
      category: 'Paid social',
      client: 'Halcyon Home',
      date: '2024',
      metric: '3.2x ROAS',
      description:
        'Consolidated forty underperforming ad sets into six creative angles tested weekly against a holdout group. Cut wasted spend by a third in the first month while scaling budget 60%. Blended ROAS moved from 1.4 to 3.2 over two quarters.',
      url: 'https://www.example.com/case-studies/halcyon-paid-social',
      coverImage: img('halcyon-paid', 1200, 900),
      role: 'Paid acquisition lead',
    }),
    project({
      title: 'Lifecycle rebuild',
      category: 'Lifecycle',
      client: 'Bloom & Vine',
      date: '2024',
      metric: '38% of revenue from email',
      description:
        'Replaced seventeen generic blasts with an eight-flow lifecycle system: welcome, browse abandon, post-purchase education and a genuinely useful monthly letter. Email went from 6% to 38% of store revenue while list churn dropped by half.',
      url: 'https://www.example.com/case-studies/bloom-and-vine-lifecycle',
      coverImage: img('bloom-vine-lifecycle', 1200, 900),
      role: 'Lifecycle strategy',
    }),
    project({
      title: 'DTC paid expansion',
      category: 'Paid social',
      client: 'Northgate Outfitters',
      date: '2023',
      metric: '−27% CAC',
      description:
        'Took a mature brand into three new paid channels without repeating the creative mistakes of channel one. Built the testing ladder, the creative brief template and the weekly budget-shuffle meeting. Customer acquisition cost fell 27% while volume grew.',
      url: 'https://www.example.com/case-studies/northgate-paid-expansion',
      coverImage: img('northgate-paid', 1200, 900),
      role: 'Growth consultant',
    }),
    project({
      title: 'Programmatic SEO engine',
      category: 'SEO',
      client: 'Fieldnote Guides',
      date: '2023',
      metric: '12 featured snippets',
      description:
        'Designed a template-driven content engine around genuinely useful local guides — not doorway pages. Shipped 240 pages, won twelve featured snippets and became the brand\'s only acquisition channel that does not need a monthly invoice.',
      url: 'https://www.example.com/case-studies/fieldnote-programmatic-seo',
      coverImage: img('fieldnote-seo', 1200, 900),
      role: 'SEO & content systems',
    }),
  ],
  platforms: [
    platform('LinkedIn', 'in/julianreyes', 'https://www.linkedin.com/in/julianreyes', '24k'),
    platform('Growth Notes', 'julian@growthnotes', 'https://www.example.com/growthnotes', '11k subscribers'),
  ],
  skills: [
    'GA4 & Looker Studio',
    'Google Ads',
    'Meta Ads Manager',
    'Ahrefs & Semrush',
    'Klaviyo',
    'HubSpot',
    'Conversion experimentation',
    'Attribution & modelling',
  ],
  experience: [
    {
      id: 'exp_1',
      role: 'Head of Growth',
      company: 'Northgate Outfitters',
      start: '2021',
      end: '2024',
      description:
        'Owned acquisition and retention across paid, SEO and lifecycle. Grew the team from two to seven and took blended CAC down 27% while revenue tripled.',
    },
    {
      id: 'exp_2',
      role: 'Performance Marketing Manager',
      company: 'Halcyon Home',
      start: '2018',
      end: '2021',
      description: 'Ran a seven-figure paid budget across search and social, and built the attribution model the finance team finally trusted.',
    },
    {
      id: 'exp_3',
      role: 'Marketing Analyst',
      company: 'Bright Pixel Agency',
      start: '2016',
      end: '2018',
      description: 'Dashboard work for twelve retainer clients — where I learned that the question behind the number matters more than the number.',
    },
  ],
  services: [
    {
      id: 'svc_audit',
      title: 'Growth audits',
      description: 'A two-week teardown of your funnel, analytics and spend, ending with a prioritised list of the ten things worth fixing first.',
    },
    {
      id: 'svc_paid',
      title: 'Paid acquisition',
      description: 'Search and social programmes run on a weekly test cadence, with creative briefs your team can keep producing against.',
    },
    {
      id: 'svc_seo',
      title: 'SEO programmes',
      description: 'Technical fixes, content architecture and briefs built around buying intent — compounding traffic, not vanity keywords.',
    },
    {
      id: 'svc_lifecycle',
      title: 'Lifecycle & retention',
      description: 'Email and in-app flows that treat existing customers as the cheapest revenue in the building, because they are.',
    },
  ],
  testimonials: [
    {
      id: 'tst_1',
      quote:
        'Julian found a crawl problem in week one that our agency had missed for a year. The SEO programme paid for itself before the quarter ended.',
      author: 'Dana Whitfield',
      role: 'VP Marketing, Meridian Software',
    },
    {
      id: 'tst_2',
      quote:
        'He is the only consultant who has ever shown us a forecast and then hit it. The dashboard he built is still our Monday morning meeting.',
      author: 'Rachel Osei',
      role: 'Co-founder, Bloom & Vine',
    },
  ],
  achievements: [
    'Speaker — Growth Marketing Summit, 2024',
    'Meta Certified Media Buying Professional',
    'Growth Notes newsletter, 11k weekly readers',
  ],
  certifications: ['Google Ads Search Certification', 'HubSpot Inbound Marketing'],
})
