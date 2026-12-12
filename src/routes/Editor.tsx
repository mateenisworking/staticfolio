import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, LayoutList, Palette, PenLine, X } from 'lucide-react'
import { toast } from 'sonner'
import { usePortfolioEditor } from '@/editor/usePortfolioEditor'
import { EditorTopBar, PreviewToolbar } from '@/editor/TopBar'
import { PreviewFrame, type Device } from '@/editor/PreviewFrame'
import { DesignPanel, PageSettingsModal, SectionsPanel } from '@/editor/SidePanels'
import { ContentPanel } from '@/editor/ContentPanel'
import { Spinner } from '@/components/ui'
import { useSession } from '@/lib/session'
import { cn, hostOf } from '@/lib/utils'
import { SECTION_LABELS, type SectionId } from '@shared/portfolio/types'

export function Editor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editor = usePortfolioEditor(id)
  const { data: session } = useSession()
  const previewAddress = session?.user?.username
    ? `${hostOf(session.portfolioBaseUrl || '')}/${session.user.username}`
    : undefined
  const [selected, setSelected] = useState<SectionId>('hero')
  const [tab, setTab] = useState<'content' | 'design'>(params.get('tab') === 'design' ? 'design' : 'content')
  const [device, setDevice] = useState<Device>('desktop')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<'sections' | 'content' | null>(null)

  const { doc, saveNow, undo, redo, canUndo, canRedo } = editor
  const activeSection: SectionId = doc && doc.presentation.sections.some((s) => s.id === selected) ? selected : 'hero'

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const editing = target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      if (editing) return
      const mod = event.metaKey || event.ctrlKey
      if (!mod) return
      if (event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      }
      if (event.key.toLowerCase() === 's') {
        event.preventDefault()
        void saveNow()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, saveNow])

  if (editor.notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-6 text-center">
        <h1 className="display text-[30px]">Portfolio not found</h1>
        <p className="text-[13.5px] text-muted">It may have been deleted, or it belongs to another account.</p>
        <Link to="/dashboard" className="btn btn-primary">Back to dashboard</Link>
      </div>
    )
  }

  if (!doc) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper text-muted">
        {editor.status === 'error' ? (
          <>
            <p className="text-[13px] text-danger">{editor.error}</p>
            <Link to="/dashboard" className="btn btn-ghost btn-sm">Back to dashboard</Link>
          </>
        ) : (
          <>
            <Spinner />
            <span className="text-[12px]">Opening your portfolio…</span>
          </>
        )}
      </div>
    )
  }

  async function goTo(path: string) {
    await saveNow()
    navigate(path)
  }

  const sectionsPanel = (
    <SectionsPanel
      doc={doc}
      selected={activeSection}
      onSelect={(section) => {
        setSelected(section)
        setTab('content')
      }}
      onToggle={editor.toggleSection}
      onAdd={editor.addSection}
      onRemove={editor.removeSection}
      onReorder={editor.reorderSections}
    />
  )

  const designPanel = (
    <DesignPanel
      doc={doc}
      onSwitchTemplate={(templateId) => {
        editor.switchTemplate(templateId)
        toast.success('Template changed — your content was kept')
      }}
      onTheme={(partial) =>
        editor.update((draft) => {
          draft.presentation.theme = { ...draft.presentation.theme, ...partial }
        })
      }
    />
  )

  const contentPanel = (
    <>
      {editor.sample && (
        <div className="border-b border-warning/25 bg-warning-soft px-4 py-3 text-[11.5px] leading-relaxed text-warning">
          <span className="font-semibold">This is sample content.</span> Replace the name, projects and links with your
          own before publishing.
        </div>
      )}
      <ContentPanel
        doc={doc}
        section={activeSection}
        update={(mutator) => editor.update(mutator)}
      />
    </>
  )

  const tabSwitcher = (
    <div className="grid grid-cols-2 gap-1 rounded-full bg-paper-2 p-1">
      {(
        [
          ['content', LayoutList, 'Content'],
          ['design', Palette, 'Design'],
        ] as const
      ).map(([value, Icon, label]) => (
        <button
          key={value}
          onClick={() => setTab(value)}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[12px] transition-colors',
            tab === value ? 'bg-accent font-medium text-white shadow-sm' : 'text-muted hover:text-ink',
          )}
        >
          <Icon size={13} /> {label}
        </button>
      ))}
    </div>
  )

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-paper">
      <EditorTopBar
        portfolioId={id!}
        name={editor.name}
        onRename={editor.setPortfolioName}
        status={editor.status}
        error={editor.error}
        onRetry={() => void saveNow()}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        onOpenSettings={() => setSettingsOpen(true)}
        onPublish={() => void goTo(`/publish/${id}`)}
        onBack={() => void goTo('/dashboard')}
      />

      {editor.status === 'conflict' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-danger/20 bg-danger-soft px-4 py-2.5 text-[12px] text-danger">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle size={13} /> This portfolio was changed in another tab. Your local edits are still here.
          </span>
          <div className="flex gap-2">
            <button onClick={editor.acceptConflict} className="rounded-full border border-danger/30 px-3 py-1 text-[11.5px] hover:bg-white/50">
              Load latest version
            </button>
            <button onClick={editor.discardConflict} className="rounded-full bg-danger px-3 py-1 text-[11.5px] text-white">
              Keep my version
            </button>
          </div>
        </div>
      )}
      {editor.status === 'error' && editor.error && (
        <div className="flex items-center gap-2 border-b border-danger/20 bg-danger-soft px-4 py-2.5 text-[12px] text-danger">
          <AlertTriangle size={13} /> {editor.error}
          <button onClick={() => void saveNow()} className="ml-auto font-medium underline">Retry save</button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[268px] shrink-0 flex-col border-r border-line bg-surface lg:flex">
          <div className="shrink-0 border-b border-line p-2">{tabSwitcher}</div>
          <div className="min-h-0 flex-1 overflow-y-auto">{tab === 'content' ? sectionsPanel : designPanel}</div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <PreviewToolbar device={device} onDevice={setDevice} />
          <PreviewFrame
            doc={doc}
            device={device}
            address={previewAddress}
            onSelectSection={(section) => {
              setSelected(section)
              if (window.innerWidth < 1024) setMobilePanel('content')
            }}
            refreshKey={0}
          />
        </main>

        <aside className="hidden w-[360px] shrink-0 flex-col border-l border-line bg-surface lg:flex">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-5 py-3">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
              {SECTION_LABELS[activeSection]}
            </p>
            <button onClick={() => setSettingsOpen(true)} className="text-[11.5px] text-muted transition-colors hover:text-accent">
              Page settings
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{contentPanel}</div>
        </aside>
      </div>

      {/* Mobile action bar */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-t border-line bg-surface px-3 lg:hidden">
        <button onClick={() => setMobilePanel('sections')} className="btn btn-ghost btn-sm flex-1">
          <LayoutList size={14} /> Sections
        </button>
        <button onClick={() => setMobilePanel('content')} className="btn btn-ghost btn-sm flex-1">
          <PenLine size={14} /> Edit {SECTION_LABELS[activeSection]}
        </button>
      </div>

      {mobilePanel && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-night/40 backdrop-blur-[2px]" onClick={() => setMobilePanel(null)} aria-hidden="true" />
          <div
            className={cn(
              'absolute bottom-0 top-0 flex w-[90%] max-w-[380px] flex-col bg-surface shadow-2xl',
              mobilePanel === 'sections' ? 'left-0' : 'right-0',
            )}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="font-display text-[14px] font-semibold">
                {mobilePanel === 'sections' ? 'Sections & design' : SECTION_LABELS[selected]}
              </span>
              <button onClick={() => setMobilePanel(null)} className="rounded-full p-1.5 text-muted hover:bg-paper-2" aria-label="Close panel">
                <X size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {mobilePanel === 'sections' ? (
                <>
                  <div className="border-b border-line p-2">{tabSwitcher}</div>
                  {tab === 'content' ? sectionsPanel : designPanel}
                </>
              ) : (
                contentPanel
              )}
            </div>
          </div>
        </div>
      )}

      <PageSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        doc={doc}
        onMeta={(meta) =>
          editor.update((draft) => {
            draft.meta = { ...draft.meta, ...meta }
          })
        }
      />
    </div>
  )
}
