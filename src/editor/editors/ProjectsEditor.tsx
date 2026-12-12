import { LabeledTextArea } from '@/components/Fields'
import { emptyProject, type Project } from '@shared/portfolio/types'
import { AddRowButton, ImageUrlField, ItemCard, PanelIntro, SmallInput, TwoCol } from './shared'

export function ProjectsEditor({
  projects,
  onChange,
}: {
  projects: Project[]
  onChange: (next: Project[]) => void
}) {
  function update(id: string, partial: Partial<Project>) {
    onChange(projects.map((p) => (p.id === id ? { ...p, ...partial } : p)))
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...projects]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onChange(next)
  }

  return (
    <>
      <PanelIntro
        title="Projects"
        description="Your selected work. Each project needs a title and an image to look its best; everything else is optional."
      />
      <div className="flex flex-col gap-2.5 p-3">
        {projects.map((project, index) => (
          <ItemCard
            key={project.id}
            title={project.title || `Project ${index + 1}`}
            onRemove={() => onChange(projects.filter((p) => p.id !== project.id))}
            onMoveUp={() => move(index, -1)}
            onMoveDown={() => move(index, 1)}
            canMoveUp={index > 0}
            canMoveDown={index < projects.length - 1}
            removeLabel={`Remove ${project.title || 'project'}`}
          >
            <SmallInput label="Title" value={project.title} onChange={(title) => update(project.id, { title })} placeholder="Project name" maxLength={120} />
            <TwoCol>
              <SmallInput label="Category" value={project.category} onChange={(category) => update(project.id, { category })} placeholder="Brand identity" />
              <SmallInput label="Year / date" value={project.date} onChange={(date) => update(project.id, { date })} placeholder="2025" />
            </TwoCol>
            <LabeledTextArea
              label="Description"
              value={project.description}
              rows={3}
              maxLength={1200}
              onChange={(e) => update(project.id, { description: e.target.value })}
              placeholder="What it was, what you did, what changed."
              className="text-[12px]"
            />
            <ImageUrlField
              label="Cover image"
              value={project.coverImage}
              onChange={(coverImage) => update(project.id, { coverImage })}
              hint="A wide or portrait image both work — the template crops it."
            />
            <SmallInput label="Project link" value={project.url} onChange={(url) => update(project.id, { url })} placeholder="https://…" />
            <SmallInput
              label="Video link (YouTube or Vimeo)"
              value={project.videoUrl}
              onChange={(videoUrl) => update(project.id, { videoUrl })}
              placeholder="https://youtu.be/…"
            />
            <SmallInput label="Client" value={project.client} onChange={(client) => update(project.id, { client })} placeholder="Optional" />
          </ItemCard>
        ))}
        <AddRowButton label="Add project" onClick={() => onChange([...projects, emptyProject()])} />
        {projects.length === 0 && (
          <p className="text-[11px] leading-relaxed text-faint">
            No projects yet — the projects section is hidden on your site until you add one.
          </p>
        )}
      </div>
    </>
  )
}
