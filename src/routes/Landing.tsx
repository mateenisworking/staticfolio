import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { ArrowRight, Check, Cloud, Gauge, LayoutTemplate, Sparkles } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { useSession } from '@/lib/session'
import { templates } from '@shared/portfolio/templates'
import { createDocument } from '@shared/portfolio/document'
import { renderGalleryPreview } from '@shared/portfolio/render'

function TemplateThumb({ templateId }: { templateId: string }) {
  const html = useMemo(() => renderGalleryPreview(createDocument(templateId)), [templateId])
  return (
    <div className="relative h-[300px] overflow-hidden rounded-xl border border-line bg-surface md:h-[380px]">
      <iframe
        title={`${templateId} template preview`}
        srcDoc={html}
        sandbox=""
        tabIndex={-1}
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute left-0 top-0 border-0"
        style={{ width: 1200, height: 1520, transform: 'scale(0.333)', transformOrigin: 'top left' }}
      />
    </div>
  )
}

const benefits = [
  {
    icon: LayoutTemplate,
    title: 'Start from a real design',
    body: 'Six portfolio templates designed for photographers, designers, engineers, editors and freelancers. Pick one and replace the words — no blank canvas.',
  },
  {
    icon: Gauge,
    title: 'Static by default',
    body: 'Every published portfolio is a single, self-contained HTML page with inlined CSS and almost no JavaScript. Fast on a phone, fast on a train.',
  },
  {
    icon: Cloud,
    title: 'Your own Cloudflare',
    body: 'Publish to your Cloudflare Pages account, on your domain. Your site keeps working even if you never open Staticfolio again.',
  },
]

const steps = [
  { n: '01', title: 'Sign in with Cloudflare', body: 'One click. Staticfolio asks for the minimum permissions needed to publish on your behalf.' },
  { n: '02', title: 'Choose a template', body: 'Browse the gallery, preview the real rendered site, and start from the one closest to your work.' },
  { n: '03', title: 'Make it yours', body: 'Edit your projects, biography and colours in a live preview. Every change saves automatically.' },
  { n: '04', title: 'Publish', body: 'Your portfolio is generated as static files and deployed to your own Cloudflare Pages project.' },
]

