import { LabeledTextArea } from '@/components/Fields'
import { emptyProject, type Project } from '@shared/portfolio/types'
import { AddRowButton, ImageUrlField, ItemCard, PanelIntro, SmallInput, TwoCol } from './shared'

export type ProjectKind = 'project' | 'video' | 'gallery' | 'campaign' | 'writing' | 'automation'

const copy: Record<
  ProjectKind,
  {
    title: string
    description: string
    urlLabel: string
    urlPlaceholder: string
    showVideo: boolean
    showImages: boolean
    showMetric: boolean
    showRole: boolean
    metricLabel: string
    metricPlaceholder: string
    clientLabel: string
    categoryLabel: string
    categoryPlaceholder: string
  }
> = {
  project: {
    title: 'Projects',
    description: 'Your selected work. A title and an image carry most of the weight; everything else is optional.',
    urlLabel: 'Project link',
    urlPlaceholder: 'https://…',
    showVideo: true,
    showImages: false,
    showMetric: false,
    showRole: true,
    metricLabel: 'Result',
    metricPlaceholder: '+38% conversion',
    clientLabel: 'Client',
    categoryLabel: 'Category',
    categoryPlaceholder: 'Brand identity',
  },
  video: {
    title: 'Videos',
    description: 'Paste a YouTube or Vimeo link and the design turns it into a playable project. Cover images are optional.',
    urlLabel: 'Watch link',
    urlPlaceholder: 'https://vimeo.com/…',
    showVideo: true,
    showImages: false,
    showMetric: false,
    showRole: true,
    metricLabel: 'Result',
    metricPlaceholder: 'Official selection',
    clientLabel: 'Client / director',
    categoryLabel: 'Format',
    categoryPlaceholder: 'Short documentary · 24 min',
  },
  gallery: {
    title: 'Galleries',
    description: 'Image-led work. Add a cover for the grid, then one URL per line for the full series.',
    urlLabel: 'Project link',
    urlPlaceholder: 'https://…',
    showVideo: false,
    showImages: true,
    showMetric: false,
    showRole: false,
    metricLabel: 'Result',
    metricPlaceholder: '',
    clientLabel: 'Client',
    categoryLabel: 'Category',
    categoryPlaceholder: 'Editorial series',
  },
  campaign: {
    title: 'Campaigns',
    description: 'Lead with the result. The metric is the first thing a client reads, so keep it short and concrete.',
    urlLabel: 'Case study link',
    urlPlaceholder: 'https://…',
    showVideo: false,
    showImages: false,
    showMetric: true,
    showRole: false,
    metricLabel: 'Result',
    metricPlaceholder: '+182% reach',
    clientLabel: 'Client',
    categoryLabel: 'Channel / discipline',
    categoryPlaceholder: 'Paid social',
  },
  writing: {
    title: 'Writing',
    description: 'Published pieces and copywriting work. Link the article and name the publication so the byline reads correctly.',
    urlLabel: 'Article link',
    urlPlaceholder: 'https://…',
    showVideo: false,
    showImages: false,
    showMetric: false,
    showRole: false,
    metricLabel: 'Result',
    metricPlaceholder: '',
    clientLabel: 'Publication',
    categoryLabel: 'Format',
    categoryPlaceholder: 'Essay · 2,400 words',
  },
  automation: {
    title: 'Automations',
    description: 'Describe the workflow: the tools it connects, what it replaced, and the time or cost it saved.',
    urlLabel: 'Walkthrough link',
    urlPlaceholder: 'https://…',
    showVideo: false,
    showImages: false,
    showMetric: true,
    showRole: false,
    metricLabel: 'Outcome',
    metricPlaceholder: '18 hrs/week saved',
    clientLabel: 'Client',
    categoryLabel: 'Tools & integrations',
    categoryPlaceholder: 'Make · OpenAI · Airtable',
  },
}

export function ProjectsEditor({
  projects,
  onChange,
  kind = 'project',
}: {
  projects: Project[]
  onChange: (next: Project[]) => void
  kind?: ProjectKind
}) {
  const labels = copy[kind]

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
      <PanelIntro title={labels.title} description={labels.description} />
      <div className="flex flex-col gap-2.5 p-3">
        {projects.map((project, index) => (
          <ItemCard
            key={project.id}
            title={project.title || `Item ${index + 1}`}
            onRemove={() => onChange(projects.filter((p) => p.id !== project.id))}
            onMoveUp={() => move(index, -1)}
            onMoveDown={() => move(index, 1)}
            canMoveUp={index > 0}
            canMoveDown={index < projects.length - 1}
            removeLabel={`Remove ${project.title || 'item'}`}
          >
            <SmallInput label="Title" value={project.title} onChange={(title) => update(project.id, { title })} placeholder="Project name" maxLength={120} />
            <TwoCol>
              <SmallInput
                label={labels.categoryLabel}
                value={project.category}
                onChange={(category) => update(project.id, { category })}
                placeholder={labels.categoryPlaceholder}
              />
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
              hint={kind === 'gallery' ? 'The image that represents the series in the grid.' : 'A wide or portrait image both work — the design crops it.'}
            />
            {labels.showImages && (
              <LabeledTextArea
                label="Gallery images"
                value={project.images.join('\n')}
                rows={4}
                onChange={(e) =>
                  update(project.id, {
                    images: e.target.value
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean),
                  })
                }
                placeholder={'https://…\nhttps://…'}
                hint="One image URL per line. These fill the gallery in image-led designs."
                className="font-mono text-[11px]"
              />
            )}
            <SmallInput label={labels.urlLabel} value={project.url} onChange={(url) => update(project.id, { url })} placeholder={labels.urlPlaceholder} />
            {labels.showVideo && (
              <SmallInput
                label="Video link (YouTube or Vimeo)"
                value={project.videoUrl}
                onChange={(videoUrl) => update(project.id, { videoUrl })}
                placeholder="https://youtu.be/…"
              />
            )}
            {labels.showMetric && (
              <SmallInput
                label={labels.metricLabel}
                value={project.metric}
                onChange={(metric) => update(project.id, { metric })}
                placeholder={labels.metricPlaceholder}
              />
            )}
            {labels.showRole && (
              <SmallInput label="Your role" value={project.role} onChange={(role) => update(project.id, { role })} placeholder="Edit & colour" />
            )}
            <SmallInput
              label={labels.clientLabel}
              value={project.client}
              onChange={(client) => update(project.id, { client })}
              placeholder="Optional"
            />
          </ItemCard>
        ))}
        <AddRowButton label={`Add ${labels.title.slice(0, -1).toLowerCase()}`} onClick={() => onChange([...projects, emptyProject()])} />
        {projects.length === 0 && (
          <p className="text-[11px] leading-relaxed text-faint">
            Nothing here yet — the section is hidden on your site until you add something.
          </p>
        )}
      </div>
    </>
  )
}
