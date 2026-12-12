import type { PortfolioContent } from '../types'
import { img, social, platform, project, profile, sample } from './base'

/** Sample content for a UI/UX designer — case studies written problem → outcome. */
export const uiUxSample: PortfolioContent = sample({
  profile: profile({
    name: 'Maya Torres',
    title: 'Product designer',
    intro:
      'I design products that people finish using. Ten years in fintech, logistics and developer tools, always close to the engineers shipping the work.',
    bio: `I lead product design end to end: framing the problem with the team, running the research, and staying through implementation until the metric moves.

I care about the boring parts — empty states, error copy, keyboard paths — because that is where products quietly lose people. My case studies include the numbers because a redesign that does not change behaviour is decoration.

Before going independent I built design systems for two platforms used by more than a thousand people a day, and I still write documentation for pleasure.`,
    photoUrl: img('maya-torres', 900, 1200),
    location: 'Lisbon, Portugal',
    email: 'maya@example.com',
    availability: 'Available for product design engagements',
    resumeUrl: 'https://example.com/maya-torres-resume.pdf',
    socials: [
      social('LinkedIn', 'https://www.linkedin.com/in/example-maya-torres'),
      social('Dribbble', 'https://dribbble.com/example-maya'),
      social('Read.cv', 'https://read.cv/example-maya'),
    ],
  }),
  projects: [
    project({
      title: 'Onboarding rebuilt for a challenger bank',
      category: 'Mobile app',
      description:
        'Activation stalled on step three of signup: users abandoned the identity check because nothing explained why it was needed. We rewrote the flow around a single question per screen, added plain-language rationale at each step, and let users finish document upload in the background. Completion went from 46% to 88% in the first month.',
      coverImage: img('case-onboarding', 1400, 1050),
      images: [img('case-onboarding-2', 1400, 1050), img('case-onboarding-3', 1400, 1050)],
      url: 'https://example.com/case-studies/onboarding',
      date: '2024',
      client: 'Northwind Bank',
      metric: '61% faster activation',
      role: 'Product design lead',
      featured: true,
    }),
    project({
      title: 'One design system, six shipping teams',
      category: 'Design system',
      description:
        'Freighthub shipped every surface in its own visual dialect, and every release spent a week arguing about buttons. I audited 240 screens, consolidated three component libraries into one token-backed system, and wrote the docs so engineers could contribute without a designer in the room. Release friction dropped and the system now covers six product teams.',
      coverImage: img('case-design-system', 1400, 1050),
      images: [img('case-design-system-2', 1400, 1050)],
      url: 'https://example.com/case-studies/design-system',
      date: '2023',
      client: 'Freighthub',
      metric: '240+ components, 6 teams',
      role: 'Design systems lead',
      featured: true,
    }),
    project({
      title: 'Checkout without the guilt loop',
      category: 'Web product',
      description:
        'Cartesia Market lost most carts at shipping selection, where the interface made costs feel like a penalty. We moved costs earlier into browsing, made shipping a single honest choice, and rewrote the error states to recover rather than scold. Checkout conversion rose 18% and support contacts about shipping fell by half.',
      coverImage: img('case-checkout', 1400, 1050),
      images: [img('case-checkout-2', 1400, 1050), img('case-checkout-3', 1400, 1050)],
      url: 'https://example.com/case-studies/checkout',
      date: '2023',
      client: 'Cartesia Market',
      metric: '+18% checkout conversion',
      role: 'Lead product designer',
    }),
    project({
      title: 'A dashboard scientists actually open',
      category: 'Data & dashboard',
      description:
        'Terra Metrics had powerful climate analytics behind a wall of 40 near-identical charts; new users could not find the two numbers that mattered. We rebuilt the dashboard around a configurable summary row and progressive disclosure, then tested it with 14 researchers in the field. Support tickets about "where is X" dropped 34%.',
      coverImage: img('case-dashboard', 1400, 1050),
      images: [img('case-dashboard-2', 1400, 1050)],
      url: 'https://example.com/case-studies/terra-dashboard',
      date: '2022',
      client: 'Terra Metrics',
      metric: '−34% support tickets',
      role: 'Product designer',
    }),
    project({
      title: 'Accessibility retrofit across a flagship app',
      category: 'Accessibility',
      description:
        'A legal deadline became a design opportunity: we took 40 core screens to WCAG 2.2 AA, rebuilt colour tokens with proper contrast pairs, and added focus paths that made keyboard users faster, not merely unblocked. The audit passed first time and the changes shipped inside the regular release cadence.',
      coverImage: img('case-a11y', 1400, 1050),
      images: [],
      url: 'https://example.com/case-studies/accessibility',
      date: '2022',
      client: 'Northwind Bank',
      metric: 'WCAG 2.2 AA, 40 screens',
      role: 'Inclusive design lead',
    }),
  ],
  skills: [
    'Product strategy',
    'User research',
    'Interaction design',
    'Figma',
    'Prototyping',
    'Design systems',
    'Usability testing',
    'Accessibility (WCAG)',
    'Analytics & KPIs',
    'Design documentation',
  ],
  experience: [
    {
      id: 'exp_maya_1',
      role: 'Senior product designer',
      company: 'Northwind Bank',
      start: '2021',
      end: 'Present',
      description: 'Design lead for onboarding and identity; shipped the accessibility programme.',
    },
    {
      id: 'exp_maya_2',
      role: 'Product designer, design systems',
      company: 'Freighthub',
      start: '2018',
      end: '2021',
      description: 'Built the token-backed component system used by six product teams.',
    },
    {
      id: 'exp_maya_3',
      role: 'UI designer',
      company: 'Studio Kappa',
      start: '2016',
      end: '2018',
      description: 'Interface work for early-stage clients across health and education.',
    },
  ],
  education: [
    {
      id: 'edu_maya_1',
      school: 'University of the Arts, Helsinki',
      degree: 'BA, Interaction Design',
      start: '2012',
      end: '2016',
    },
  ],
  services: [
    {
      id: 'svc_maya_1',
      title: 'Frame the problem',
      description: 'Stakeholder interviews, current-state audit and a measurable definition of done before a single pixel.',
    },
    {
      id: 'svc_maya_2',
      title: 'Explore & test',
      description: 'Divergent concepts taken to usability sessions fast, so decisions are made on evidence.',
    },
    {
      id: 'svc_maya_3',
      title: 'Design & document',
      description: 'High-fidelity work with tokens, states and specs that engineers can build from without chasing you.',
    },
    {
      id: 'svc_maya_4',
      title: 'Ship & measure',
      description: 'Pair with engineering through release, then instrument and read the metric we set in step one.',
    },
  ],
  testimonials: [
    {
      id: 'tst_maya_1',
      quote:
        'Maya is the only designer I have worked with who asked to see our cancellation data before she looked at our screens.',
      author: 'Ilse Brandt',
      role: 'VP Product, Northwind Bank',
    },
    {
      id: 'tst_maya_2',
      quote:
        'The design system paid for itself in one quarter. Our engineers stopped filing "which button" tickets entirely.',
      author: 'Tomás Ribeiro',
      role: 'Engineering Manager, Freighthub',
    },
    {
      id: 'tst_maya_3',
      quote: 'She writes case studies our sales team uses as collateral. That is rare.',
      author: 'Grace Oyelaran',
      role: 'Head of Growth, Cartesia Market',
    },
  ],
  achievements: [
    'UX Design Awards — Winner, 2024 (Northwind onboarding)',
    'Awwwards Honorable Mention, 2023',
    'Speaker — "Metrics are a design material", UX Lisbon 2023',
  ],
  certifications: ['NN/g UX Certification', 'IAAP Certified Professional in Accessibility Core Competencies'],
  platforms: [
    platform('Dribbble', '@maya-example', 'https://dribbble.com/example-maya', '4.2k followers'),
    platform('Behance', 'Maya Torres', 'https://www.behance.net/example-maya', '1.8k followers'),
  ],
})
