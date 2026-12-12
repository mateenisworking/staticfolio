import type { PortfolioContent } from '../types'
import { img, social, platform, project, profile, sample } from './base'

/** Sample content for a web developer — shipped projects with stacks and numbers. */
export const developerSample: PortfolioContent = sample({
  profile: profile({
    name: 'Adrian Novak',
    title: 'Full-stack engineer',
    intro:
      'I build and run web software: TypeScript front to back, Postgres underneath, and dashboards I am happy to be paged for. Everything here is something I shipped and still maintain.',
    bio: `Ten years of product engineering, mostly on small teams where the person who writes the code also answers for it in production.

I like the unglamorous middle of the stack: data modelling, background jobs, query plans, deploy pipelines. My favourite compliment is "I forgot this system existed" — from an on-call engineer, about infrastructure.

Tessera, Queuepilot and pg-doctor below are open source; issues and PRs are welcome.`,
    photoUrl: img('adrian-novak', 900, 1200),
    location: 'Kraków, Poland',
    email: 'adrian@example.com',
    availability: 'Open to senior or staff roles, remote-first',
    resumeUrl: 'https://example.com/adrian-novak-cv.pdf',
    socials: [
      social('GitHub', 'https://github.com/example/adrian-novak'),
      social('LinkedIn', 'https://www.linkedin.com/in/example-adrian-novak'),
      social('Blog', 'https://example.com/blog'),
    ],
  }),
  projects: [
    project({
      title: 'Tessera',
      category: 'TypeScript · PostgreSQL',
      description:
        'An open-source headless CMS with a schema-first core: you define content types as typed documents and get a GraphQL API, revision history and image pipeline for free. Runs happily on a $5 VPS with cold starts under 200ms.',
      coverImage: img('tessera', 1400, 900),
      images: [],
      url: 'https://github.com/example/tessera',
      date: '2023 — Present',
      metric: '2.1k GitHub stars',
      role: 'Creator & maintainer',
      featured: true,
    }),
    project({
      title: 'Ledgerline',
      category: 'React · Fastify · Postgres',
      description:
        'Expense tracking for small studios, with double-entry bookkeeping under the hood and imports that survive real-world CSV chaos. Subscriptions sync to the bank nightly; the ledger stays explainable line by line.',
      coverImage: img('ledgerline', 1400, 900),
      images: [],
      url: 'https://ledgerline.example.com',
      date: '2024',
      metric: 'p95 page load under 90ms',
      role: 'Solo build & operations',
    }),
    project({
      title: 'Queuepilot',
      category: 'Go · Redis',
      description:
        'A job-queue control plane for teams that outgrew cron but not Kubernetes. Retries, rate limits and dead-letter triage in one UI, with a CLI that speaks the same API so scripts and humans share permissions.',
      coverImage: img('queuepilot', 1400, 900),
      images: [],
      url: 'https://github.com/example/queuepilot',
      date: '2022 — Present',
      metric: '40k jobs/min on one node',
      role: 'Creator & maintainer',
    }),
    project({
      title: 'Sitewise',
      category: 'SvelteKit · ClickHouse',
      description:
        'Privacy-first analytics for static sites: a 1KB script, a cookieless event pipe, and dashboards that aggregate a billion events without a data team. Built after I got tired of shipping GDPR-compliant workarounds around other tools.',
      coverImage: img('sitewise', 1400, 900),
      images: [],
      url: 'https://sitewise.example.com',
      date: '2021',
      metric: '1.2B events processed',
      role: 'Co-founder, engineering',
    }),
    project({
      title: 'pg-doctor',
      category: 'Rust · libpq',
      description:
        'A PostgreSQL diagnostics CLI that samples live queries, explains the slow ones and prints a prioritised list of fixes — index candidates, bloat, lock waits — in the time it takes to open a dashboard.',
      coverImage: img('pg-doctor', 1400, 900),
      images: [],
      url: 'https://github.com/example/pg-doctor',
      date: '2020',
      metric: '12× faster triage than stock tooling',
      role: 'Creator & maintainer',
    }),
  ],
  skills: [
    'TypeScript',
    'Go',
    'Rust',
    'React',
    'SvelteKit',
    'Node.js',
    'PostgreSQL',
    'Redis',
    'ClickHouse',
    'Docker',
    'Kubernetes',
    'Terraform',
    'GitHub Actions',
    'Open source maintenance',
  ],
  experience: [
    {
      id: 'exp_adrian_1',
      role: 'Staff engineer',
      company: 'Sitewise',
      start: '2021',
      end: 'Present',
      description: 'Own the event pipeline end to end: ingestion, storage, and the dashboards on top.',
    },
    {
      id: 'exp_adrian_2',
      role: 'Senior backend engineer',
      company: 'Cartesia Market',
      start: '2018',
      end: '2021',
      description: 'Checkout and payments; cut median checkout latency by two thirds and retired the last monolith deploy script.',
    },
    {
      id: 'exp_adrian_3',
      role: 'Full-stack developer',
      company: 'Bitjar Studio',
      start: '2015',
      end: '2018',
      description: 'Shipped client products in whatever stack the client had — usually none of it documented.',
    },
  ],
  education: [
    {
      id: 'edu_adrian_1',
      school: 'AGH University of Science and Technology, Kraków',
      degree: 'MSc, Computer Science',
      start: '2013',
      end: '2015',
    },
    {
      id: 'edu_adrian_2',
      school: 'AGH University of Science and Technology, Kraków',
      degree: 'BSc, Computer Science',
      start: '2009',
      end: '2013',
    },
  ],
  services: [
    { id: 'svc_adrian_1', title: 'Product engineering', description: 'Idea to production on small teams: schema, API, interface, deploy.' },
    { id: 'svc_adrian_2', title: 'Performance audits', description: 'Profiling and query-plan work on systems that got slow politely, over time.' },
  ],
  testimonials: [
    {
      id: 'tst_adrian_1',
      quote: 'Adrian shipped the queue system in six weeks that our previous vendor quoted six months for. It has not paged us once.',
      author: 'Marta Kowal',
      role: 'CTO, Ridge Athletics',
    },
    {
      id: 'tst_adrian_2',
      quote: 'His pull requests come with benchmarks and rollback notes. Reviewing them is the calmest part of my week.',
      author: 'Devon Ellis',
      role: 'Tech Lead, Cartesia Market',
    },
  ],
  achievements: [
    'Maintainer of Tessera — 2.1k stars, 40+ contributors',
    'Speaker — "Boring queues", KrakStack 2024',
    'AWS Certified Solutions Architect — Associate',
  ],
  certifications: ['AWS Solutions Architect Associate'],
  platforms: [
    platform('GitHub', '@adrian-example', 'https://github.com/example/adrian-novak', '3.5k followers'),
    platform('npm', 'adrian-example', 'https://www.npmjs.com/~example-adrian', '1.2M monthly downloads'),
  ],
})
