import type { PortfolioContent } from '../types'
import { img, social, project, profile, sample } from './base'

/**
 * Sample content for a freelancer selling a clear set of services.
 * The offer comes first, the work backs it up, and the experience
 * section proves the practice has been running for years.
 */
export const freelancerSample: PortfolioContent = sample({
  profile: profile({
    name: 'Jonas Feldt',
    title: 'Brand & Web Designer',
    intro:
      'I work with founders and small teams who need one person they can trust with how they look online. Clear offer, clear timeline, no agency overhead — brand, website and the bits in between, designed end to end.',
    bio:
      'Twelve years in design, the last six on my own. I’ve been the in-house designer at a furniture maker and the senior designer at a studio, so I know both sides of the table: what a small business actually needs, and how studios charge for extras you don’t.\n\nMy favourite projects are the ones where a founder says “we just need it to feel like us”. That usually means a tight identity, a site that loads fast and reads clearly, and packaging or decks that match. I take on four projects at a time so each one gets real attention.',
    photoUrl: img('freelancer-portrait', 800, 1000),
    location: 'Gothenburg, SE',
    email: 'jonas@example.com',
    availability: 'Taking projects from May',
    resumeUrl: '',
    showreelUrl: '',
    socials: [
      social('Website', 'https://jonasfeldt.example.com'),
      social('Instagram', 'https://www.instagram.com/jonasfeldt.design'),
      social('Dribbble', 'https://dribbble.com/jonasfeldt'),
    ],
  }),
  projects: [
    project({
      title: 'Norr & Sons rebrand',
      category: 'Brand identity · Web',
      description:
        'A third-generation joinery shop doing beautiful work with a website from 2011. We rebuilt the identity around their hand-drawn workshop marks, photographed the actual workshop instead of stock imagery, and shipped a simple site that tells one story: made here, by these people. Enquiries doubled within the first quarter, and the founders finally hand out business cards.',
      metric: 'Enquiries up 60%',
      client: 'Norr & Sons, joinery',
      role: 'Identity, art direction, web design',
      date: '2024',
      coverImage: img('freelancer-norr', 1200, 900),
      url: 'https://norrsons.example.com',
      featured: true,
    }),
    project({
      title: 'Café Lumen identity & menus',
      category: 'Identity · Print',
      description:
        'A neighbourhood café with great coffee and a logo their cousin made. The new identity leans on a warm off-white, a single accent the colour of their house roast, and menus designed to be reprinted in-house when the offerings change. Launch weekend sold out both days, and the menus have survived four seasonal reprint cycles already.',
      metric: 'Launch weekend sold out',
      client: 'Café Lumen',
      role: 'Identity & print design',
      date: '2023',
      coverImage: img('freelancer-lumen', 1200, 900),
      url: '',
    }),
    project({
      title: 'Treeline Analytics website',
      category: 'Web design · Build',
      description:
        'A three-person analytics consultancy whose site read like a software manual. We rewrote the structure around three clear services, cut the page count from fourteen to five, and let the charts do the talking. Bounce rate dropped by a third because people finally understand what the company sells within one scroll.',
      metric: 'Bounce rate down 34%',
      client: 'Treeline Analytics',
      role: 'Design & build',
      date: '2023',
      coverImage: img('freelancer-treeline', 1200, 900),
      url: '',
    }),
    project({
      title: 'Fable Coffee packaging refresh',
      category: 'Packaging',
      description:
        'Fable had great coffee and shelves it disappeared into. New packaging keeps their illustrated fables but moves the bean origin, roast date and tasting notes to the front — the three things their customers actually read. Retail listings have doubled since the redesign landed.',
      metric: 'Retail listings doubled',
      client: 'Fable Coffee Roasters',
      role: 'Packaging design',
      date: '2022',
      coverImage: img('freelancer-fable', 1200, 900),
      url: '',
    }),
  ],
  skills: [
    'Brand identity',
    'Web design',
    'Packaging',
    'Art direction',
    'Figma',
    'Editorial layout',
    'Design systems for small teams',
    'Client workshop facilitation',
  ],
  services: [
    {
      id: 'svc_identity',
      title: 'Brand identity',
      description:
        'A complete identity in four weeks: logo, palette, type, imagery direction and a one-page usage guide. Designed for teams of one to twenty, priced as a fixed package.',
    },
    {
      id: 'svc_web',
      title: 'Website design & build',
      description:
        'A five-to-seven page site designed in Figma and built to load fast. You get the files, the keys and a walkthrough — no dependency on me to change a headline.',
    },
    {
      id: 'svc_retainer',
      title: 'Design retainer',
      description:
        'For teams who need a designer on tap but not on payroll. A set number of hours each month for whatever comes up — decks, campaigns, packaging tweaks, new pages.',
    },
    {
      id: 'svc_audit',
      title: 'Design audit & consulting',
      description:
        'A half-day review of everything your customers see, followed by a prioritised list of fixes. Useful before a big decision, not just after one.',
    },
  ],
  experience: [
    {
      id: 'exp_independent',
      role: 'Independent designer',
      company: 'Jonas Feldt Studio',
      start: '2019',
      end: 'Present',
      description: '40+ projects for founders, cafés, makers and consultancies across the Nordics and UK.',
    },
    {
      id: 'exp_senior',
      role: 'Senior designer',
      company: 'Fieldwork Studio',
      start: '2015',
      end: '2019',
      description: 'Led identity and packaging projects for retail and hospitality clients up to 12-week engagements.',
    },
    {
      id: 'exp_inhouse',
      role: 'In-house designer',
      company: 'Möbel & Co. furniture',
      start: '2012',
      end: '2015',
      description: 'Everything from catalogue spreads to trade fair booths — the school of shipping something every week.',
    },
  ],
  testimonials: [
    {
      id: 'tst_norr',
      quote:
        'Jonas asked better questions in our first call than the agency we paid for a year. The rebrand didn’t just change our look — it changed how we talk about ourselves.',
      author: 'Anders Norr',
      role: 'Co-owner, Norr & Sons',
    },
    {
      id: 'tst_lumen',
      quote:
        'He designed menus we can reprint ourselves, which sounds small until you change a menu every month. Practical and beautiful, in that order.',
      author: 'Sofia Marek',
      role: 'Owner, Café Lumen',
    },
    {
      id: 'tst_treeline',
      quote:
        'We went from explaining what we do on every call to just sending people to the site. The first month after launch was our best ever for inbound.',
      author: 'Hanna Ek',
      role: 'Founder, Treeline Analytics',
    },
  ],
  achievements: [
    'Swedish Design Award nominee, packaging — 2023',
    'Featured work, Behance graphic design gallery',
  ],
})
