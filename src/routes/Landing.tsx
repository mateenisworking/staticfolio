import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { ArrowRight, ArrowUpRight, Check, Sparkles } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { ScaledPreview } from '@/components/ScaledPreview'
import { useSession } from '@/lib/session'
import { templates } from '@shared/portfolio/templates'
import { getProfession } from '@shared/portfolio/professions'
import { createDocument } from '@shared/portfolio/document'
import { renderPortfolio } from '@shared/portfolio/render'

const PREVIEW_IDS = ['aperture', 'atelier', 'signal', 'studio', 'folio', 'reel']

function useTemplatePreviews() {
  return useMemo(() => {
    const map = new Map<string, string>()
    for (const id of PREVIEW_IDS) {
      map.set(id, renderPortfolio(createDocument(id), { branding: true }).html)
    }
    return map
  }, [])
}

function ShowcaseCard({
  templateId,
  html,
  pageHeight,
  className,
}: {
  templateId: string
  html: string
  pageHeight: number
  className?: string
}) {
  const template = templates.find((t) => t.id === templateId)
  if (!template) return null
  return (
    <Link to="/templates" className={className} aria-label={`${template.name} template`}>
      <div className="group">
        <div className="overflow-hidden rounded-[14px] border border-line bg-surface shadow-[0_24px_60px_-30px_rgba(11,13,16,0.35)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-line-strong group-hover:shadow-[0_34px_70px_-30px_rgba(11,13,16,0.4)]">
          <ScaledPreview html={html} pageHeight={pageHeight} title={`${template.name} template preview`} />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
          <p className="text-[13px] font-medium">{template.name}</p>
          <p className="text-[11.5px] text-faint">{getProfession(template.professionId).label}</p>
        </div>
      </div>
    </Link>
  )
}

const benefits = [
  {
    n: '01',
    title: 'Designed for what you actually do',
    body: 'Video editors get showreels and film grids. Photographers get galleries. Developers get projects, stacks and live links. Each design starts from the sections your profession actually needs.',
  },
  {
    n: '02',
    title: 'Edit it like the finished thing',
    body: 'The editor previews the actual published page, not an approximation. Change a project, a colour or a section order and see it exactly as a visitor will.',
  },
  {
    n: '03',
    title: 'One professional home',
    body: 'Your portfolio sits at the centre: your identity, your work, your design, your address online. Additional portfolios exist if you need them, but they never get in the way.',
  },
]

const steps = [
  { n: '01', title: 'Tell us what you do', body: 'A short visual setup asks your profession, what you want to showcase and your name. No long questionnaire.' },
  { n: '02', title: 'See your designs', body: 'We show the designs built for your profession first, with your answers already in the preview.' },
  { n: '03', title: 'Make it yours', body: 'Write your story, add projects, tune the palette. Every change saves as you go.' },
  { n: '04', title: 'Publish', body: 'Put your portfolio online in one step, then keep it current whenever your work changes.' },
]

const categories = ['Video editing', 'Content creation', 'Graphic design', 'UI/UX', 'Development', 'Photography', 'Social media', 'Marketing', 'Motion & 3D', 'Writing', 'Automation', 'Freelance']

