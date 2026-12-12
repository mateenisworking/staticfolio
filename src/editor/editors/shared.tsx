import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { TextInput } from '@/components/Fields'
import { cn } from '@/lib/utils'
import type { SocialLink } from '@shared/portfolio/types'
import { newId } from '@shared/portfolio/types'

export function PanelIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="border-b border-line px-5 py-4">
      <h2 className="font-display text-[14.5px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{description}</p>
    </div>
  )
}

export function ItemCard({
  title,
  children,
  onRemove,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  removeLabel = 'Remove',
}: {
  title: string
  children: ReactNode
  onRemove: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
  canMoveUp?: boolean
  canMoveDown?: boolean
  removeLabel?: string
}) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
      <div className="flex items-center gap-1 border-b border-line bg-surface-2/70 px-2 py-1.5">
        <p className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-ink-2">{title || 'Untitled'}</p>
        {onMoveUp && (
          <button onClick={onMoveUp} disabled={!canMoveUp} className="rounded p-1 text-faint hover:bg-surface hover:text-ink disabled:opacity-25" aria-label="Move up">
            <ArrowUp size={12} />
          </button>
        )}
        {onMoveDown && (
          <button onClick={onMoveDown} disabled={!canMoveDown} className="rounded p-1 text-faint hover:bg-surface hover:text-ink disabled:opacity-25" aria-label="Move down">
            <ArrowDown size={12} />
          </button>
        )}
        <button onClick={onRemove} className="rounded p-1 text-faint hover:bg-danger-soft hover:text-danger" aria-label={removeLabel}>
          <X size={13} />
        </button>
      </div>
      <div className="flex flex-col gap-3 p-3">{children}</div>
    </div>
  )
}

export function AddRowButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="btn btn-ghost btn-sm w-full border-dashed text-[12px] text-muted hover:text-ink">
      <Plus size={13} /> {label}
    </button>
  )
}

export function SmallInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  maxLength,
}: {
  label?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  maxLength?: number
}) {
  return (
    <label className="flex flex-col gap-1">
      {label && <span className="text-[10.5px] font-medium text-muted">{label}</span>}
      <TextInput
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="px-2.5 py-1.5 text-[12.5px]"
      />
    </label>
  )
}

export function TwoCol({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2.5">{children}</div>
}

export function TagsInput({ values, onChange, placeholder }: { values: string[]; onChange: (next: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('')

  function commit() {
    const value = draft.trim()
    if (!value) return
    if (!values.includes(value)) onChange([...values, value])
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {values.map((value, index) => (
          <span
            key={`${value}-${index}`}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 py-0.5 pl-2.5 pr-1 text-[11.5px]"
          >
            {value}
            <button
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              className="rounded-full p-0.5 text-faint hover:bg-danger-soft hover:text-danger"
              aria-label={`Remove ${value}`}
            >
              <X size={10} />
            </button>
          </span>
        ))}
        {values.length === 0 && <span className="text-[11.5px] text-faint">Nothing added yet</span>}
      </div>
      <div className="flex gap-1.5">
        <TextInput
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              commit()
            }
            if (e.key === 'Backspace' && !draft && values.length) onChange(values.slice(0, -1))
          }}
          placeholder={placeholder || 'Type and press Enter'}
          className="px-2.5 py-1.5 text-[12.5px]"
        />
        <button onClick={commit} className="btn btn-ghost btn-sm shrink-0" aria-label="Add">
          <Plus size={13} />
        </button>
      </div>
    </div>
  )
}

export function ImageUrlField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
}) {
  const [broken, setBroken] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10.5px] font-medium text-muted">{label}</span>
      <div className="flex gap-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-2">
          {value && !broken ? (
            <img src={value} alt="" className="h-full w-full object-cover" onError={() => setBroken(true)} loading="lazy" />
          ) : (
            <span className="text-[9px] text-faint">None</span>
          )}
        </div>
        <TextInput
          value={value}
          placeholder="https://…"
          onChange={(e) => {
            setBroken(false)
            onChange(e.target.value)
          }}
          className="px-2.5 py-1.5 text-[12px]"
        />
      </div>
      {hint && <p className="text-[10px] leading-snug text-faint">{hint}</p>}
    </div>
  )
}

export function SocialsEditor({ socials, onChange }: { socials: SocialLink[]; onChange: (next: SocialLink[]) => void }) {
  return (
    <div className="flex flex-col gap-2">
      {socials.map((social, index) => (
        <div key={social.id} className="flex items-start gap-1.5">
          <TextInput
            value={social.label}
            placeholder="Label"
            onChange={(e) => onChange(socials.map((s, i) => (i === index ? { ...s, label: e.target.value } : s)))}
            className="w-24 shrink-0 px-2 py-1.5 text-[12px]"
            aria-label="Link label"
          />
          <TextInput
            value={social.url}
            placeholder="https://…"
            onChange={(e) => onChange(socials.map((s, i) => (i === index ? { ...s, url: e.target.value } : s)))}
            className="px-2 py-1.5 text-[12px]"
            aria-label="Link URL"
          />
          <button
            onClick={() => onChange(socials.filter((_, i) => i !== index))}
            className="mt-0.5 rounded p-1.5 text-faint hover:bg-danger-soft hover:text-danger"
            aria-label={`Remove ${social.label || 'link'}`}
          >
            <X size={12} />
          </button>
        </div>
      ))}
      {socials.length < 8 && (
        <AddRowButton label="Add link" onClick={() => onChange([...socials, { id: newId('soc'), label: '', url: '' }])} />
      )}
    </div>
  )
}

export function PanelSection({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className={cn('flex flex-col gap-3 border-b border-line px-5 py-5 last:border-b-0')}>
      <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">{title}</h3>
      {children}
      {hint && <p className="text-[10.5px] leading-relaxed text-faint">{hint}</p>}
    </section>
  )
}
