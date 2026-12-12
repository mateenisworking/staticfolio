import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { ScaledPreview } from '@/components/ScaledPreview'
import { LabeledInput, LabeledTextArea } from '@/components/Fields'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import { professionIcon } from '@/lib/professions'
import { cn } from '@/lib/utils'
import { professions, getProfession, isProfessionId } from '@shared/portfolio/professions'
import { templatesForProfession } from '@shared/portfolio/templates'
import { createDocument } from '@shared/portfolio/document'
import { renderPortfolio } from '@shared/portfolio/render'
import type { ProfessionId } from '@shared/portfolio/types'

const steps = ['Profession', 'Showcase', 'About you', 'Design']

export function Onboarding() {
  const navigate = useNavigate()
  const { data, refresh } = useSession()
  const initialProfession = isProfessionId(data?.user?.professionId ?? undefined) ? (data?.user?.professionId as ProfessionId) : null

  const [step, setStep] = useState(0)
  const [professionId, setProfessionId] = useState<ProfessionId | null>(initialProfession)
  const [showcase, setShowcase] = useState<string[]>([])
  const [browseProfession, setBrowseProfession] = useState<ProfessionId | null>(null)
  const [templateId, setTemplateId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [profile, setProfile] = useState({
    name: data?.user?.name ?? '',
    title: '',
    intro: '',
    location: '',
    email: data?.user?.email ?? '',
  })

  const profession = professionId ? getProfession(professionId) : null
  const recommended = profession ? templatesForProfession(profession.id) : []
  const visibleProfession = browseProfession ?? professionId ?? 'freelancer'
  const visibleTemplates = templatesForProfession(visibleProfession)
  const selectedTemplateId = templateId ?? recommended[0]?.id ?? visibleTemplates[0]?.id ?? null

  const previewKey = `${visibleTemplates.map((t) => t.id).join(',')}|${profile.name}|${profile.title}|${profile.intro}|${profile.location}|${profile.email}`
  const previews = useMemo(() => {
    const map = new Map<string, string>()
    for (const template of visibleTemplates) {
      const doc = createDocument(template.id, { professionId: visibleProfession })
      if (profile.name) doc.content.profile.name = profile.name
      if (profile.title) doc.content.profile.title = profile.title
      if (profile.intro) doc.content.profile.intro = profile.intro
      if (profile.location) doc.content.profile.location = profile.location
      if (profile.email) doc.content.profile.email = profile.email
      doc.meta.title = `${doc.content.profile.name}${doc.content.profile.title ? ` — ${doc.content.profile.title}` : ''}`.trim()
      doc.meta.description = doc.content.profile.intro
      map.set(template.id, renderPortfolio(doc, { branding: false }).html)
    }
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey, visibleProfession])

  function selectProfession(id: ProfessionId) {
    setProfessionId(id)
    setShowcase([])
    setTemplateId(templatesForProfession(id)[0]?.id ?? null)
    setBrowseProfession(null)
  }

  function toggleShowcase(id: string) {
    setShowcase((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  function next() {
    if (step === 0 && !professionId) {
      toast.error('Choose the profession that fits your work.')
      return
    }
    if (step === 2 && !profile.name.trim()) {
      toast.error('Add your name so the portfolio feels like yours.')
      return
    }
    setStep((value) => Math.min(3, value + 1))
  }

  async function create() {
    if (!professionId || !selectedTemplateId) return
    setCreating(true)
    try {
      const res = await api.post<{ portfolio: { id: string } }>('/api/onboarding', {
        professionId,
        showcase,
        profile,
        templateId: selectedTemplateId,
      })
      await refresh()
      toast.success('Your portfolio is ready')
      navigate(`/editor/${res.portfolio.id}`)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-5 md:px-8">
          <Logo to="/dashboard" />
          <Link to="/" className="text-[12.5px] text-muted transition-colors hover:text-ink">
            Back to site
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1180px] flex-1 px-5 pb-28 pt-10 md:px-8 md:pt-14">
        {/* Step rail */}
        <ol className="mb-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line pb-5">
          {steps.map((label, index) => (
            <li key={label} className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold',
                  index < step
                    ? 'border-accent bg-accent text-white'
                    : index === step
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-surface text-faint',
                )}
              >
                {index < step ? <Check size={12} /> : index + 1}
              </span>
              <span className={cn('text-[12px]', index === step ? 'font-medium text-ink' : 'text-muted')}>{label}</span>
              {index < steps.length - 1 && <span className="mx-1 hidden h-px w-8 bg-line sm:block" />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="animate-rise">
            <p className="label mb-3">Start with you</p>
            <h1 className="display text-[34px] leading-[1.04] md:text-[46px]">What best describes your work?</h1>
            <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-muted">
              We use this to recommend portfolio designs built around how your work is actually presented — not a
              generic gallery you then have to reshape.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {professions.map((item) => {
                const Icon = professionIcon(item.icon)
                const template = templatesForProfession(item.id)[0]
                const selected = professionId === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => selectProfession(item.id)}
                    aria-pressed={selected}
                    className={cn(
                      'group flex flex-col rounded-[14px] border p-4 text-left transition-all duration-200',
                      selected
                        ? 'border-accent bg-accent-soft/40 shadow-[0_10px_30px_-24px_rgba(12,110,252,0.5)]'
                        : 'border-line bg-surface hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_16px_36px_-30px_rgba(11,13,16,0.4)]',
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-black/5"
                        style={{
                          background: template?.preview.bg ?? '#f4f6f9',
                          color: template?.preview.text ?? '#0b0d10',
                        }}
                      >
                        <Icon size={18} />
                      </span>
                      <span
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-full border transition-colors',
                          selected ? 'border-accent bg-accent text-white' : 'border-line text-transparent',
                        )}
                      >
                        <Check size={11} />
                      </span>
                    </div>
                    <p className="mt-4 font-display text-[15.5px] font-semibold tracking-[-0.02em]">{item.label}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-muted">{item.blurb}</p>
                    {template && (
                      <div className="mt-3 flex items-center gap-1.5">
                        {[template.preview.accent, template.preview.text, template.preview.surface].map((color) => (
                          <span key={color} className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                        ))}
                        <span className="ml-1 text-[10.5px] text-faint">{template.name} design</span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {step === 1 && profession && (
          <section className="animate-rise">
            <p className="label mb-3">{profession.label}</p>
            <h1 className="display max-w-[20ch] text-[34px] leading-[1.04] md:text-[46px]">{profession.showcaseQuestion}</h1>
            <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-muted">
              Choose everything that applies. We use it to switch on the right sections and order your portfolio around
              the work you want to be hired for.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {profession.showcaseOptions.map((option) => {
                const active = showcase.includes(option.id)
                return (
                  <button
                    key={option.id}
                    onClick={() => toggleShowcase(option.id)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-start gap-3 rounded-[12px] border p-4 text-left transition-all duration-200',
                      active
                        ? 'border-accent bg-accent-soft/40'
                        : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors',
                        active ? 'border-accent bg-accent text-white' : 'border-line-strong text-transparent',
                      )}
                    >
                      <Check size={12} />
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-medium">{option.label}</span>
                      {option.hint && <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">{option.hint}</span>}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-4 text-[11.5px] text-faint">Nothing here is permanent — every section can be added, hidden or reordered in the editor.</p>
          </section>
        )}

        {step === 2 && (
          <section className="animate-rise">
            <p className="label mb-3">Your introduction</p>
            <h1 className="display text-[34px] leading-[1.04] md:text-[46px]">What should people know first?</h1>
            <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-muted">
              Just the essentials. This becomes the opening of your portfolio, and you can refine every word later.
            </p>

            <div className="mt-9 grid max-w-[760px] gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <LabeledInput
                  label="Your name"
                  value={profile.name}
                  maxLength={80}
                  placeholder="Noor Haddad"
                  onChange={(e) => setProfile((current) => ({ ...current, name: e.target.value }))}
                />
                <LabeledInput
                  label="Professional title"
                  value={profile.title}
                  maxLength={120}
                  placeholder="Video editor, Product designer…"
                  onChange={(e) => setProfile((current) => ({ ...current, title: e.target.value }))}
                />
              </div>
              <LabeledTextArea
                label="Short introduction"
                value={profile.intro}
                rows={4}
                maxLength={400}
                placeholder="One or two sentences about the work you do and who you do it for."
                onChange={(e) => setProfile((current) => ({ ...current, intro: e.target.value }))}
                hint="Around 25–45 words reads well in most designs."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <LabeledInput
                  label="Location"
                  value={profile.location}
                  maxLength={120}
                  placeholder="City, Country"
                  onChange={(e) => setProfile((current) => ({ ...current, location: e.target.value }))}
                />
                <LabeledInput
                  label="Contact email"
                  type="email"
                  value={profile.email}
                  maxLength={200}
                  placeholder="you@example.com"
                  onChange={(e) => setProfile((current) => ({ ...current, email: e.target.value }))}
                />
              </div>
            </div>
          </section>
        )}

        {step === 3 && profession && (
          <section className="animate-rise">
            <p className="label mb-3">Portfolio design</p>
            <h1 className="display max-w-[22ch] text-[34px] leading-[1.04] md:text-[46px]">
              Pick the design that fits your {profession.short.toLowerCase()} work.
            </h1>
            <p className="mt-3 max-w-[600px] text-[14px] leading-relaxed text-muted">
              These are real, fully rendered portfolios. Your answers are already in the preview; replace the sample
              projects with your own once you are inside.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2 border-b border-line pb-5">
              {professions.map((item) => {
                const count = templatesForProfession(item.id).length
                return (
                  <button
                    key={item.id}
                    onClick={() => setBrowseProfession(item.id)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-[12px] transition-colors',
                      visibleProfession === item.id
                        ? 'border-ink bg-ink text-white'
                        : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink',
                    )}
                  >
                    {item.short}
                    {count > 0 && <span className="ml-1.5 opacity-60">{count}</span>}
                  </button>
                )
              })}
            </div>

            <div className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2">
              {visibleTemplates.map((template) => {
                const selected = selectedTemplateId === template.id
                return (
                  <button key={template.id} onClick={() => setTemplateId(template.id)} className="group min-w-0 text-left">
                    <div
                      className={cn(
                        'relative overflow-hidden rounded-[14px] border bg-surface transition-all duration-300',
                        selected
                          ? 'border-accent ring-2 ring-accent/20'
                          : 'border-line group-hover:border-line-strong group-hover:shadow-[0_26px_55px_-38px_rgba(11,13,16,0.45)]',
                      )}
                    >
                      <ScaledPreview
                        html={previews.get(template.id) ?? ''}
                        pageHeight={1280}
                        title={`${template.name} preview`}
                      />
                      <span
                        className={cn(
                          'absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border shadow-sm transition-colors',
                          selected ? 'border-accent bg-accent text-white' : 'border-line bg-white/90 text-transparent',
                        )}
                      >
                        <Check size={13} />
                      </span>
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-[17px] font-semibold tracking-[-0.02em]">{template.name}</h2>
                        <p className="mt-1 max-w-[42ch] text-[12.5px] leading-relaxed text-muted">{template.description}</p>
                      </div>
                      {profession.templateIds.includes(template.id) && (
                        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-accent/20 bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                          <Sparkles size={10} /> Recommended
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )}
      </div>

      {/* Sticky actions */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-3 px-5 py-3.5 md:px-8">
          <button
            onClick={() => (step === 0 ? navigate('/dashboard') : setStep((value) => Math.max(0, value - 1)))}
            className="btn btn-quiet btn-sm"
          >
            <ArrowLeft size={14} /> {step === 0 ? 'Cancel' : 'Back'}
          </button>
          <div className="flex items-center gap-3">
            <span className="hidden text-[11.5px] text-faint sm:inline">
              {profession
                ? selectedTemplateId
                  ? `${profession.label} · ${visibleTemplates.find((template) => template.id === selectedTemplateId)?.name ?? ''}`
                  : profession.label
                : 'Choose a profession to continue'}
            </span>
            {step < 3 ? (
              <button onClick={next} className="btn btn-accent">
                Continue <ArrowRight size={15} />
              </button>
            ) : (
              <button onClick={create} disabled={creating || !professionId || !selectedTemplateId} className="btn btn-accent">
                {creating ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                {creating ? 'Building your portfolio…' : 'Create my portfolio'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
