import { LabeledInput, LabeledTextArea } from '@/components/Fields'
import type { PortfolioContent, Profile } from '@shared/portfolio/types'
import { PanelIntro, PanelSection, SocialsEditor, ImageUrlField, TagsInput, TwoCol } from './shared'

export function ProfileEditor({
  profile,
  onProfile,
}: {
  profile: Profile
  onProfile: (partial: Partial<Profile>) => void
}) {
  return (
    <>
      <PanelIntro title="Introduction" description="Your name, what you do and the first thing a visitor reads." />
      <PanelSection title="Identity">
        <LabeledInput label="Full name" value={profile.name} maxLength={80} onChange={(e) => onProfile({ name: e.target.value })} placeholder="Your name" />
        <LabeledInput
          label="Professional title"
          value={profile.title}
          maxLength={120}
          onChange={(e) => onProfile({ title: e.target.value })}
          placeholder="Photographer, Product Designer…"
        />
        <LabeledTextArea
          label="Short introduction"
          value={profile.intro}
          rows={3}
          maxLength={400}
          onChange={(e) => onProfile({ intro: e.target.value })}
          placeholder="One or two sentences about the work you do."
        />
      </PanelSection>
      <PanelSection title="Photo">
        <ImageUrlField
          label="Profile photo"
          value={profile.photoUrl}
          onChange={(photoUrl) => onProfile({ photoUrl })}
          hint="Paste a public image URL. Portrait crops work best."
        />
      </PanelSection>
      <PanelSection title="Details">
        <TwoCol>
          <LabeledInput label="Location" value={profile.location} maxLength={120} onChange={(e) => onProfile({ location: e.target.value })} placeholder="City, Country" />
          <LabeledInput label="Email" type="email" value={profile.email} maxLength={200} onChange={(e) => onProfile({ email: e.target.value })} placeholder="you@example.com" />
        </TwoCol>
        <LabeledInput
          label="Availability"
          value={profile.availability}
          maxLength={120}
          onChange={(e) => onProfile({ availability: e.target.value })}
          placeholder="Open to freelance work"
          hint="Shown as a small status line where the template supports it."
        />
        <LabeledInput
          label="Showreel / résumé link"
          value={profile.resumeUrl}
          onChange={(e) => onProfile({ resumeUrl: e.target.value })}
          placeholder="https://youtube.com/… or https://…/cv.pdf"
          hint="Video editors: this drives the Reel template's showreel hero."
        />
      </PanelSection>
      <PanelSection title="Links" hint="Shown in the hero and contact sections.">
        <SocialsEditor socials={profile.socials} onChange={(socials) => onProfile({ socials })} />
      </PanelSection>
    </>
  )
}

export function AboutEditor({
  content,
  onBio,
  onCertifications,
}: {
  content: PortfolioContent
  onBio: (value: string) => void
  onCertifications: (next: string[]) => void
}) {
  return (
    <>
      <PanelIntro title="About" description="The longer story. Two or three paragraphs is plenty." />
      <PanelSection title="Biography">
        <LabeledTextArea
          label="About text"
          value={content.profile.bio}
          rows={12}
          maxLength={4000}
          onChange={(e) => onBio(e.target.value)}
          placeholder="Where you work, how you work, and what you care about."
          hint="Leave a blank line between paragraphs."
        />
      </PanelSection>
      <PanelSection title="Certifications" hint="Optional — shown as small tags in some templates.">
        <TagsInput values={content.certifications} onChange={onCertifications} placeholder="Add a certification" />
      </PanelSection>
    </>
  )
}

export function ContactEditor({
  content,
  onProfile,
}: {
  content: PortfolioContent
  onProfile: (partial: Partial<Profile>) => void
}) {
  return (
    <>
      <PanelIntro title="Contact" description="How people reach you. The contact section is hidden until there is an email or a link." />
      <PanelSection title="Details">
        <LabeledInput
          label="Email"
          type="email"
          value={content.profile.email}
          maxLength={200}
          onChange={(e) => onProfile({ email: e.target.value })}
          placeholder="you@example.com"
        />
        <LabeledInput
          label="Location"
          value={content.profile.location}
          maxLength={120}
          onChange={(e) => onProfile({ location: e.target.value })}
          placeholder="City, Country"
        />
        <LabeledInput
          label="Availability"
          value={content.profile.availability}
          maxLength={120}
          onChange={(e) => onProfile({ availability: e.target.value })}
          placeholder="Available from April"
        />
      </PanelSection>
      <PanelSection title="Links">
        <SocialsEditor socials={content.profile.socials} onChange={(socials) => onProfile({ socials })} />
      </PanelSection>
    </>
  )
}
