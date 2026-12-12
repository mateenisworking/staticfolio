import type { PortfolioContent } from '../types'
import { img, social, project, profile, sample } from './base'

/**
 * Graphic designer sample content: identity, packaging, editorial and the
 * visual systems behind them.
 */
export const graphicDesignerSample: PortfolioContent = sample({
  profile: profile({
    name: 'Sofia Marchetti',
    title: 'Graphic Designer — Identity & Print',
    intro:
      'I design identities, packaging and printed matter for food producers, publishers and small institutions. Mostly type-first, mostly on uncoated paper, always with the printer on speed dial.',
    bio:
      'I trained in Milan and spent five years at a packaging studio before going independent. My favourite kind of brief is a small producer with a good product and no visual language yet — a bakery, a winery, a one-room museum — where the identity has to work on a shelf, a door sign and a shipping box.\n\nI care about production details most clients never think about: which Pantone survives a kraft board, how a spine breaks when a book opens flat, what a foil stamp costs per sheet. I deliver print-ready files and I go to press checks, because the proof is where a design becomes real.',
    photoUrl: img('sofia-marchetti-portrait', 900, 1120),
    location: 'Milan, IT',
    email: 'studio@sofiamarchetti.example.com',
    availability: 'Taking identity projects for early 2026',
    socials: [
      social('Instagram', 'https://instagram.com'),
      social('Behance', 'https://behance.net'),
      social('Are.na', 'https://are.na'),
    ],
  }),
  projects: [
    project({
      title: 'Forno Bruno',
      category: 'Brand identity',
      description:
        'Identity for a third-generation Milanese bakery moving to its own storefront. The wordmark is redrawn from a 1950s delivery ledger found in the basement; the system runs on kraft and one warm red.',
      coverImage: img('forno-bruno', 1400, 1050),
      date: '2025',
      client: 'Forno Bruno',
      role: 'Identity, packaging & signage',
      metric: 'Bread sales up 30% in the first quarter after opening',
      featured: true,
    }),
    project({
      title: 'Colle al Vento — Natural Wine Labels',
      category: 'Packaging',
      description:
        'Six labels for a family winery that refuses varietal names. Each label carries only the slope the grapes grew on, printed letterpress in a single ink on cotton stock.',
      coverImage: img('colle-al-vento', 1400, 1050),
      date: '2025',
      client: 'Colle al Vento',
      role: 'Label design & press supervision',
      metric: 'Range picked up by two national distributors within six months',
    }),
    project({
      title: 'Meridiana Magazine — Issues 12–19',
      category: 'Editorial design',
      description:
        'Art direction and layout system for a biannual architecture magazine. A four-column grid, two typefaces and one rule: no image crosses the gutter without earning it.',
      coverImage: img('meridiana-magazine', 1400, 1050),
      date: '2024',
      client: 'Meridiana Editrice',
      role: 'Art direction & layout',
      metric: 'Newsstand sales up 18% across the redesigned issues',
    }),
    project({
      title: 'Jazz sul Fiume — Poster Series',
      category: 'Print & posters',
      description:
        'Summer poster series for a riverside jazz festival. One poster per act, screen-printed in two colours, the type set larger every year the festival survived.',
      coverImage: img('jazz-posters', 1400, 1050),
      date: '2024',
      client: 'Jazz sul Fiume',
      role: 'Design & print production',
      metric: 'Poster sets sold out three years running',
    }),
    project({
      title: 'Museo del Cucito',
      category: 'Identity & wayfinding',
      description:
        'Identity and signage for a small sewing-history museum. The mark is a running stitch, and the wayfinding is embroidered directly onto the wall panels.',
      coverImage: img('museo-cucito', 1400, 1050),
      date: '2023',
      client: 'Museo del Cucito',
      role: 'Identity & wayfinding design',
      metric: 'Visitor numbers doubled over the first season',
    }),
    project({
      title: 'Terre Noire — Annual Report',
      category: 'Print & data',
      description:
        'A 120-page annual report for an agricultural cooperative, with charts drawn by hand and printed in two Pantones on recycled stock. Budget was small; ambition was not.',
      coverImage: img('terre-noire-report', 1400, 1050),
      date: '2023',
      client: 'Cooperativa Terre Noire',
      role: 'Design & production',
      metric: '',
    }),
  ],
  skills: [
    'Typography',
    'Brand identity systems',
    'Packaging & label design',
    'Editorial layout',
    'Print production',
    'Type design',
  ],
  experience: [
    {
      id: 'exp1',
      role: 'Independent designer',
      company: 'Studio Marchetti',
      start: '2021',
      end: 'Present',
      description: 'Identity, packaging and editorial work for producers, publishers and small institutions across Italy.',
    },
    {
      id: 'exp2',
      role: 'Senior packaging designer',
      company: 'Cartotypes, Milan',
      start: '2017',
      end: '2021',
      description: 'Food and beverage packaging, from concept through to press checks at the plant.',
    },
    {
      id: 'exp3',
      role: 'Designer',
      company: 'Edizioni Minima',
      start: '2015',
      end: '2017',
      description: 'Book covers and interior layouts for a small architecture publisher.',
    },
  ],
  education: [
    {
      id: 'edu1',
      school: 'Politecnico di Milano',
      degree: 'BA Communication Design',
      start: '2011',
      end: '2015',
    },
  ],
  services: [
    {
      id: 'svc1',
      title: 'Brand identity',
      description: 'Naming support, wordmarks, type systems, packaging and the guidelines to hold it together — delivered with print and digital files.',
    },
    {
      id: 'svc2',
      title: 'Packaging & label design',
      description: 'From first dieline to press check: structural advice, regulatory text placement and materials that survive the shelf.',
    },
    {
      id: 'svc3',
      title: 'Editorial & print design',
      description: 'Books, magazines, reports and poster series — grids, typography and production management for printed matter.',
    },
  ],
  testimonials: [
    {
      id: 'tst1',
      quote:
        'Customers photograph the wine labels before they photograph the bottles. Sofia understood that the slope the grapes grew on was the whole story.',
      author: 'Elena Fabbri',
      role: 'Owner, Colle al Vento',
    },
    {
      id: 'tst2',
      quote:
        'She redesigned the magazine and our newsstand numbers went up, which I am told never happens. She also fixed problems we had not asked her to fix.',
      author: 'Gianluca Ferri',
      role: 'Editor-in-Chief, Meridiana',
    },
    {
      id: 'tst3',
      quote:
        'The identity works on the door, the bag and the price tag. Three generations of bakers and the first thing people mention now is the sign.',
      author: 'Marco Bruno',
      role: 'Owner, Forno Bruno',
    },
  ],
  achievements: [
    'ADC Italy, silver — packaging (2024)',
    'Selected, Print Club Torino poster biennial (2023)',
  ],
  certifications: ['Adobe Certified Professional — InDesign'],
})
