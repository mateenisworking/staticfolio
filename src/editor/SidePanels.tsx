import { useMemo, useState } from 'react'
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Award,
  Briefcase,
  Check,
  Eye,
  EyeOff,
  FileText,
  Film,
  GraduationCap,
  GripVertical,
  History,
  Image,
  ListOrdered,
  Mail,
  Palette,
  PenLine,
  Plus,
  Quote,
  Sparkles,
  Target,
  Trash2,
  User,
  Users,
  Video,
  Workflow,
  Wrench,
} from 'lucide-react'
import {
  SECTION_LABELS,
  type PortfolioDocument,
  type ProfessionId,
  type SectionId,
  type ThemeSettings,
} from '@shared/portfolio/types'
import { getTemplate, templatesForProfession } from '@shared/portfolio/templates'
import { getProfession, isProfessionId, professions } from '@shared/portfolio/professions'
import { fontPairs, getPalette, palettes } from '@shared/portfolio/theme'
import { cn } from '@/lib/utils'
import { Modal } from '@/components/Modal'
import { LabeledInput, LabeledTextArea } from '@/components/Fields'

const sectionIcons: Record<SectionId, typeof User> = {
  hero: User,
  showreel: Film,
  projects: Briefcase,
  videos: Video,
  gallery: Image,
  about: FileText,
  skills: Wrench,
  experience: History,
  education: GraduationCap,
  services: Sparkles,
  process: ListOrdered,
  campaigns: Target,
  writing: PenLine,
  automations: Workflow,
  socials: Users,
  testimonials: Quote,
  achievements: Award,
  contact: Mail,
}

function SortableSection({
  id,
  enabled,
  active,
  onSelect,
  onToggle,
  onRemove,
  canRemove,
}: {
  id: SectionId
  enabled: boolean
  active: boolean
  onSelect: () => void
  onToggle: () => void
  onRemove: () => void
  canRemove: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const Icon = sectionIcons[id]

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'group flex items-center gap-1 rounded-lg border px-1.5 py-1.5 transition-colors',
        active ? 'border-accent/25 bg-accent-soft' : 'border-transparent hover:border-line hover:bg-surface-2',
        isDragging && 'z-10 border-accent bg-surface shadow-lg',
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1 text-faint opacity-40 transition-opacity hover:opacity-100 active:cursor-grabbing"
        aria-label={`Reorder ${SECTION_LABELS[id]}`}
      >
        <GripVertical size={13} />
      </button>
      <button onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-2 text-left">
        <Icon size={14} className={active ? 'text-accent' : enabled ? 'text-ink-2' : 'text-faint'} />
        <span className={cn('truncate text-[12.5px]', active ? 'font-medium text-ink' : enabled ? 'text-ink-2' : 'text-faint')}>
          {SECTION_LABELS[id]}
        </span>
      </button>
      <button
        onClick={onToggle}
        className="rounded p-1 text-faint transition-colors hover:bg-surface hover:text-ink"
        aria-label={enabled ? `Hide ${SECTION_LABELS[id]}` : `Show ${SECTION_LABELS[id]}`}
        title={enabled ? 'Hide section' : 'Show section'}
      >
        {enabled ? <Eye size={13} /> : <EyeOff size={13} />}
      </button>
      {canRemove && (
        <button
          onClick={onRemove}
          className="rounded p-1 text-faint opacity-0 transition-opacity hover:bg-danger-soft hover:text-danger group-hover:opacity-100"
          aria-label={`Remove ${SECTION_LABELS[id]}`}
          title="Remove section"
        >
          <Trash2 size={12} />
        </button>
      )}
    </div>
  )
}

