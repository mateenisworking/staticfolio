import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError, errorMessage } from '@/lib/api'
import { applyTemplate, normalizeDocument, isSampleContent } from '@shared/portfolio/document'
import type { PortfolioDocument, PortfolioSummary, SectionId } from '@shared/portfolio/types'

export type SaveStatus = 'loading' | 'saved' | 'dirty' | 'saving' | 'error' | 'conflict'

export interface PortfolioDetail extends PortfolioSummary {
  document: PortfolioDocument
}

const MAX_HISTORY = 60

export function usePortfolioEditor(id: string | undefined) {
  const [portfolio, setPortfolio] = useState<PortfolioDetail | null>(null)
  const [doc, setDoc] = useState<PortfolioDocument | null>(null)
  const [name, setName] = useState('')
  const [revision, setRevision] = useState(0)
  const [status, setStatus] = useState<SaveStatus>('loading')
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState<PortfolioDetail | null>(null)
  const [notFound, setNotFound] = useState(false)

  const past = useRef<PortfolioDocument[]>([])
  const future = useRef<PortfolioDocument[]>([])
  const [historyVersion, setHistoryVersion] = useState(0)
  const lastSaved = useRef<string>('')
  const savingRef = useRef(false)
  const revisionRef = useRef(0)
  const docRef = useRef<PortfolioDocument | null>(null)
  const nameRef = useRef('')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    docRef.current = doc
  }, [doc])
  useEffect(() => {
    nameRef.current = name
  }, [name])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setStatus('loading')
    api
      .get<{ portfolio: PortfolioDetail }>(`/api/portfolios/${id}`)
      .then((res) => {
        if (cancelled) return
        const p = res.portfolio
        setPortfolio(p)
        setDoc(p.document)
        setName(p.name)
        setRevision(p.revision)
        revisionRef.current = p.revision
        lastSaved.current = JSON.stringify({ doc: p.document, name: p.name })
        past.current = []
        future.current = []
        setHistoryVersion((v) => v + 1)
        setStatus('saved')
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 404) setNotFound(true)
        else setError(errorMessage(err))
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const saveNow = useCallback(async () => {
    const current = docRef.current
    if (!current || !id || savingRef.current) return
    const payload = JSON.stringify({ doc: current, name: nameRef.current })
    if (payload === lastSaved.current) {
      setStatus('saved')
      return
    }
    savingRef.current = true
    setStatus('saving')
    setError('')
    try {
      const res = await api.put<{ portfolio: PortfolioDetail }>(`/api/portfolios/${id}`, {
        document: current,
        name: nameRef.current,
        revision: revisionRef.current,
      })
      revisionRef.current = res.portfolio.revision
      setRevision(res.portfolio.revision)
      lastSaved.current = payload
      setPortfolio(res.portfolio)
      setConflict(null)
      setStatus('saved')
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const currentServer = (err.payload as { current?: PortfolioDetail } | null)?.current ?? null
        setConflict(currentServer)
        setStatus('conflict')
      } else {
        setError(errorMessage(err))
        setStatus('error')
      }
    } finally {
      savingRef.current = false
    }
  }, [id])

  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      void saveNow()
    }, 900)
  }, [saveNow])

  const update = useCallback(
    (mutator: (draft: PortfolioDocument) => void, options: { history?: boolean } = {}) => {
      const current = docRef.current
      if (!current) return
      const next = structuredClone(current)
      mutator(next)
      if (options.history !== false) {
        past.current = [...past.current.slice(-MAX_HISTORY), current]
        future.current = []
        setHistoryVersion((v) => v + 1)
      }
      docRef.current = next
      setDoc(next)
      setStatus('dirty')
      scheduleSave()
    },
    [scheduleSave],
  )

  const setPortfolioName = useCallback(
    (value: string) => {
      nameRef.current = value
      setName(value)
      setStatus('dirty')
      scheduleSave()
    },
    [scheduleSave],
  )

  const undo = useCallback(() => {
    const current = docRef.current
    const previous = past.current.pop()
    if (!previous || !current) return
    future.current = [...future.current.slice(-MAX_HISTORY), current]
    docRef.current = previous
    setDoc(previous)
    setHistoryVersion((v) => v + 1)
    setStatus('dirty')
    scheduleSave()
  }, [scheduleSave])

  const redo = useCallback(() => {
    const current = docRef.current
    const next = future.current.pop()
    if (!next || !current) return
    past.current = [...past.current.slice(-MAX_HISTORY), current]
    docRef.current = next
    setDoc(next)
    setHistoryVersion((v) => v + 1)
    setStatus('dirty')
    scheduleSave()
  }, [scheduleSave])

  const switchTemplate = useCallback(
    (templateId: string) => {
      update((draft) => {
        const switched = applyTemplate(draft, templateId)
        draft.presentation = switched.presentation
      })
    },
    [update],
  )

  const toggleSection = useCallback(
    (sectionId: SectionId) => {
      update((draft) => {
        const section = draft.presentation.sections.find((s) => s.id === sectionId)
        if (section) section.enabled = !section.enabled
      })
    },
    [update],
  )

  const reorderSections = useCallback(
    (from: number, to: number) => {
      update((draft) => {
        const list = draft.presentation.sections
        if (from < 0 || to < 0 || from >= list.length || to >= list.length) return
        const [moved] = list.splice(from, 1)
        list.splice(to, 0, moved)
      })
    },
    [update],
  )

  const addSection = useCallback(
    (sectionId: SectionId) => {
      update((draft) => {
        const existing = draft.presentation.sections.find((s) => s.id === sectionId)
        if (existing) {
          existing.enabled = true
          return
        }
        draft.presentation.sections.push({ id: sectionId, enabled: true })
      })
    },
    [update],
  )

  const removeSection = useCallback(
    (sectionId: SectionId) => {
      update((draft) => {
        draft.presentation.sections = draft.presentation.sections.filter((s) => s.id !== sectionId)
      })
    },
    [update],
  )

  const acceptConflict = useCallback(() => {
    if (!conflict) return
    docRef.current = conflict.document
    nameRef.current = conflict.name
    setDoc(conflict.document)
    setName(conflict.name)
    setRevision(conflict.revision)
    revisionRef.current = conflict.revision
    lastSaved.current = JSON.stringify({ doc: conflict.document, name: conflict.name })
    setConflict(null)
    setStatus('saved')
  }, [conflict])

  /** Keep the local edits but adopt the server's revision, then save over it. */
  const discardConflict = useCallback(() => {
    if (conflict) {
      revisionRef.current = conflict.revision
      setRevision(conflict.revision)
    }
    setConflict(null)
    setStatus('dirty')
    scheduleSave()
  }, [conflict, scheduleSave])

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (status === 'dirty' || status === 'saving' || status === 'error') {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [status])

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [])

  const sample = doc ? isSampleContent(doc) : false

  return {
    portfolio,
    doc,
    name,
    revision,
    status,
    error,
    conflict,
    notFound,
    sample,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    historyVersion,
    update,
    setPortfolioName,
    undo,
    redo,
    saveNow,
    switchTemplate,
    toggleSection,
    reorderSections,
    addSection,
    removeSection,
    acceptConflict,
    discardConflict,
    normalizeDocument,
  }
}
