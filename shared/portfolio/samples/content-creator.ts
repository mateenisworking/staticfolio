import type { PortfolioContent } from '../types'
import { img, yt, social, platform, project, profile, sample } from './base'

/**
 * Content creator sample content: platform-led, video-first, with the
 * follower counts that carry the pitch to brands.
 */
export const contentCreatorSample: PortfolioContent = sample({
  profile: profile({
    name: 'Nadia Byrne',
    title: 'Food & Travel Creator',
    intro:
      'I make videos about where people actually eat — markets, hole-in-the-wall counters and the grandmothers who run them. New episodes on YouTube every Sunday, shorter chaos on TikTok most days.',
    bio:
      'I started filming market stalls on my phone in 2021 while working as a line cook in Lisbon. Three years later the channel is my full-time job: long-form travel episodes on YouTube, daily shorts on TikTok, and a newsletter where I publish the recipes I could not fit into a video.\n\nI work with a small rotating crew but I still shoot half of everything myself, and I edit every long-form episode. Brands hire me because the audience trusts the recommendations — I only feature places I would take my own friends, and I say so in every brief.',
    photoUrl: img('nadia-byrne-portrait', 900, 1120),
    location: 'Lisbon, PT',
    email: 'partnerships@nadiabyrne.example.com',
    availability: 'Sponsored slots open from November 2025',
    socials: [
      social('YouTube', 'https://youtube.com'),
      social('TikTok', 'https://tiktok.com'),
      social('Instagram', 'https://instagram.com'),
      social('Newsletter', 'https://buttondown.com'),
    ],
  }),
  platforms: [
    platform('YouTube', '@nadiabyrne', 'https://youtube.com', '214K subscribers'),
    platform('TikTok', '@nadia.eats', 'https://tiktok.com', '486K followers'),
    platform('Instagram', '@nadiabyrne', 'https://instagram.com', '132K followers'),
    platform('Newsletter', 'The Sunday Pot', 'https://buttondown.com', '18K readers'),
  ],
  projects: [
    project({
      title: 'Eating Lisbon for Three Days on €40',
      category: 'Travel episode',
      description:
        'The video that still gets emailed to me weekly: three days, forty euros, zero tourist traps. Shot solo over a long weekend and edited in ten days.',
      coverImage: img('lisbon-three-days', 1400, 790),
      videoUrl: yt('aqz-KE-bpKQ'),
      date: '2025',
      client: 'Self-produced',
      role: 'Host, camera & edit',
      metric: '1.8M views — the channel’s biggest episode',
      featured: true,
    }),
    project({
      title: 'Kyoto at 5am: The Fish Markets Before Sunrise',
      category: 'Travel episode',
      description:
        'A quiet, almost wordless episode filmed in the wholesale markets before the tourists wake up. Partnered with the tourism board, editorial control stayed with me.',
      coverImage: img('kyoto-markets', 1400, 790),
      videoUrl: yt('LXb3EKWsInQ'),
      date: '2025',
      client: 'Kyoto City Tourism',
      role: 'Host, camera & edit',
      metric: '940K views and a 12% newsletter signup rate',
    }),
    project({
      title: 'One-Pan Dinners, Four Weeks',
      category: 'Series',
      description:
        'A four-part collaboration with a cookware brand: twenty-eight dinners, one pan, real timing. The integration is the pan — no hard sell, and the comments mostly asked for recipes.',
      coverImage: img('one-pan-series', 1400, 790),
      videoUrl: yt('eRsGyueVLvQ'),
      date: '2025',
      client: 'Hearth Cookware',
      role: 'Host, camera & edit',
      metric: 'Brand’s highest-performing creator campaign of 2025',
    }),
    project({
      title: 'The Sunday Pot: Recipe Archive',
      category: 'Newsletter',
      description:
        'The written half of the channel — every recipe from the videos, plus the failures. It exists because the comment section asked for it, twice a week.',
      coverImage: img('sunday-pot', 1400, 790),
      url: 'https://buttondown.com',
      date: '2024',
      client: 'Independent',
      role: 'Writer & photographer',
      metric: '18K subscribers, 61% average open rate',
    }),
    project({
      title: '48-Hour Pasta: From Flour to Table',
      category: 'Cooking episode',
      description:
        'Two days of dough, one table, six friends. The most-shared video on my TikTok and proof that slow content works on fast platforms.',
      coverImage: img('pasta-48h', 1400, 790),
      videoUrl: yt('ScMzIvxBSi4'),
      date: '2024',
      client: 'Self-produced',
      role: 'Host, camera & edit',
      metric: '3.2M views on TikTok',
    }),
    project({
      title: 'Kitchen Reset: Organising a Real Cook’s Kitchen',
      category: 'Brand partnership',
      description:
        'A storage-brand partnership built around my actual mess of a kitchen. We filmed the before honestly, which is why the after worked.',
      coverImage: img('kitchen-reset', 1400, 790),
      videoUrl: yt('YE7VzlLtp-4'),
      date: '2024',
      client: 'Rye & Co. Storage',
      role: 'Host & edit',
      metric: 'Sold out the featured range in nine days',
    }),
  ],
  skills: [
    'Long-form YouTube editing',
    'Short-form & TikTok',
    'Food photography',
    'Recipe development',
    'Lighting for small kitchens',
    'Audience analytics',
  ],
  services: [
    {
      id: 'svc1',
      title: 'Brand integrations',
      description: 'Product placements and dedicated episodes that keep the audience’s trust — I only take on food and travel brands I use.',
    },
    {
      id: 'svc2',
      title: 'Recipe development',
      description: 'Original recipes developed, tested and photographed for your product or campaign, delivered with video-ready steps.',
    },
    {
      id: 'svc3',
      title: 'Content consulting',
      description: 'Channel audits and hour-long sessions on what is working, what is not, and what to film next month.',
    },
  ],
  testimonials: [
    {
      id: 'tst1',
      quote:
        'Our brief said "authentic" like every brief does. Nadia actually delivered it — the comments thought the video was unpaid, and the pan sold out anyway.',
      author: 'Iris Kwon',
      role: 'Brand Lead, Hearth Cookware',
    },
    {
      id: 'tst2',
      quote:
        'She edited our city into her best-performing episode and gave us the least touristy tourism campaign we have ever run. We rebooked within a week.',
      author: 'Kenji Mori',
      role: 'Partnerships, Kyoto City Tourism',
    },
    {
      id: 'tst3',
      quote:
        'The only creator whose newsletter I read the day it arrives. Her audience isn’t rented — it shows up.',
      author: 'Paulo Andres',
      role: 'Founder, Rye & Co. Storage',
    },
  ],
  achievements: [
    'Shorty Awards finalist, Food & Drink (2025)',
    'Webby honoree, Best Editing (2024)',
  ],
  certifications: ['Food safety & handling certificate, level 2'],
})
