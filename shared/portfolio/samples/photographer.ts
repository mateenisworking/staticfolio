import type { PortfolioContent } from '../types'
import { img, social, platform, project, profile, sample } from './base'

/** Sample content for a photographer — image-led series with real captions. */
export const photographerSample: PortfolioContent = sample({
  profile: profile({
    name: 'Isabel Ferreira',
    title: 'Editorial & documentary photographer',
    intro:
      'I photograph people at work and places at rest — long-form documentary series, editorial commissions and quiet commercial stills. Porto-based, working wherever the light is honest.',
    bio: `I started in newsrooms and it shows: I work fast, I work quietly, and I do not direct a scene into something it was not.

My long-term projects sit at the coast and in factories, where the work shapes the people. Editorial clients come to me for the same reason — reportage with a stillness to it, printed at full bleed.

Everything on this page was shot on medium format or 35mm and scanned by hand. Prints of most series are available in editions of ten.`,
    photoUrl: img('isabel-ferreira', 900, 1200),
    location: 'Porto, Portugal',
    email: 'isabel@example.com',
    availability: 'Booking editorial and commercial commissions',
    resumeUrl: 'https://example.com/isabel-ferreira-portfolio.pdf',
    socials: [
      social('Instagram', 'https://www.instagram.com/example.isabel.ferreira'),
      social('Behance', 'https://www.behance.net/example-isabel'),
      social('Print shop', 'https://example.com/prints'),
    ],
  }),
  projects: [
    project({
      title: 'Salt & Tide',
      category: 'Documentary series',
      description:
        'Four winters with the last fixed-net crews of the northern Portuguese coast — the boats at 4am, the mending hands, the harbours emptying a little more each year. Shot on 35mm across three fishing communities.',
      coverImage: img('salt-tide', 1400, 1000),
      images: [img('salt-tide-2', 1200, 1500), img('salt-tide-3', 1400, 1000), img('salt-tide-4', 1200, 1500), img('salt-tide-5', 1400, 1000)],
      url: 'https://example.com/salt-and-tide',
      date: '2021 — 2024',
      client: 'Self-initiated',
      metric: 'Exhibited at Serralves, 2024',
      role: 'Photography',
      featured: true,
    }),
    project({
      title: 'The Night Shift',
      category: 'Editorial commission',
      description:
        'A magazine commission on the people who keep a city running between midnight and six: bakers, nurses, printers, market porters. Twelve shifts, one flash, no staging.',
      coverImage: img('night-shift', 1400, 1000),
      images: [img('night-shift-2', 1400, 1000), img('night-shift-3', 1200, 1500), img('night-shift-4', 1400, 1000)],
      url: '',
      date: '2023',
      client: 'Revista Lume',
      metric: 'Cover story, issue 47',
      role: 'Commissioned photographer',
    }),
    project({
      title: 'Still Life with Ceramics',
      category: 'Commercial',
      description:
        'Product campaign for a family-run ceramics studio in Barcelos. Window light, raw linen, one day in the workshop — the glazes against grey stone rather than a seamless white.',
      coverImage: img('ceramics', 1400, 1000),
      images: [img('ceramics-2', 1400, 1000), img('ceramics-3', 1400, 1000), img('ceramics-4', 1200, 1500)],
      url: 'https://example.com/ceramics-campaign',
      date: '2024',
      client: 'Olaria do Norte',
      metric: 'Campaign ran across EU retail',
      role: 'Photography & lighting',
    }),
    project({
      title: 'Alentejo, August',
      category: 'Travel editorial',
      description:
        'The plains of Alentejo in the hardest month: harvest dust, white towns at siesta, olive rows going gold. Shot for a slow-travel annual over two weeks of 41-degree days.',
      coverImage: img('alentejo', 1400, 1000),
      images: [img('alentejo-2', 1400, 1000), img('alentejo-3', 1200, 1500), img('alentejo-4', 1400, 1000)],
      url: '',
      date: '2022',
      client: 'Cadence Annual',
      metric: '12-page feature',
      role: 'Photography',
    }),
    project({
      title: 'Backstage, Ballet',
      category: 'Performance',
      description:
        'A season with a contemporary ballet company, photographing everything except the stage: tape, calluses, the hallway pacing before entrances. The performance nobody claps for.',
      coverImage: img('ballet-backstage', 1400, 1000),
      images: [img('ballet-backstage-2', 1200, 1500), img('ballet-backstage-3', 1400, 1000), img('ballet-backstage-4', 1400, 1000), img('ballet-backstage-5', 1200, 1500)],
      url: '',
      date: '2023',
      client: 'Companhia Cirrus',
      metric: 'Season-long residency',
      role: 'Resident photographer',
    }),
    project({
      title: 'Portrait Sessions',
      category: 'Portraiture',
      description:
        'Ongoing portrait work: artists, chefs and founders photographed where they actually work, one light and ten minutes of conversation before the first frame. Selected commissions below.',
      coverImage: img('portraits', 1400, 1000),
      images: [img('portraits-2', 1200, 1500), img('portraits-3', 1200, 1500), img('portraits-4', 1400, 1000)],
      url: '',
      date: '2019 — Present',
      client: 'Various commissions',
      metric: 'Selected commissions',
      role: 'Photography',
    }),
  ],
  skills: [
    'Medium format',
    '35mm reportage',
    'Available light',
    'Editorial storytelling',
    'Product stills',
    'Film scanning & print',
  ],
  experience: [
    {
      id: 'exp_isabel_1',
      role: 'Photographer, editorial & documentary',
      company: 'Independent',
      start: '2017',
      end: 'Present',
      description: 'Long-form series and commissions for magazines, brands and cultural institutions.',
    },
    {
      id: 'exp_isabel_2',
      role: 'Staff photographer',
      company: 'Jornal do Norte',
      start: '2014',
      end: '2017',
      description: 'Daily news and features; learned to make one frame count.',
    },
  ],
  education: [
    {
      id: 'edu_isabel_1',
      school: 'Instituto Superior de Artes do Porto',
      degree: 'BA, Photography',
      start: '2010',
      end: '2014',
    },
  ],
  services: [
    {
      id: 'svc_isabel_1',
      title: 'Editorial commissions',
      description: 'Features, profiles and reportage for print or digital — planned fast, shot quietly.',
    },
    {
      id: 'svc_isabel_2',
      title: 'Commercial campaigns',
      description: 'Product and brand work with a documentary eye; art direction included if wanted.',
    },
    {
      id: 'svc_isabel_3',
      title: 'Portrait sessions',
      description: 'Environmental portraits at your studio or site, licensed for press and web.',
    },
    {
      id: 'svc_isabel_4',
      title: 'Fine art prints',
      description: 'Hand-numbered editions from the series on this page, printed on cotton rag.',
    },
  ],
  testimonials: [
    {
      id: 'tst_isabel_1',
      quote:
        'Isabel spent a whole shift with our crew before lifting the camera. When the issue printed, our porters recognised themselves — that had never happened.',
      author: 'Editor-in-Chief',
      role: 'Revista Lume',
    },
    {
      id: 'tst_isabel_2',
      quote:
        'The campaign photographs still stop customers in the shop two years later. Worth every minute of the one day she needed.',
      author: 'Miguel Andrade',
      role: 'Founder, Olaria do Norte',
    },
  ],
  achievements: [
    'Serralves Foundation — group exhibition, 2024',
    'Encontros da Imagem, Braga — selected, 2022',
    'PDNedu — Photo Annual selection, 2021',
  ],
  certifications: [],
  platforms: [
    platform('Instagram', '@isabel.example', 'https://www.instagram.com/example.isabel.ferreira', '38k followers'),
    platform('Behance', 'Isabel Ferreira', 'https://www.behance.net/example-isabel', '9.4k followers'),
  ],
})
