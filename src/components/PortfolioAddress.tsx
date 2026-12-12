import { useEffect, useState } from 'react'
import { AlertTriangle, Check, Copy, Globe, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { cn } from '@/lib/utils'

function normalizeAddress(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30)
}

/**
 * Customer-facing portfolio address. It never mentions hosting technology —
 * people only see the link visitors will use.
 */
export function PortfolioAddress({ current, className }: { current: string | null; className?: string }) {
  const { data, refresh } = useSession()
  const baseUrl = (data?.portfolioBaseUrl || window.location.origin).replace(/\/$/, '')
  const [draft, setDraft] = useState(current || '')
  const [touched, setTouched] = useState(false)
  const [checking, setChecking] = useState(false)
  const [available, setAvailable] = useState<boolean | null>(null)
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!touched) setDraft(current || '')
  }, [current, touched])

  const normalized = normalizeAddress(draft)
  const changed = normalized !== (current || '')
  const currentUrl = current ? `${baseUrl}/${current}` : ''

  async function check() {
    if (!normalized) return
    setChecking(true)
    setReason('')
    try {
      const result = await api.get<{ available: boolean; reason: string }>(
        `/api/username/available?u=${encodeURIComponent(normalized)}`,
      )
      setAvailable(result.available)
      setReason(result.reason || '')
    } catch (err) {
      setAvailable(null)
      setReason(errorMessage(err))
    } finally {
      setChecking(false)
    }
  }

  async function save() {
    if (!normalized || !changed) return
    setSaving(true)
    setReason('')
    try {
      await api.put<{ username: string }>('/api/username', { username: normalized })
      setTouched(false)
      setAvailable(null)
      await refresh()
      toast.success('Your portfolio address is updated')
    } catch (err) {
      setReason(errorMessage(err))
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {currentUrl && (
        <div className="flex min-w-0 items-center gap-2 rounded-[10px] border border-line bg-surface-2 px-3 py-2.5">
          <Globe size={13} className="shrink-0 text-faint" />
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-ink-2 hover:text-accent"
          >
            {currentUrl.replace(/^https?:\/\//, '')}
          </a>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(currentUrl).then(() => toast('Link copied'))
            }}
            className="rounded-full border border-line px-2.5 py-1 text-[10.5px] text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <Copy size={10} className="mr-1 inline" /> Copy
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="portfolio-address" className="mb-1.5 block text-[12px] font-medium text-ink-2">
            {current ? 'Change your address' : 'Choose your address'}
          </label>
          <div className="flex min-w-0 items-center rounded-[10px] border border-line bg-surface px-3 focus-within:border-accent">
            <span className="hidden shrink-0 select-none font-mono text-[11.5px] text-faint sm:inline">
              {baseUrl.replace(/^https?:\/\//, '')}/
            </span>
            <span className="shrink-0 select-none font-mono text-[11.5px] text-faint sm:hidden">/</span>
            <input
              id="portfolio-address"
              value={draft}
              onChange={(event) => {
                setTouched(true)
                setDraft(event.target.value)
                setAvailable(null)
                setReason('')
              }}
              onBlur={() => {
                if (normalized && changed) void check()
              }}
              placeholder="yourname"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 font-mono text-[12px] text-ink outline-none"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={check}
          disabled={checking || !normalized || !changed}
          className="btn btn-ghost btn-sm"
        >
          {checking ? <Loader2 size={12} className="animate-spin" /> : null} Check
        </button>
        <button type="button" onClick={save} disabled={saving || !changed || available === false} className="btn btn-accent btn-sm">
          {saving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Save
        </button>
      </div>

      {available === true && changed && (
        <p className="flex items-center gap-1.5 text-[11.5px] text-success">
          <Check size={12} /> {normalized} is available.
        </p>
      )}
      {reason && <p className="text-[11.5px] text-danger">{reason}</p>}
      {changed && current && (
        <p className="flex gap-2 rounded-[8px] border border-warning/25 bg-warning-soft px-3 py-2 text-[11px] leading-relaxed text-warning">
          <AlertTriangle size={12} className="mt-0.5 shrink-0" />
          Changing your address changes your public link. Your live portfolio moves with it, and older links stop
          working.
        </p>
      )}
      {!current && (
        <p className="text-[11px] leading-relaxed text-faint">
          This is the link you share with people. You can change it later.
        </p>
      )}
    </div>
  )
}