export function Landing() {
  const { data } = useSession()
  const startHref = data?.user ? '/dashboard' : '/login'
  const ctaLabel = data?.user ? 'Open your dashboard' : 'Create your portfolio'
  const previews = useTemplatePreviews()
  const proPrice = ((data?.priceMonthlyCents ?? 1900) / 100).toFixed(0)

  return (
    <div className="min-h-screen bg-paper">
      {/* ---------------------------------------------------------------- */}
      {/*  Navigation                                                      */}
      {/* ---------------------------------------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] w-full max-w-[1240px] items-center justify-between gap-8 px-5 md:px-8">
          <div className="flex items-center gap-10">
            <Logo />
            <nav className="hidden items-center gap-7 text-[13.5px] text-ink-2 md:flex">
              <a href="#templates" className="transition-colors hover:text-ink">Templates</a>
              <a href="#how" className="transition-colors hover:text-ink">How it works</a>
              <a href="#infrastructure" className="transition-colors hover:text-ink">Your portfolio</a>
              <a href="#pricing" className="transition-colors hover:text-ink">Pricing</a>
            </nav>
          </div>
          <div className="flex items-center gap-1.5">
            <Link to={startHref} className="btn btn-quiet btn-sm hidden sm:inline-flex">
              {data?.user ? 'Dashboard' : 'Sign in'}
            </Link>
            <Link to={startHref} className="btn btn-accent btn-sm">
              {data?.user ? 'Open dashboard' : 'Start free'}
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* ---------------------------------------------------------------- */}
      {/*  Hero                                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        <div className="mx-auto w-full max-w-[1240px] px-5 pt-14 text-center md:px-8 md:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[11.5px] font-medium text-ink-2 shadow-[0_1px_0_rgba(11,13,16,0.03)]">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Portfolio designs built around your profession
          </span>
          <h1 className="display-tight mx-auto mt-6 max-w-[19ch] text-balance text-[46px] sm:text-[60px] md:text-[74px] lg:text-[82px]">
            A portfolio as good as your work.
          </h1>
          <p className="mx-auto mt-5 max-w-[600px] text-balance text-[16px] leading-relaxed text-muted md:text-[17.5px]">
            Tell us what you do, choose a design built for that work, and publish a professional portfolio that already
            feels like you.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link to={startHref} className="btn btn-accent btn-lg">
              {ctaLabel}
              <ArrowRight size={16} />
            </Link>
            <a href="#templates" className="btn btn-quiet btn-lg px-2 text-ink-2">
              Browse templates <ArrowRight size={15} />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12.5px] text-muted">
            {['Free to start', 'Designed by profession', 'Your own link', 'Edit anything later'].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-accent" /> {item}
              </span>
            ))}
          </div>
        </div>

        {/* Portfolio showcase */}
        <div className="relative mx-auto mt-12 w-full max-w-[1360px] px-4 md:mt-16 md:px-8">
          <div
            className="pointer-events-none absolute inset-x-6 top-16 bottom-0 rounded-[32px] bg-paper-2 md:inset-x-12 md:top-24"
            aria-hidden="true"
          />
          <div className="relative grid items-start gap-5 lg:grid-cols-[1fr_1.45fr_1fr]">
            <ShowcaseCard
              templateId="aperture"
              html={previews.get('aperture') ?? ''}
              pageHeight={1140}
              className="hidden lg:mt-16 lg:block"
            />
            <ShowcaseCard templateId="atelier" html={previews.get('atelier') ?? ''} pageHeight={1280} className="mx-auto w-full max-w-[620px]" />
            <ShowcaseCard
              templateId="signal"
              html={previews.get('signal') ?? ''}
              pageHeight={1140}
              className="hidden lg:mt-16 lg:block"
            />
          </div>
        </div>

        {/* Category strip */}
        <div className="mx-auto mt-14 w-full max-w-[1240px] px-5 md:px-8">
          <div className="flex items-center gap-6 overflow-x-auto border-y border-line py-4 text-[11px] font-medium uppercase tracking-[0.16em] text-faint [scrollbar-width:none] md:justify-between [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => (
              <span key={category} className="whitespace-nowrap">{category}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  Templates                                                       */}
      {/* ---------------------------------------------------------------- */}
      <section id="templates" className="mx-auto w-full max-w-[1240px] scroll-mt-20 px-5 py-20 md:px-8 md:py-28">
        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <p className="label mb-4">The collection</p>
            <h2 className="display text-[34px] leading-[1.05] md:text-[48px]">
              Templates that already
              <br className="hidden sm:block" /> look finished.
            </h2>
          </div>
          <div className="md:pb-1.5">
            <p className="max-w-[420px] text-[14.5px] leading-relaxed text-muted">
              Every design is a complete, considered portfolio — typography, spacing, colour and layout resolved
              before you add a word. Switch designs later and your content comes with you.
            </p>
            <Link to="/templates" className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-accent hover:text-accent-hover">
              Browse designs by profession <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Link key={template.id} to="/templates" className="group block">
              <div className="overflow-hidden rounded-[14px] border border-line bg-surface transition-all duration-300 group-hover:-translate-y-1 group-hover:border-line-strong group-hover:shadow-[0_28px_60px_-34px_rgba(11,13,16,0.4)]">
                <ScaledPreview
                  html={previews.get(template.id) ?? ''}
                  pageHeight={1500}
                  title={`${template.name} template preview`}
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">{template.name}</h3>
                  <p className="mt-1 max-w-[34ch] text-[12.5px] leading-relaxed text-muted">{template.description}</p>
                </div>
                <span className="mt-1 shrink-0 rounded-full border border-line px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">
                  {getProfession(template.professionId).short}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  Benefits                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
          <div className="max-w-[640px]">
            <p className="label mb-4">Why Staticfolio</p>
            <h2 className="display text-[34px] leading-[1.06] md:text-[46px]">
              Built for the work, not the widget.
            </h2>
          </div>
          <div className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-3">
            {benefits.map((benefit) => (
              <div key={benefit.n} className="border-t border-ink pt-5">
                <p className="numeral text-[12px] text-accent">{benefit.n}</p>
                <h3 className="mt-4 font-display text-[20px] font-semibold leading-snug tracking-[-0.02em]">
                  {benefit.title}
                </h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{benefit.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  How it works                                                    */}
      {/* ---------------------------------------------------------------- */}
      <section id="how" className="scroll-mt-20 bg-paper-2">
        <div className="mx-auto w-full max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <p className="label mb-4">How it works</p>
              <h2 className="display text-[34px] leading-[1.06] md:text-[46px]">Four steps to live.</h2>
            </div>
            <p className="max-w-[400px] text-[14.5px] leading-relaxed text-muted md:justify-self-end md:pb-2">
              No settings labyrinth, no page builder to learn. The path from your work to a published site is short and
              visible the whole way.
            </p>
          </div>
          <div className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.n}>
                <div className="flex items-center gap-3">
                  <span className="numeral text-[13px] text-accent">{step.n}</span>
                  <span className="h-px flex-1 bg-line-strong" />
                </div>
                <h3 className="mt-4 font-display text-[17px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  Infrastructure                                                  */}
      {/* ---------------------------------------------------------------- */}
      <section id="infrastructure" className="scroll-mt-20 bg-night text-white">
        <div className="mx-auto grid w-full max-w-[1240px] gap-12 px-5 py-20 md:grid-cols-[1.05fr_0.95fr] md:items-center md:px-8 md:py-28">
          <div>
            <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">One portfolio</p>
            <h2 className="display text-[36px] leading-[1.04] md:text-[54px]">
              Your work, in one place.
              <br />
              <span className="text-white/50">Not a folder of websites.</span>
            </h2>
            <p className="mt-6 max-w-[480px] text-[14.5px] leading-relaxed text-white/60">
              Staticfolio is built around a single professional portfolio: your identity, your projects, your design and
              your address on the internet. Add another only if you genuinely need one — the first one is the product.
            </p>
            <div className="mt-9 flex flex-wrap gap-2.5">
              <Link to={startHref} className="btn btn-white">
                {data?.user ? 'Open your portfolio' : 'Build your portfolio'}
                <ArrowRight size={15} />
              </Link>
              <a href="#pricing" className="btn border-white/20 text-white hover:border-white/50 hover:bg-white/5">
                See pricing
              </a>
            </div>
          </div>
          <div className="rounded-[16px] border border-white/10 bg-white/[0.035] p-6 md:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-white/40">
                <Sparkles size={13} className="text-accent" /> Your portfolio
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[10px] text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" /> Live
              </span>
            </div>
            <div className="mt-6 flex items-center gap-4 border-b border-white/10 pb-5">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 font-display text-[16px] font-semibold text-white">
                MV
              </span>
              <div>
                <p className="font-display text-[18px] font-semibold tracking-[-0.02em] text-white">Mara Voss</p>
                <p className="mt-0.5 text-[12px] text-white/55">Documentary photographer</p>
              </div>
            </div>
            <dl className="space-y-0 text-[13px]">
              {[
                ['Design', 'Lumen'],
                ['Work', '18 projects'],
                ['Address', 'maravoss.com'],
                ['Published', 'Today'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-6 border-b border-white/10 py-3 last:border-b-0">
                  <dt className="text-white/40">{k}</dt>
                  <dd className="text-right text-[12px] text-white/85">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[11.5px] text-white/40">
              <Check size={12} className="text-accent" /> Every change saves as you work.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  Pricing                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section id="pricing" className="mx-auto w-full max-w-[1240px] scroll-mt-20 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-[620px] text-center">
          <p className="label mb-4">Pricing</p>
          <h2 className="display text-[34px] leading-[1.06] md:text-[48px]">Simple, and only when you need more.</h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
            Start free with one portfolio. Go Pro for unlimited portfolios, more storage and no Staticfolio badge.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-[900px] gap-5 md:grid-cols-2">
          <div className="card flex flex-col p-7">
            <p className="text-[13px] font-medium text-muted">Free</p>
            <p className="display mt-3 text-[42px]">$0</p>
            <p className="mt-1 text-[12.5px] text-muted">Everything you need for one portfolio.</p>
            <ul className="mt-7 flex-1 space-y-2.5 text-[13px] text-ink-2">
              {['One professional portfolio', 'Every profession design', 'Publishing included', 'Live editor and autosave', 'Your own link ready'].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check size={14} className="shrink-0 text-accent" /> {item}
                </li>
              ))}
            </ul>
            <Link to={startHref} className="btn btn-ghost mt-8 w-full">Start free</Link>
          </div>

          <div className="relative flex flex-col rounded-[14px] border border-accent/40 bg-accent-soft/40 p-7">
            <span className="absolute right-6 top-6 rounded-full bg-accent px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-white">
              Most popular
            </span>
            <p className="text-[13px] font-medium text-accent">Pro</p>
            <p className="display mt-3 text-[42px]">
              ${proPrice}<span className="ml-1 text-[14px] font-normal text-muted">/month</span>
            </p>
            <p className="mt-1 text-[12.5px] text-muted">For people with more than one thing to show.</p>
            <ul className="mt-7 flex-1 space-y-2.5 text-[13px] text-ink-2">
              {['Additional portfolios', 'More portfolio storage', 'No Staticfolio badge', 'All future designs', 'Everything in Free'].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check size={14} className="shrink-0 text-accent" /> {item}
                </li>
              ))}
            </ul>
            <Link to={startHref} className="btn btn-accent mt-8 w-full">Choose Pro</Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  Closing CTA                                                     */}
      {/* ---------------------------------------------------------------- */}
      <section className="bg-accent text-white">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col items-start gap-8 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20">
          <div>
            <h2 className="display max-w-[18ch] text-[34px] leading-[1.04] md:text-[46px]">
              Your portfolio is already waiting.
            </h2>
            <p className="mt-3 max-w-[440px] text-[14px] leading-relaxed text-white/75">
              Answer three short questions, choose a design for your work, and start from a portfolio that already fits.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to={startHref} className="btn btn-white btn-lg">
              {ctaLabel} <ArrowRight size={16} />
            </Link>
            <Link to="/templates" className="btn btn-lg border-white/30 text-white hover:border-white/70 hover:bg-white/10">
              Browse designs
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  Footer                                                          */}
      {/* ---------------------------------------------------------------- */}
      <footer className="bg-paper">
        <div className="mx-auto w-full max-w-[1240px] px-5 py-14 md:px-8 md:py-16">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-[280px] text-[12.5px] leading-relaxed text-muted">
                A portfolio platform for people whose work deserves a considered website.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Product</p>
              <ul className="mt-4 space-y-2.5 text-[12.5px] text-ink-2">
                <li><a href="#templates" className="hover:text-accent">Designs</a></li>
                <li><a href="#how" className="hover:text-accent">How it works</a></li>
                <li><a href="#pricing" className="hover:text-accent">Pricing</a></li>
                <li><a href="#infrastructure" className="hover:text-accent">Your portfolio</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Account</p>
              <ul className="mt-4 space-y-2.5 text-[12.5px] text-ink-2">
                <li><Link to={startHref} className="hover:text-accent">Sign in</Link></li>
                <li><Link to="/dashboard" className="hover:text-accent">Dashboard</Link></li>
                <li><Link to="/templates" className="hover:text-accent">Gallery</Link></li>
                <li><Link to="/settings" className="hover:text-accent">Settings</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">The details</p>
              <ul className="mt-4 space-y-2.5 text-[12.5px] text-ink-2">
                <li className="inline-flex items-center gap-2"><Check size={13} className="text-muted" /> Built for professionals</li>
                <li className="inline-flex items-center gap-2"><Check size={13} className="text-muted" /> One portfolio at the centre</li>
                <li className="inline-flex items-center gap-2"><Check size={13} className="text-muted" /> Yours to keep</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[11.5px] text-faint sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Staticfolio. A professional home for your work.</p>
            <p>Made for work that deserves to be seen.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
