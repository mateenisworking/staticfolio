import type { PortfolioContent } from '../types'
import { img, social, project, profile, sample } from './base'

/**
 * Sample content for AI automation specialists. Every project follows the
 * same shape clients care about: the manual problem, the automation, the
 * measurable outcome.
 */
export const automationSample: PortfolioContent = sample({
  profile: profile({
    name: 'Maya Okonkwo',
    title: 'AI Automation Specialist',
    intro:
      'I take the work your team does every week — copying, chasing, sorting, replying — and hand it to systems that never forget a step. Workflows built in Make, n8n and Python, with an LLM in the loop only where it genuinely helps.',
    bio:
      'I started out in operations, running onboarding for a 40-person company and living in spreadsheets. After rebuilding my own job as a set of workflows, I moved into automation full time.\n\nFive years and 60+ builds later, my process is the same: shadow the team, map every manual step, automate the boring parts first, and prove the time saved with numbers the client can check. No black boxes — every workflow ships with documentation, error handling and a handover call.',
    photoUrl: img('automation-portrait', 800, 1000),
    location: 'Lisbon, PT',
    email: 'maya@example.com',
    availability: 'Booking builds for next quarter',
    resumeUrl: '',
    showreelUrl: '',
    socials: [
      social('LinkedIn', 'https://www.linkedin.com/in/maya-okonkwo'),
      social('GitHub', 'https://github.com/maya-okonkwo'),
      social('Website', 'https://mayabuilds.example.com'),
    ],
  }),
  projects: [
    project({
      title: 'Invoice intake to Xero, untouched',
      category: 'Make · Gmail Parser · Xero',
      description:
        'Harbour & Co. received 300+ supplier invoices a month as email attachments, and two people re-keyed every line into Xero. I built a Make pipeline that watches the inbox, extracts supplier, totals and line items, matches them to purchase orders, and posts clean drafts to Xero — flagging only the 4% that fail the match. Accountants now review instead of typing.',
      metric: '9 hrs/week saved',
      client: 'Harbour & Co., accountancy',
      role: 'Built, documented, handed over',
      date: '2024',
      coverImage: img('automation-invoices', 1200, 900),
      url: 'https://mayabuilds.example.com/case-studies/invoice-intake',
      featured: true,
    }),
    project({
      title: 'Support triage agent for a growing SaaS',
      category: 'OpenAI API · Zendesk · Notion',
      description:
        'Nimbus was answering tickets in the order they arrived, so urgent bugs waited behind password resets. A triage agent now reads every incoming ticket, classifies severity, drafts a first reply with the right help article, and routes anything ambiguous to a human queue in Notion. First replies are drafted in seconds, and the team signs off on tone.',
      metric: '41% faster first reply',
      client: 'Nimbus SaaS',
      role: 'Design & build',
      date: '2024',
      coverImage: img('automation-triage', 1200, 900),
      url: '',
    }),
    project({
      title: 'Lead enrichment pipeline',
      category: 'n8n · Apollo · HubSpot',
      description:
        'Fieldmark Realty had a two-day lag between a website enquiry and a human reply, because research happened by hand. An n8n pipeline now catches each lead, enriches it with company and role data, scores it, and writes a brief straight into HubSpot. Sales opens the CRM already knowing who they are talking to.',
      metric: 'Enrichment time: 2 days → 2 min',
      client: 'Fieldmark Realty',
      role: 'Built & integrated',
      date: '2023',
      coverImage: img('automation-leads', 1200, 900),
      url: '',
    }),
    project({
      title: 'One article in, six posts out',
      category: 'Zapier · OpenAI API · Airtable · Buffer',
      description:
        'The Ledger Review publishes two long articles a week but had no social presence, because slicing each piece into posts took an editor half a day. A Zapier workflow reads each new article in Airtable, drafts a thread, a LinkedIn post and four short-form ideas in the paper’s voice, and queues them in Buffer for one-click review. The editor curates instead of writing from scratch.',
      metric: '6 posts per article, zero hands',
      client: 'The Ledger Review',
      role: 'Workflow build & prompt design',
      date: '2023',
      coverImage: img('automation-content', 1200, 900),
      url: '',
    }),
    project({
      title: 'Inventory sync across three stores',
      category: 'Python · Airtable · Shopify',
      description:
        'Ostro Goods ran three locations on three spreadsheets, and stock counts drifted apart until items sold that didn’t exist. A nightly Python job reconciles every SKU across Airtable and Shopify, flags mismatches over a threshold, and posts a digest to the ops channel each morning. Discrepancies surface in hours, not at the end of the quarter.',
      metric: 'SKU errors down 92%',
      client: 'Ostro Goods',
      role: 'Built & monitored',
      date: '2022',
      coverImage: img('automation-inventory', 1200, 900),
      url: '',
    }),
  ],
  skills: ['Make', 'n8n', 'Zapier', 'OpenAI API', 'Python', 'Airtable'],
  services: [
    {
      id: 'svc_automation_audit',
      title: 'Automation audit',
      description:
        'A two-week engagement where I shadow your team, map every manual process, and return a ranked list of what to automate first — with time saved and build cost estimated for each.',
    },
    {
      id: 'svc_workflow_build',
      title: 'Workflow build',
      description:
        'Design, build and ship a specific workflow end to end: triggers, error handling, logging, and documentation your team can actually read. Typically live in two to three weeks.',
    },
    {
      id: 'svc_ai_integration',
      title: 'AI agent integration',
      description:
        'Add a carefully scoped LLM step where it earns its keep — drafting, classifying, summarising — with guardrails, fallbacks and a human approval path so nothing embarrassing reaches a client.',
    },
    {
      id: 'svc_handover',
      title: 'Team enablement & handover',
      description:
        'Every build ends with documentation, a recorded walkthrough and a live session with your team, so the system is yours — not a subscription to me.',
    },
  ],
  experience: [
    {
      id: 'exp_automation_practice',
      role: 'Independent automation consultant',
      company: 'Maya Builds',
      start: '2021',
      end: 'Present',
      description: '60+ shipped workflows for ops, support, sales and content teams across 14 clients.',
    },
    {
      id: 'exp_ops_lead',
      role: 'Operations lead',
      company: 'Brightpath Logistics',
      start: '2018',
      end: '2021',
      description: 'Ran onboarding and back-office ops; rebuilt my own role into 11 workflows before leaving to consult.',
    },
  ],
  testimonials: [
    {
      id: 'tst_harbour',
      quote:
        'Maya found nine hours a week we didn’t know we were losing. The scary part was how normal the manual work had become — she made it obvious in two days.',
      author: 'Elena Costa',
      role: 'Partner, Harbour & Co.',
    },
    {
      id: 'tst_nimbus',
      quote:
        'Our support queue went from a source of dread to something we check twice a day. The triage drafts are right often enough that we only edit tone now.',
      author: 'Tomas Lindqvist',
      role: 'Head of Support, Nimbus SaaS',
    },
    {
      id: 'tst_fieldmark',
      quote:
        'Leads arrive researched and scored before anyone touches them. Our agents stopped googling and started calling.',
      author: 'Priya Raman',
      role: 'Sales Director, Fieldmark Realty',
    },
  ],
  achievements: [
    'Make Community Contributor, 2024',
    'n8n Creator Program member',
    'Speaker — Lisbon Ops meetup, “Automating the back office”',
  ],
})