export function Landing() {
  const { data } = useSession()
  const startHref = data?.user ? '/dashboard' : '/login'
  const featured = ['atelier', 'aperture', 'signal']

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-5 md:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 text-[13.5px] text-ink-2 md:flex">
            <a href="#templates" className="hover:text-ink">Templates</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#infrastructure" className="hover:text-ink">Infrastructure</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to={startHref} className="btn btn-ghost btn-sm hidden sm:inline-flex">
              {data?.user ? 'Dashboard' : 'Sign in'}
            </Link>
            <Link to={startHref} className="btn btn-primary btn-sm">
              Start free <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-14 pt-16 md:px-8 md:pb-20 md:pt-24">
          <p className="label mb-6">Static portfolio websites</p>
          <h1 className="display max-w-[15ch] text-[46px] leading-[0.98] sm:text-[64px] md:text-[86px]">
            Your portfolio.
            <br />
            <span className="text-accent">Your infrastructure.</span>
          </h1>
          <div className="mt-8 flex max-w-3xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-[16px] leading-relaxed text-ink-2 md:text-[17px]">
              Staticfolio is the shortest path from your work to a live portfolio website. Choose a designed template,
              write your story, and publish a fast static site to your own Cloudflare account.
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link to={startHref} className="btn btn-accent">
                Create your portfolio <ArrowRight size={15} />
              </Link>
              <a href="#templates" className="btn btn-ghost">See templates</a>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[12.5px] text-muted">
            {['No coding', 'No lock-in', 'Published on your domain', 'Free to start'].map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <Check size={13} className="text-accent" /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="templates" className="mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label mb-2">The gallery</p>
            <h2 className="display text-[30px] md:text-[38px]">Templates that already look finished.</h2>
          </div>
          <Link to={startHref} className="link-underline text-[13px] text-ink-2">Browse all six templates</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((id) => {
            const template = templates.find((t) => t.id === id)
            if (!template) return null
            return (
              <div key={id} className="min-w-0">
                <TemplateThumb templateId={id} />
                <div className="mt-3 flex items-baseline justify-between">
                  <p className="text-[14px] font-medium">{template.name}</p>
                  <p className="text-[11.5px] text-muted">{template.category}</p>
                </div>
                <p className="mt-0.5 text-[12.5px] text-muted">{template.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid w-full max-w-[1200px] gap-px bg-line px-0 md:grid-cols-3">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="bg-surface px-5 py-10 md:px-8">
              <benefit.icon size={20} className="text-accent" strokeWidth={1.6} />
              <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.01em]">{benefit.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{benefit.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <p className="label mb-2">How it works</p>
        <h2 className="display max-w-[20ch] text-[32px] md:text-[44px]">Four steps. No settings labyrinth.</h2>
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.n} className="border-t border-ink pt-4">
              <p className="font-mono text-[11px] text-accent">{step.n}</p>
              <h3 className="mt-3 text-[16px] font-semibold">{step.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="infrastructure" className="bg-ink text-paper">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-24">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">Bring your own Cloudflare</p>
            <h2 className="display text-[32px] leading-tight md:text-[46px]">
              We build the editor.
              <br />
              <span className="text-white/55">You own the website.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[14.5px] leading-relaxed text-white/65">
              Staticfolio never hosts your portfolio. When you publish, your site is generated as static files and
              uploaded to a Cloudflare Pages project in your own account. Cancel Staticfolio tomorrow and your site
              stays online, on your domain, under your control.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link to={startHref} className="btn bg-white text-ink hover:bg-white/90">Start with Cloudflare</Link>
              <a href="#pricing" className="btn border-white/25 text-white hover:border-white/60">See pricing</a>
            </div>
          </div>
          <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-6">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-white/45">
              <Cloud size={13} /> Deployment target
            </div>
            <dl className="mt-5 space-y-4 text-[13px]">
              {[
                ['Account', 'your-team.cloudflare.com'],
                ['Project', 'yourname-portfolio'],
                ['Output', 'Static HTML · inlined CSS'],
                ['Domain', 'yourname.com (yours)'],
                ['Runtime', 'None — no backend required'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
                  <dt className="text-white/45">{k}</dt>
                  <dd className="text-right font-mono text-[12px] text-white/85">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-center gap-2 text-[11.5px] text-white/45">
              <Sparkles size={12} /> Published sites do not call Staticfolio.
            </p>
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div>
            <p className="label mb-2">Pricing</p>
            <h2 className="display text-[32px] md:text-[44px]">One plan. Everything included.</h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
              Start free with one portfolio. Go Pro when you want more portfolios, custom domains and no Staticfolio
              badge on your site.
            </p>
          </div>
          <div className="card overflow-hidden">
            <div className="grid grid-cols-2 border-b border-line">
              <div className="border-r border-line p-6">
                <p className="text-[13px] font-medium text-muted">Free</p>
                <p className="display mt-2 text-[34px]">$0</p>
                <p className="mt-1 text-[11.5px] text-muted">One portfolio, published with badge</p>
              </div>
              <div className="bg-accent-soft/60 p-6">
                <p className="flex items-center justify-between text-[13px] font-medium">
                  <span>Pro</span>
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white">All access</span>
                </p>
                <p className="display mt-2 text-[34px]">$19<span className="text-[15px] text-muted">/mo</span></p>
                <p className="mt-1 text-[11.5px] text-muted">Unlimited portfolios and domains</p>
              </div>
            </div>
            <ul className="grid gap-2 p-6 text-[13px] sm:grid-cols-2">
              {[
                'All six templates',
                'Unlimited edits and projects',
                'Cloudflare Pages publishing',
                'Custom domains',
                'No Staticfolio badge',
                'Static export, any time',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-ink-2">
                  <Check size={13} className="shrink-0 text-accent" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-5 py-8 text-[12px] text-muted md:flex-row md:items-center md:justify-between md:px-8">
          <Logo />
          <p>Create your portfolio. Publish it on your own infrastructure.</p>
          <div className="flex gap-5">
            <Link to="/login" className="hover:text-ink">Sign in</Link>
            <Link to="/templates" className="hover:text-ink">Templates</Link>
            <Link to="/settings" className="hover:text-ink">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