export function SectionsPanel({
  doc,
  selected,
  onSelect,
  onToggle,
  onAdd,
  onRemove,
  onReorder,
}: {
  doc: PortfolioDocument
  selected: SectionId
  onSelect: (section: SectionId) => void
  onToggle: (section: SectionId) => void
  onAdd: (section: SectionId) => void
  onRemove: (section: SectionId) => void
  onReorder: (from: number, to: number) => void
}) {
  const [adding, setAdding] = useState(false)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const template = getTemplate(doc.presentation.templateId)
  const supported = template.supportedSections
  const present = new Set(doc.presentation.sections.map((s) => s.id))
  const available = supported.filter((id) => !present.has(id))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const from = doc.presentation.sections.findIndex((s) => s.id === active.id)
    const to = doc.presentation.sections.findIndex((s) => s.id === over.id)
    if (from >= 0 && to >= 0) onReorder(from, to)
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center justify-between px-1.5 pt-1">
        <p className="label">Sections</p>
        <span className="text-[10.5px] text-faint">{doc.presentation.sections.length}</span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={doc.presentation.sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-0.5">
            {doc.presentation.sections.map((section) => (
              <SortableSection
                key={section.id}
                id={section.id}
                enabled={section.enabled}
                active={selected === section.id}
                onSelect={() => onSelect(section.id)}
                onToggle={() => onToggle(section.id)}
                onRemove={() => onRemove(section.id)}
                canRemove={section.id !== 'hero'}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {available.length > 0 && (
        <div className="relative">
          <button
            onClick={() => setAdding((v) => !v)}
            className="btn btn-ghost btn-sm w-full justify-start border-dashed text-[12px] text-muted hover:text-ink"
          >
            <Plus size={13} /> Add section
          </button>
          {adding && (
            <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-[10px] border border-line bg-surface p-1 shadow-lg animate-fade">
              {available.map((id) => {
                const Icon = sectionIcons[id]
                return (
                  <button
                    key={id}
                    onClick={() => {
                      onAdd(id)
                      onSelect(id)
                      setAdding(false)
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] hover:bg-paper-2"
                  >
                    <Icon size={13} className="text-muted" /> {SECTION_LABELS[id]}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
      <p className="px-1.5 text-[10.5px] leading-relaxed text-faint">
        Drag to reorder. Hidden sections stay in your portfolio but are not published.
      </p>
    </div>
  )
}

export function DesignPanel({
  doc,
  onTheme,
  onSwitchTemplate,
}: {
  doc: PortfolioDocument
  onTheme: (partial: Partial<ThemeSettings>) => void
  onSwitchTemplate: (id: string) => void
}) {
  const template = getTemplate(doc.presentation.templateId)
  const theme = doc.presentation.theme
  const [templateProfession, setTemplateProfession] = useState<ProfessionId>(
    isProfessionId(template.professionId) ? template.professionId : 'freelancer',
  )
  const availableTemplates = useMemo(() => templatesForProfession(templateProfession), [templateProfession])
  const recommendedForProfession = useMemo(() => new Set(getProfession(templateProfession).templateIds), [templateProfession])
  const recommended = useMemo(() => template?.palettes ?? palettes.map((p) => p.id), [template])
  const allPalettes = useMemo(
    () => [...recommended.map((id) => getPalette(id)), ...palettes.filter((p) => !recommended.includes(p.id))],
    [recommended],
  )
  const fonts = useMemo(() => {
    const ids = template?.fonts ?? fontPairs.map((f) => f.id)
    return fontPairs.filter((f) => ids.includes(f.id))
  }, [template])

  return (
    <div className="flex flex-col gap-6 p-3 pb-8">
      <div className="pt-1">
        <p className="label mb-2 px-1.5">Design</p>
        <select
          value={templateProfession}
          onChange={(event) => setTemplateProfession(event.target.value as ProfessionId)}
          className="field mb-2 px-2 py-1.5 text-[12px]"
          aria-label="Browse designs by profession"
        >
          {professions.map((profession) => (
            <option key={profession.id} value={profession.id}>
              {profession.label}
            </option>
          ))}
        </select>
        <div className="flex flex-col gap-0.5">
          {availableTemplates.map((t) => (
            <button
              key={t.id}
              onClick={() => onSwitchTemplate(t.id)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg border px-2 py-1.5 text-left transition-colors',
                t.id === template.id
                  ? 'border-accent/25 bg-accent-soft'
                  : 'border-transparent hover:border-line hover:bg-surface-2',
              )}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/5"
                style={{ background: t.preview.bg }}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: t.preview.accent }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 truncate text-[12.5px] font-medium">
                  {t.name}
                  {recommendedForProfession.has(t.id) && <Sparkles size={10} className="shrink-0 text-accent" />}
                </span>
                <span className="block truncate text-[10.5px] text-muted">{t.tagline}</span>
              </span>
              {t.id === template.id && <Check size={13} className="text-accent" />}
            </button>
          ))}
        </div>
        <p className="mt-2 px-1.5 text-[10.5px] leading-relaxed text-faint">
          Switching keeps your content and re-fits it to the new layout. Designs are grouped by profession.
        </p>
      </div>

      <div className="border-t border-line pt-4">
        <p className="label mb-2 px-1.5">Colour palette</p>
        <div className="grid grid-cols-2 gap-1.5">
          {allPalettes.map((palette) => (
            <button
              key={palette.id}
              onClick={() => onTheme({ paletteId: palette.id, accent: palette.accent, mode: palette.mode })}
              className={cn(
                'flex items-center gap-2 rounded-lg border p-1.5 text-left transition-colors',
                theme.paletteId === palette.id
                  ? 'border-accent/40 bg-accent-soft/70'
                  : 'border-line hover:border-line-strong',
              )}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                style={{ background: palette.bg, border: `1px solid ${palette.border}` }}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: palette.accent }} />
              </span>
              <span className="truncate text-[11px]">{palette.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-4">
        <p className="label mb-2 px-1.5">Accent</p>
        <div className="flex items-center gap-2 px-1.5">
          <input
            type="color"
            value={theme.accent}
            onChange={(e) => onTheme({ accent: e.target.value })}
            className="h-9 w-11 cursor-pointer rounded-md border border-line bg-surface p-0.5"
            aria-label="Accent colour"
          />
          <input
            value={theme.accent}
            onChange={(e) => {
              const value = e.target.value
              if (/^#[0-9a-fA-F]{0,6}$/.test(value)) onTheme({ accent: value })
            }}
            className="field flex-1 font-mono text-[11.5px] uppercase"
            aria-label="Accent hex value"
          />
        </div>
      </div>

      <div className="border-t border-line pt-4">
        <p className="label mb-2 px-1.5">Typography</p>
        <div className="flex flex-col gap-0.5">
          {fonts.map((font) => (
            <button
              key={font.id}
              onClick={() => onTheme({ fontPairId: font.id })}
              className={cn(
                'flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors',
                theme.fontPairId === font.id
                  ? 'border-accent/25 bg-accent-soft'
                  : 'border-transparent hover:bg-surface-2',
              )}
            >
              <span>
                <span className="block text-[12.5px]">{font.name}</span>
                <span className="block text-[10px] text-muted">{font.note}</span>
              </span>
              {theme.fontPairId === font.id && <Check size={12} className="text-accent" />}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-4">
        <p className="label mb-2 px-1.5">Spacing</p>
        <div className="flex gap-1.5 px-1.5">
          {(['comfortable', 'compact'] as const).map((density) => (
            <button
              key={density}
              onClick={() => onTheme({ density })}
              className={cn(
                'flex-1 rounded-full border px-2 py-1.5 text-[11.5px] capitalize transition-colors',
                theme.density === density
                  ? 'border-accent bg-accent font-medium text-white'
                  : 'border-line text-muted hover:border-line-strong',
              )}
            >
              {density}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PageSettingsModal({
  open,
  onClose,
  doc,
  onMeta,
}: {
  open: boolean
  onClose: () => void
  doc: PortfolioDocument
  onMeta: (meta: Partial<PortfolioDocument['meta']>) => void
}) {
  return (
    <Modal open={open} onClose={onClose} title="Page settings" subtitle="Search and social metadata for your published portfolio" size="md">
      <div className="flex flex-col gap-4 p-5 md:p-6">
        <LabeledInput
          label="Browser title"
          value={doc.meta.title}
          maxLength={120}
          onChange={(e) => onMeta({ title: e.target.value })}
          hint="Shown in the browser tab and search results."
        />
        <LabeledTextArea
          label="Meta description"
          value={doc.meta.description}
          maxLength={300}
          rows={3}
          onChange={(e) => onMeta({ description: e.target.value })}
          hint="Used by search engines and link previews. Around 155 characters is ideal."
        />
        <LabeledInput
          label="Social share image URL"
          value={doc.meta.ogImage}
          placeholder="https://…"
          onChange={(e) => onMeta({ ogImage: e.target.value })}
          hint="Falls back to your profile photo."
        />
        <div className="rounded-[10px] border border-line bg-surface-2 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <Palette size={12} /> Search preview
          </p>
          <p className="mt-2 truncate text-[13px] font-medium text-accent">{doc.meta.title || 'Your name — Your title'}</p>
          <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-muted">
            {doc.meta.description || 'Your introduction appears here as the search description.'}
          </p>
        </div>
      </div>
    </Modal>
  )
}
