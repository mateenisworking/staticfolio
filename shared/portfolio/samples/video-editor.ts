import type { PortfolioContent } from '../types'
import { img, yt, vimeo, social, project, profile, sample } from './base'

/**
 * Video editor / colourist sample content.
 * Videos are public sample films (Blender open movies, Vimeo demo) so the
 * player modal works out of the box.
 */
export const videoEditorSample: PortfolioContent = sample({
  profile: profile({
    name: 'Dario Keller',
    title: 'Video Editor & Colourist',
    intro:
      'I cut brand films, commercials and short documentaries. Narrative first, then the polish — eight years in the chair for agencies and direct clients across Europe.',
    bio:
      'I started as an assistant editor on documentary features in Hamburg, where I learned that a cut lives or dies in the first fifteen seconds. Since going independent in Berlin I have moved between commercials, brand films and music videos, usually as the person who takes thirty hours of rushes and finds the four minutes that matter.\n\nI edit in Premiere and grade in Resolve, and I like being in the room early — before the shoot, when decisions are cheap. Most of my clients are agencies and production companies who need someone reliable to hand a locked, graded master to on a deadline.',
    photoUrl: img('dario-keller-portrait', 900, 1120),
    location: 'Berlin, DE',
    email: 'dario@kellerfilm.example.com',
    availability: 'Booking October–December 2025',
    showreelUrl: vimeo('76979871'),
    socials: [
      social('Vimeo', 'https://vimeo.com'),
      social('Instagram', 'https://instagram.com'),
      social('LinkedIn', 'https://linkedin.com'),
    ],
  }),
  projects: [
    project({
      title: 'Northbound — Winter Campaign',
      category: 'Brand film',
      description:
        'A 90-second launch film for a Scandinavian outdoor label, cut from two days of shooting above the Arctic Circle. I kept the dialogue sparse and let the wind noise do half the work.',
      coverImage: img('northbound-winter', 1400, 790),
      videoUrl: yt('aqz-KE-bpKQ'),
      date: '2025',
      client: 'Northbound Apparel',
      role: 'Edit & colour',
      metric: '4.2M views in the first month',
      featured: true,
    }),
    project({
      title: 'Harbour Sessions',
      category: 'Music video',
      description:
        'Three-song live session for a Hamburg soul band, shot on a working fishing pier in one afternoon. Handled the edit, sync cleanup and a warm 16mm-style grade.',
      coverImage: img('harbour-sessions', 1400, 790),
      videoUrl: vimeo('76979871'),
      date: '2025',
      client: 'Marlow & The Tide',
      role: 'Edit, grade & finishing',
      metric: 'Picked up by two editorial playlists',
    }),
    project({
      title: 'Long Fields',
      category: 'Documentary short',
      description:
        'A 12-minute portrait of a third-generation seed farmer facing drought. Edited from 40 hours of verité footage over six weeks; the hardest cut was removing a subplot we all loved.',
      coverImage: img('long-fields', 1400, 790),
      videoUrl: yt('eRsGyueVLvQ'),
      date: '2024',
      client: 'Green Acre Fund',
      role: 'Lead editor',
      metric: 'Official selection at two short-film festivals',
    }),
    project({
      title: 'Trailhead — Product Launch',
      category: 'Commercial',
      description:
        'Three 30-second spots and a 2-minute hero film for a trail-running shoe. Same rushes, five different endings tested — the client picked the one without the packshot.',
      coverImage: img('trailhead-launch', 1400, 790),
      videoUrl: yt('LXb3EKWsInQ'),
      date: '2024',
      client: 'Trailhead Footwear',
      role: 'Edit & colour',
      metric: '+61% pre-order conversion vs. the previous launch',
    }),
    project({
      title: 'Studio W — Brand Series',
      category: 'Short-form',
      description:
        'A nine-part vertical series for an architecture studio, one per finished building. Every episode cut twice — once for YouTube, once for TikTok — with a shared grade.',
      coverImage: img('studio-w-series', 1400, 790),
      videoUrl: yt('ScMzIvxBSi4'),
      date: '2023',
      client: 'Studio W Architects',
      role: 'Edit, grade & sound finishing',
      metric: 'Series averaged 380K views per episode',
    }),
    project({
      title: 'Night Train',
      category: 'Narrative short',
      description:
        'An 8-minute fiction piece shot largely in a moving train carriage. Most of the edit was solving continuity — the grade unified footage from three different cameras.',
      coverImage: img('night-train', 1400, 790),
      videoUrl: yt('YE7VzlLtp-4'),
      date: '2023',
      client: 'Independent',
      role: 'Editor',
      metric: '',
    }),
  ],
  skills: [
    'Premiere Pro',
    'DaVinci Resolve',
    'Avid',
    'After Effects',
    'Colour grading',
    'Sound finishing',
  ],
  experience: [
    {
      id: 'exp1',
      role: 'Freelance editor & colourist',
      company: 'Kellerfilm',
      start: '2020',
      end: 'Present',
      description: 'Commercials and brand films for agencies and direct clients, from offline to graded master.',
    },
    {
      id: 'exp2',
      role: 'Senior editor',
      company: 'Nordlicht Post, Hamburg',
      start: '2017',
      end: '2020',
      description: 'Long-form documentary work and the occasional commercial that needed a documentary eye.',
    },
  ],
  services: [
    {
      id: 'svc1',
      title: 'Commercial & brand edit',
      description: 'From rushes to locked cut: structure, pacing and the revisions in between. Typical turnaround two to four weeks.',
    },
    {
      id: 'svc2',
      title: 'Colour grading',
      description: 'Resolve grades for commercials, docs and music videos, with a calibrated reference monitor and round-trip handover.',
    },
    {
      id: 'svc3',
      title: 'Short-form & social cuts',
      description: 'Vertical cuts, captions and platform-native versions of your hero film, usually within a week of the master.',
    },
  ],
  testimonials: [
    {
      id: 'tst1',
      quote:
        'Dario cut our winter campaign from footage I honestly thought was unusable — wind noise, no dialogue, four hours of grey sky. The film he delivered made people email us about coats.',
      author: 'Mette Lund',
      role: 'Head of Brand, Northbound Apparel',
    },
    {
      id: 'tst2',
      quote:
        'He is the rare editor who will tell you your favourite scene has to go, and then be right about it. We have booked him for every launch since.',
      author: 'Tomas Reuter',
      role: 'Executive Producer, Studio Nord',
    },
    {
      id: 'tst3',
      quote:
        'Fast, calm, and the grade came back better than the brief asked for. Our festival submission looked like a different film.',
      author: 'Anja Berg',
      role: 'Director, Long Fields',
    },
  ],
  achievements: [
    'Vimeo Staff Pick — Harbour Sessions (2025)',
    'Official selection, Hamburg Short Film Festival (2024)',
  ],
  certifications: ['Blackmagic Certified Colourist, DaVinci Resolve'],
})
