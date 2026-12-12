import type { PortfolioContent } from '../types'
import { img, yt, vimeo, social, platform, project, profile, sample } from './base'

/** Sample content for a 3D / motion designer — reel-led projects with roles and clients. */
export const motionSample: PortfolioContent = sample({
  profile: profile({
    name: 'Kai Lindqvist',
    title: '3D & motion designer',
    intro:
      'I design and animate in three dimensions: brand idents, CGI product films and title sequences. Cinema 4D and Houdini by day, After Effects by night. The reel is the CV.',
    bio: `Trained as an industrial designer, defected to motion when I realised I liked rendering the object more than making it.

I work studio-side or solo, usually owning a piece from boards to final grade. My favourite briefs are short — five to forty seconds — where every frame is a decision and there is nowhere for a bad cut to hide.

Recent years: a streaming ident system, CGI sneaker launches, festival titles and one museum installation that ran for eight hours a day without repeating.`,
    photoUrl: img('kai-lindqvist', 900, 1200),
    location: 'Berlin, Germany',
    email: 'kai@example.com',
    availability: 'Booking projects from March',
    resumeUrl: '',
    showreelUrl: vimeo('764912453'),
    socials: [
      social('Vimeo', 'https://vimeo.com/example-kai'),
      social('Instagram', 'https://www.instagram.com/example.kai.motion'),
      social('Behance', 'https://www.behance.net/example-kai'),
    ],
  }),
  projects: [
    project({
      title: 'Nebula Ident System',
      category: 'Brand motion',
      description:
        'A streaming service needed an ident that could carry every genre it licences. I built one volumetric nebula in Houdini, rigged it to audio stems, and delivered a system that generates 30-second variants from a single scene file.',
      coverImage: img('nebula-ident', 1600, 900),
      images: [img('nebula-ident-2', 1600, 900), img('nebula-ident-3', 1600, 900)],
      videoUrl: vimeo('782406118'),
      url: '',
      date: '2024',
      client: 'Meridian TV',
      metric: 'One scene, 40+ variants',
      role: 'Design, 3D & animation',
      featured: true,
    }),
    project({
      title: 'Ridge Runner Launch Film',
      category: 'CGI product film',
      description:
        'A 45-second CGI launch for a trail-running shoe: cloth, mud and water simulated to camera, cut to a sound design that does the selling. Every shot rendered in Redshift, no stand-in geometry survived to final.',
      coverImage: img('ridge-runner', 1600, 900),
      images: [img('ridge-runner-2', 1600, 900)],
      videoUrl: yt('xK84dR7s2YQ'),
      url: '',
      date: '2024',
      client: 'Ridge Athletics',
      metric: '2.4M views in week one',
      role: 'Lead 3D artist',
      featured: true,
    }),
    project({
      title: 'Northbound Festival Titles',
      category: 'Title sequence',
      description:
        'Opening titles for a Nordic music festival: typography carved into simulated ice that fractures in time with the headliner\'s stems. Built as a six-shot sequence that the stage screens looped between sets.',
      coverImage: img('northbound-titles', 1600, 900),
      images: [img('northbound-titles-2', 1600, 900), img('northbound-titles-3', 1600, 900)],
      videoUrl: vimeo('761395402'),
      url: '',
      date: '2023',
      client: 'Northbound Festival',
      metric: 'Screens live, 3 nights',
      role: 'Design & animation',
    }),
    project({
      title: 'Loop Explains Money',
      category: 'Motion graphics series',
      description:
        'A six-part animated explainer series for a fintech: abstract geometry, hard cuts, zero stock illustrations. I directed the look, animated episodes two through six, and built the AE project template so the client team could extend the series in-house.',
      coverImage: img('loop-explains', 1600, 900),
      images: [img('loop-explains-2', 1600, 900)],
      videoUrl: yt('9mV2zLpT8wQ'),
      url: '',
      date: '2023',
      client: 'Loop Pay',
      metric: '6 episodes, +41% watch-through',
      role: 'Motion direction',
    }),
    project({
      title: 'Vessel — Museum Installation',
      category: 'Realtime installation',
      description:
        'An eight-hour realtime loop for a maritime museum: a procedural ocean in Unreal driven by historical wind data from the port of Hamburg, so the weather on the wall matched the logbooks in the vitrines.',
      coverImage: img('vessel-installation', 1600, 900),
      images: [img('vessel-installation-2', 1600, 900), img('vessel-installation-3', 1600, 900)],
      videoUrl: vimeo('743118926'),
      url: '',
      date: '2022',
      client: 'Hamburg Maritime Museum',
      metric: 'Ran 8h/day for 6 months',
      role: 'Realtime art & tech',
    }),
  ],
  skills: [
    'Cinema 4D',
    'Houdini',
    'Redshift',
    'Octane',
    'After Effects',
    'X-Particles',
    'Substance',
    'Unreal Engine',
    'Look development',
    'Motion direction',
  ],
  experience: [
    {
      id: 'exp_kai_1',
      role: '3D & motion designer',
      company: 'Independent',
      start: '2020',
      end: 'Present',
      description: 'Idents, CGI product films and title sequences for brands and broadcasters.',
    },
    {
      id: 'exp_kai_2',
      role: 'Senior 3D artist',
      company: 'Faul Studio',
      start: '2017',
      end: '2020',
      description: 'Commercial CGI and broadcast packages; led look development on automotive spots.',
    },
    {
      id: 'exp_kai_3',
      role: 'Motion designer',
      company: 'Broadcast Nordic',
      start: '2015',
      end: '2017',
      description: 'On-air graphics and promo packages, two- to three-day turnarounds.',
    },
  ],
  education: [
    {
      id: 'edu_kai_1',
      school: 'Aalto University, Helsinki',
      degree: 'BA, Industrial Design',
      start: '2011',
      end: '2015',
    },
  ],
  services: [
    {
      id: 'svc_kai_1',
      title: 'Brand motion systems',
      description: 'Idents and logo animations built as systems, so the identity moves consistently everywhere.',
    },
    {
      id: 'svc_kai_2',
      title: 'CGI product film',
      description: 'Full-CG launch films: modelling, lookdev, simulation, final render and edit.',
    },
    {
      id: 'svc_kai_3',
      title: 'Title sequences',
      description: 'Festival, broadcast and podcast titles that survive being looped a hundred times.',
    },
    {
      id: 'svc_kai_4',
      title: 'Realtime & installation',
      description: 'Unreal-based loops and interactive scenes for exhibitions and physical spaces.',
    },
  ],
  testimonials: [
    {
      id: 'tst_kai_1',
      quote:
        'Kai delivered an ident system, not an ident. Our editors make new variants weekly and it still looks like the brand.',
      author: 'Sofia Marek',
      role: 'Brand Director, Meridian TV',
    },
    {
      id: 'tst_kai_2',
      quote:
        'The launch film carried the whole campaign. Our only note on the final cut was "send more stills, the internet wants them".',
      author: 'Jules Fontaine',
      role: 'Marketing Lead, Ridge Athletics',
    },
  ],
  achievements: [
    'Motion Awards — Shortlist, Brand Idents 2024',
    'The Rookies — Excellence in 3D Motion, 2021',
    'Vimeo Staff Pick — "Vessel" documentation cut, 2022',
  ],
  certifications: [],
  platforms: [
    platform('Vimeo', 'Kai Lindqvist', 'https://vimeo.com/example-kai', '12k followers'),
    platform('Instagram', '@kai.motion.example', 'https://www.instagram.com/example.kai.motion', '27k followers'),
  ],
})
