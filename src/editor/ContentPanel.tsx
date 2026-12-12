import type { PortfolioDocument, Profile, SectionId } from '@shared/portfolio/types'
import { SECTION_LABELS } from '@shared/portfolio/types'
import { AboutEditor, ContactEditor, ProfileEditor, ShowreelEditor } from './editors/ProfileEditor'
import { ProjectsEditor, type ProjectKind } from './editors/ProjectsEditor'
import { PlatformsEditor } from './editors/PlatformsEditor'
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

  function projectsEditor(kind: ProjectKind) {
    return (
      <ProjectsEditor
        kind={kind}
        projects={content.projects}
        onChange={(projects) =>
          update((draft) => {
            draft.content.projects = projects
          })
        }
      />
    )
  }

  switch (section) {
    case 'hero':
      return <ProfileEditor profile={profile} onProfile={onProfile} />
    case 'showreel':
      return <ShowreelEditor profile={profile} onProfile={onProfile} />
    case 'projects':
      return projectsEditor('project')
    case 'videos':
      return projectsEditor('video')
    case 'gallery':
      return projectsEditor('gallery')
    case 'campaigns':
      return projectsEditor('campaign')
    case 'writing':
      return projectsEditor('writing')
    case 'automations':
      return projectsEditor('automation')
    case 'socials':
      return (
        <PlatformsEditor
          platforms={content.platforms}
          onChange={(platforms) =>
            update((draft) => {
              draft.content.platforms = platforms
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
    case 'process':
      return (
        <ServicesEditor
          kind="process"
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
