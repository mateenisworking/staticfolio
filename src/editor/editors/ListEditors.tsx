import { LabeledTextArea } from '@/components/Fields'
import {
  emptyEducation,
  emptyExperience,
  emptyService,
  emptyTestimonial,
  type EducationItem,
  type ExperienceItem,
  type ServiceItem,
  type Testimonial,
} from '@shared/portfolio/types'
import { AddRowButton, ItemCard, PanelIntro, SmallInput, TagsInput, TwoCol } from './shared'

export function SkillsEditor({ skills, onChange }: { skills: string[]; onChange: (next: string[]) => void }) {
  return (
    <>
      <PanelIntro title="Skills" description="Tools, disciplines and capabilities. Keep it to the things you would happily be hired for." />
      <div className="p-3">
        <TagsInput values={skills} onChange={onChange} placeholder="Add a skill and press Enter" />
      </div>
    </>
  )
}

export function ExperienceEditor({
  experience,
  onChange,
}: {
  experience: ExperienceItem[]
  onChange: (next: ExperienceItem[]) => void
}) {
  function update(id: string, partial: Partial<ExperienceItem>) {
    onChange(experience.map((e) => (e.id === id ? { ...e, ...partial } : e)))
  }
  return (
    <>
      <PanelIntro title="Experience" description="Roles and studios, most recent first." />
      <div className="flex flex-col gap-2.5 p-3">
        {experience.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.role || `Role ${index + 1}`}
            onRemove={() => onChange(experience.filter((e) => e.id !== item.id))}
          >
            <TwoCol>
              <SmallInput label="Role" value={item.role} onChange={(role) => update(item.id, { role })} placeholder="Senior designer" />
              <SmallInput label="Company" value={item.company} onChange={(company) => update(item.id, { company })} placeholder="Studio" />
            </TwoCol>
            <TwoCol>
              <SmallInput label="From" value={item.start} onChange={(start) => update(item.id, { start })} placeholder="2021" />
              <SmallInput label="To" value={item.end} onChange={(end) => update(item.id, { end })} placeholder="Present" />
            </TwoCol>
            <LabeledTextArea
              label="What you did"
              value={item.description}
              rows={2}
              maxLength={800}
              onChange={(e) => update(item.id, { description: e.target.value })}
              placeholder="One or two lines."
              className="text-[12px]"
            />
          </ItemCard>
        ))}
        <AddRowButton label="Add role" onClick={() => onChange([...experience, emptyExperience()])} />
      </div>
    </>
  )
}

export function EducationEditor({
  education,
  onChange,
}: {
  education: EducationItem[]
  onChange: (next: EducationItem[]) => void
}) {
  function update(id: string, partial: Partial<EducationItem>) {
    onChange(education.map((e) => (e.id === id ? { ...e, ...partial } : e)))
  }
  return (
    <>
      <PanelIntro title="Education" description="Degrees, courses and programmes worth listing." />
      <div className="flex flex-col gap-2.5 p-3">
        {education.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.school || `School ${index + 1}`}
            onRemove={() => onChange(education.filter((e) => e.id !== item.id))}
          >
            <SmallInput label="School" value={item.school} onChange={(school) => update(item.id, { school })} placeholder="University" />
            <SmallInput label="Degree" value={item.degree} onChange={(degree) => update(item.id, { degree })} placeholder="BA, Graphic Design" />
            <TwoCol>
              <SmallInput label="From" value={item.start} onChange={(start) => update(item.id, { start })} placeholder="2014" />
              <SmallInput label="To" value={item.end} onChange={(end) => update(item.id, { end })} placeholder="2018" />
            </TwoCol>
          </ItemCard>
        ))}
        <AddRowButton label="Add education" onClick={() => onChange([...education, emptyEducation()])} />
      </div>
    </>
  )
}

export function ServicesEditor({
  services,
  onChange,
  kind = 'services',
}: {
  services: ServiceItem[]
  onChange: (next: ServiceItem[]) => void
  kind?: 'services' | 'process'
}) {
  function update(id: string, partial: Partial<ServiceItem>) {
    onChange(services.map((s) => (s.id === id ? { ...s, ...partial } : s)))
  }
  return (
    <>
      <PanelIntro
        title={kind === 'process' ? 'Process' : 'Services'}
        description={
          kind === 'process'
            ? 'How you work, step by step. Each step becomes a numbered stage in process-led designs.'
            : 'What people can hire you for. Keep each description to a sentence or two.'
        }
      />
      <div className="flex flex-col gap-2.5 p-3">
        {services.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.title || `${kind === 'process' ? 'Step' : 'Service'} ${index + 1}`}
            onRemove={() => onChange(services.filter((s) => s.id !== item.id))}
          >
            <SmallInput label="Title" value={item.title} onChange={(title) => update(item.id, { title })} placeholder="Brand identity" />
            <LabeledTextArea
              label="Description"
              value={item.description}
              rows={2}
              maxLength={600}
              onChange={(e) => update(item.id, { description: e.target.value })}
              placeholder="What this includes."
              className="text-[12px]"
            />
          </ItemCard>
        ))}
        <AddRowButton label={kind === 'process' ? 'Add step' : 'Add service'} onClick={() => onChange([...services, emptyService()])} />
      </div>
    </>
  )
}

export function TestimonialsEditor({
  testimonials,
  onChange,
}: {
  testimonials: Testimonial[]
  onChange: (next: Testimonial[]) => void
}) {
  function update(id: string, partial: Partial<Testimonial>) {
    onChange(testimonials.map((t) => (t.id === id ? { ...t, ...partial } : t)))
  }
  return (
    <>
      <PanelIntro title="Testimonials" description="A few words from clients or collaborators." />
      <div className="flex flex-col gap-2.5 p-3">
        {testimonials.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.author || `Quote ${index + 1}`}
            onRemove={() => onChange(testimonials.filter((t) => t.id !== item.id))}
          >
            <LabeledTextArea
              label="Quote"
              value={item.quote}
              rows={3}
              maxLength={800}
              onChange={(e) => update(item.id, { quote: e.target.value })}
              placeholder="What they said."
              className="text-[12px]"
            />
            <TwoCol>
              <SmallInput label="Name" value={item.author} onChange={(author) => update(item.id, { author })} placeholder="Their name" />
              <SmallInput label="Role" value={item.role} onChange={(role) => update(item.id, { role })} placeholder="Founder, Studio" />
            </TwoCol>
          </ItemCard>
        ))}
        <AddRowButton label="Add testimonial" onClick={() => onChange([...testimonials, emptyTestimonial()])} />
      </div>
    </>
  )
}

export function AchievementsEditor({
  achievements,
  certifications,
  onChange,
  onCertifications,
}: {
  achievements: string[]
  certifications: string[]
  onChange: (next: string[]) => void
  onCertifications: (next: string[]) => void
}) {
  return (
    <>
      <PanelIntro title="Achievements" description="Awards, press, talks and certifications." />
      <div className="flex flex-col gap-5 p-3">
        <div>
          <p className="mb-2 text-[11px] font-medium text-muted">Awards & recognition</p>
          <TagsInput values={achievements} onChange={onChange} placeholder="Add an award and press Enter" />
        </div>
        <div>
          <p className="mb-2 text-[11px] font-medium text-muted">Certifications</p>
          <TagsInput values={certifications} onChange={onCertifications} placeholder="Add a certification" />
        </div>
      </div>
    </>
  )
}
