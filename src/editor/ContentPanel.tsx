import type { PortfolioDocument, Profile, SectionId } from '@shared/portfolio/types'
import { SECTION_LABELS } from '@shared/portfolio/types'
import { AboutEditor, ContactEditor, ProfileEditor } from './editors/ProfileEditor'
import { ProjectsEditor } from './editors/ProjectsEditor'
import {
  AchievementsEditor,
  EducationEditor,
  ExperienceEditor,
  ServicesEditor,
  SkillsEditor,
  TestimonialsEditor,
} from './editors/ListEditors'
import { PanelIntro } from './editors/shared'

export function ContentPanel({
  doc,
  section,
  update,
}: {
  doc: PortfolioDocument
  section: SectionId
  update: (mutator: (draft: PortfolioDocument) => void) => void
}) {
  const content = doc.content
  const profile = content.profile

  function onProfile(partial: Partial<Profile>) {
    update((draft) => {
      draft.content.profile = { ...draft.content.profile, ...partial }
    })
  }

  switch (section) {
    case 'hero':
      return <ProfileEditor profile={profile} onProfile={onProfile} />
    case 'projects':
      return (
        <ProjectsEditor
          projects={content.projects}
          onChange={(projects) =>
            update((draft) => {
              draft.content.projects = projects
            })
          }
        />
      )
    case 'about':
      return (
        <AboutEditor
          content={content}
          onBio={(bio) =>
            update((draft) => {
              draft.content.profile.bio = bio
            })
          }
          onCertifications={(certifications) =>
            update((draft) => {
              draft.content.certifications = certifications
            })
          }
        />
      )
    case 'skills':
      return (
        <SkillsEditor
          skills={content.skills}
          onChange={(skills) =>
            update((draft) => {
              draft.content.skills = skills
            })
          }
        />
      )
    case 'experience':
      return (
        <ExperienceEditor
          experience={content.experience}
          onChange={(experience) =>
            update((draft) => {
              draft.content.experience = experience
            })
          }
        />
      )
    case 'education':
      return (
        <EducationEditor
          education={content.education}
          onChange={(education) =>
            update((draft) => {
              draft.content.education = education
            })
          }
        />
      )
    case 'services':
      return (
        <ServicesEditor
          services={content.services}
          onChange={(services) =>
            update((draft) => {
              draft.content.services = services
            })
          }
        />
      )
    case 'testimonials':
      return (
        <TestimonialsEditor
          testimonials={content.testimonials}
          onChange={(testimonials) =>
            update((draft) => {
              draft.content.testimonials = testimonials
            })
          }
        />
      )
    case 'achievements':
      return (
        <AchievementsEditor
          achievements={content.achievements}
          certifications={content.certifications}
          onChange={(achievements) =>
            update((draft) => {
              draft.content.achievements = achievements
            })
          }
          onCertifications={(certifications) =>
            update((draft) => {
              draft.content.certifications = certifications
            })
          }
        />
      )
    case 'contact':
      return <ContactEditor content={content} onProfile={onProfile} />
    default:
      return <PanelIntro title={SECTION_LABELS[section] ?? 'Section'} description="Select a section to edit it." />
  }
}
