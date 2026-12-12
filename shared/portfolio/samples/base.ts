import type { PortfolioContent, Profile, Project, SocialLink, Platform } from '../types'
import { newId } from '../types'

export const img = (seed: string, w = 1200, h = 900) => `https://picsum.photos/seed/${seed}/${w}/${h}`

export const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`
export const vimeo = (id: string) => `https://vimeo.com/${id}`

export const social = (label: string, url: string): SocialLink => ({ id: newId('soc'), label, url })

export const platform = (label: string, handle: string, url: string, followers = ''): Platform => ({
  id: newId('plt'),
  label,
  handle,
  url,
  followers,
})

export function project(partial: Partial<Project> & { title: string }): Project {
  const { title, ...rest } = partial
  return {
    id: newId('prj'),
    title,
    category: '',
    description: '',
    coverImage: '',
    images: [],
    url: '',
    videoUrl: '',
    date: '',
    client: '',
    metric: '',
    role: '',
    featured: false,
    ...rest,
  }
}

export function profile(partial: Partial<Profile> & { name: string }): Profile {
  const { name, ...rest } = partial
  return {
    name,
    title: '',
    intro: '',
    bio: '',
    photoUrl: '',
    location: '',
    email: '',
    availability: '',
    resumeUrl: '',
    showreelUrl: '',
    socials: [],
    ...rest,
  }
}

export function sample(partial: Partial<PortfolioContent> & { profile: Profile }): PortfolioContent {
  return {
    profile: partial.profile,
    projects: partial.projects ?? [],
    skills: partial.skills ?? [],
    experience: partial.experience ?? [],
    education: partial.education ?? [],
    services: partial.services ?? [],
    testimonials: partial.testimonials ?? [],
    achievements: partial.achievements ?? [],
    certifications: partial.certifications ?? [],
    platforms: partial.platforms ?? [],
  }
}
