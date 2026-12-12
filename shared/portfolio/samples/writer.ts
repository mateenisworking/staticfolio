import type { PortfolioContent } from '../types'
import { img, social, platform, project, profile, sample } from './base'

/**
 * Sample content for the writer templates (Ink, Byline).
 * Projects are published pieces: the publication is the client, the
 * description is the excerpt.
 */
export const writerSample: PortfolioContent = sample({
  profile: profile({
    name: 'Elena Marsh',
    title: 'Writer & Copywriter',
    intro:
      'Essays, reported features and brand copy. I write long pieces people finish and short copy that quietly does its job.',
    bio: `I came to writing through the back door: six years as a bookseller, then a local paper that let me write about whatever was happening on the street outside. The reporting habit stuck — even the essays have footnotes.

Now I split my time between published work and copy for brands that want to sound like a person. The two trades feed each other: brand work pays the rent, and the essays keep the sentences honest.`,
    photoUrl: img('elena-portrait', 900, 1200),
    location: 'Portland, OR',
    email: 'elena@example.com',
    availability: 'Currently booking for autumn',
    resumeUrl: 'https://www.example.com/elena-marsh-clips',
    socials: [
      social('Slow Post', 'https://www.example.com/slowpost'),
      social('The Gentle Review', 'https://www.example.com/authors/elena-marsh'),
      social('LinkedIn', 'https://www.linkedin.com/in/elenamarshwrites'),
    ],
  }),
  projects: [
    project({
      title: 'What the River Keeps',
      category: 'Essay',
      client: 'The Gentle Review',
      date: 'Mar 2025',
      description:
        'A year of swimming in a river that runs through three neighborhoods taught me more about grief than any book. On cold water, memory, and the things a city buries to keep moving. Excerpt: "The river takes what we cannot carry and returns it in a form we can."',
      url: 'https://www.example.com/essays/what-the-river-keeps',
      coverImage: img('essay-river', 1200, 900),
      role: 'Essay',
      featured: true,
    }),
    project({
      title: 'Sixteen Hours in a Closing Bookstore',
      category: 'Reportage',
      client: 'The Longview Quarterly',
      date: 'Nov 2024',
      description:
        'The last weekend of an eighty-year-old bookstore, told through its regulars, its dust and its final sale table. I worked the closing shift and wrote down everything I could remember the moment the lights went out.',
      url: 'https://www.example.com/essays/closing-bookstore',
      coverImage: img('essay-bookstore', 1200, 900),
      role: 'Reported feature',
    }),
    project({
      title: 'Against the Infinite Scroll',
      category: 'Criticism',
      client: 'Meridian Journal',
      date: 'Jun 2024',
      description:
        'Attention is the last unclaimed commons, and we are selling it by the second. An argument for slow reading in an economy built on the next swipe — with a reading list for people who want out.',
      url: 'https://www.example.com/essays/against-the-infinite-scroll',
      coverImage: img('essay-scroll', 1200, 900),
      role: 'Essay',
    }),
    project({
      title: 'A Field Guide to Small Talk',
      category: 'Humor',
      client: 'Field Notes Magazine',
      date: 'Feb 2024',
      description:
        'Taxonomies of the weather conversation, the commute debrief, and the exit line nobody has perfected since 1974. Illustrated, against my better judgment, with helpful diagrams.',
      url: 'https://www.example.com/essays/field-guide-small-talk',
      coverImage: img('essay-small-talk', 1200, 900),
      role: 'Humor essay',
    }),
    project({
      title: 'The Cartographer’s Daughter',
      category: 'Fiction',
      client: 'The Cobalt Review',
      date: 'Sep 2023',
      description:
        'A short story about the daughter of a mapmaker who inherits a country that keeps moving its borders. Shortlisted for the review’s annual prize and, better still, quoted in a wedding speech.',
      url: 'https://www.example.com/essays/cartographers-daughter',
      coverImage: img('essay-cartographer', 1200, 900),
      role: 'Short story',
    }),
    project({
      title: 'Letters from the Night Shift',
      category: 'Reported essay',
      client: 'Harborlight',
      date: 'Apr 2023',
      description:
        'Six weeks of overnight shifts at a coastal cannery, told in letters to a roommate who never wrote back. About work nobody sees, the hour between three and four, and why everyone sings.',
      url: 'https://www.example.com/essays/night-shift-letters',
      coverImage: img('essay-night-shift', 1200, 900),
      role: 'Reported essay',
    }),
  ],
  platforms: [
    platform('Slow Post', 'slowpost', 'https://www.example.com/slowpost', '18k readers'),
    platform('Instagram', '@elena.reads', 'https://www.instagram.com/elena.reads', '9.4k'),
    platform('Substack', 'Slow Post', 'https://www.example.com/slowpost', '18k subscribers'),
  ],
  skills: [
    'Narrative structure',
    'Reported features',
    'Interviewing',
    'Brand voice',
    'Editing & proofreading',
    'SEO writing',
    'Newsletter writing',
  ],
  services: [
    {
      id: 'svc_features',
      title: 'Editorial features',
      description: 'Reported essays and long-form pieces, from pitch to publication, for magazines and brand journals.',
    },
    {
      id: 'svc_copy',
      title: 'Brand copywriting',
      description: 'Websites, campaigns and launch copy written in a voice people can hear out loud.',
    },
    {
      id: 'svc_strategy',
      title: 'Content strategy',
      description: 'Editorial calendars, tone-of-voice guides and publishing systems that keep a publication consistent.',
    },
    {
      id: 'svc_editing',
      title: 'Developmental editing',
      description: 'Structural edits on manuscripts and long drafts, with margin notes you can actually use.',
    },
  ],
  testimonials: [
    {
      id: 'tst_1',
      quote:
        'Elena turned a forty-page technical brief into a nine-hundred-word piece our customers forwarded to each other. She is the first writer we call.',
      author: 'Jonah Keller',
      role: 'Editor-in-chief, Meridian Journal',
    },
    {
      id: 'tst_2',
      quote:
        'Her drafts come in early, clean and one degree sharper than what we asked for. Publishing her is the easiest decision we make each quarter.',
      author: 'Aisling Doyle',
      role: 'Nonfiction editor, Harborlight',
    },
  ],
  certifications: [],
})
