import { useState } from 'react'
import { ArrowLeft, Check, CloudUpload, ExternalLink, Redo2, RotateCw, Settings2, Undo2 } from 'lucide-react'
import { Spinner } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { SaveStatus } from './usePortfolioEditor'

export function SaveIndicator({ status, error, onRetry }: { status: SaveStatus; error: string; onRetry: () => void }) {
  if (status === 'saving') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
        <Spinner size={10} /> Saving…
      </span>
    )
  }
  if (status === 'dirty') return <span className="text-[11px] text-muted">Unsaved changes</span>
  if (status === 'error') {
    return (
      <button onClick={onRetry} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-danger hover:underline" title={error}>
        <RotateCw size={10} /> Save failed — retry
      </button>
    )
  }
  if (status === 'conflict') return <span className="text-[11px] text-danger">Needs attention</span>
  if (status === 'saved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-success">
        <Check size={11} /> All changes saved
      </span>
    )
  }
  return null
}

function NameField({ name, onCommit }: { name: string; onCommit: (value: string) => void }) {
  const [draft, setDraft] = useState(name)
  function commit() {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== name) onCommit(trimmed)
    else setDraft(name)
  }
  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        if (e.key === 'Escape') {
          setDraft(name)
          ;(e.target as HTMLInputElement).blur()
        }
      }}
      aria-label="Portfolio name"
      className="w-[140px] truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 font-display text-[14.5px] font-semibold tracking-[-0.02em] outline-none transition-colors hover:border-line focus:border-accent focus:bg-surface sm:w-[220px]"
    />
  )
}

export function EditorTopBar({
  portfolioId,
  name,
  onRename,
  status,
  error,
  onRetry,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onOpenSettings,
  onPublish,
  onBack,
}: {
  portfolioId: string
  name: string
  onRename: (value: string) => void
  status: SaveStatus
  error: string
  onRetry: () => void
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
  onOpenSettings: () => void
  onPublish: () => void
  onBack: () => void
}) {
  return (
    <header className="z-30 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 md:px-4">
      <button
        onClick={onBack}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink"
        aria-label="Back to dashboard"
        title="Back to dashboard"
      >
        <ArrowLeft size={17} />
      </button>
      <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
      <div className="min-w-0">
        <NameField key={name} name={name} onCommit={onRename} />
        <div className="flex items-center gap-2 pl-1.5">
          <SaveIndicator status={status} error={error} onRetry={onRetry} />
        </div>
      </div>

      <div className="ml-2 hidden items-center gap-0.5 sm:flex">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-30"
          aria-label="Undo"
          title="Undo"
        >
          <Undo2 size={14} />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-30"
          aria-label="Redo"
          title="Redo"
        >
          <Redo2 size={14} />
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={onOpenSettings}
          className="hidden h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink sm:flex"
          aria-label="Portfolio settings"
          title="Portfolio settings"
        >
          <Settings2 size={16} />
        </button>
        <a
          href={`/api/portfolios/${portfolioId}/preview`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost btn-sm hidden md:inline-flex"
        >
          <ExternalLink size={13} /> Preview
        </a>
        <button onClick={onPublish} className="btn btn-accent btn-sm">
          <CloudUpload size={14} /> Publish
        </button>
      </div>
    </header>
  )
}

export function PreviewToolbar({
  device,
  onDevice,
  className,
}: {
  device: 'desktop' | 'tablet' | 'mobile'
  onDevice: (device: 'desktop' | 'tablet' | 'mobile') => void
  className?: string
}) {
  return (
    <div className={cn('flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line bg-paper-2 px-3 md:px-5', className)}>
      <p className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-faint">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Live preview
      </p>
      <div className="flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5">
        {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
          <button
            key={d}
            onClick={() => onDevice(d)}
            aria-pressed={device === d}
            className={cn(
              'rounded-full px-3 py-1 text-[11px] capitalize transition-colors',
              device === d ? 'bg-accent font-medium text-white' : 'text-muted hover:text-ink',
            )}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  )
}
