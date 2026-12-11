import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CheckCircle2, Quote, ShieldCheck, Sparkles } from 'lucide-react'
import Logo from './Logo'
import { Badge } from './ui'

const PERKS = [
  'Accounts opened and managed by FINOVA admins',
  'Instant transfers between FINOVA accounts',
  'Live insights across every account you hold',
]

export default function AuthShell({ title, subtitle, badge, children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.02fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="grid-lines absolute inset-0 opacity-70" />
          <div className="animate-drift absolute -left-16 top-1/4 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
          <div
            className="animate-drift absolute -right-10 bottom-10 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl"
            style={{ animationDelay: '2.5s' }}
          />
        </div>

        <div className="relative">
          <Link to="/" aria-label="FINOVA home" className="inline-flex">
            <Logo />
          </Link>
        </div>

        <div className="relative max-w-md">
          <Badge tone="emerald" className="mb-5">
            <Sparkles className="h-3 w-3" />
            Considered banking
          </Badge>
          <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-white xl:text-[44px]">
            Your money,
            <br />
            <span className="text-gradient">beautifully in view.</span>
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-slate-400">
            One calm place for every account, transfer and insight — protected by encrypted,
            http-only sessions.
          </p>

          <ul className="mt-8 space-y-3">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative space-y-5">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl">
            <Quote className="h-5 w-5 text-emerald-300/70" />
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              “It finally feels like a bank that respects my attention. Clean numbers, instant
              transfers, zero noise.”
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-emerald-400/10 text-xs font-semibold text-emerald-200">
                RK
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Riya Kulkarni</p>
                <p className="text-[11px] text-slate-500">Product designer · Mumbai</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/70" />
              JWT session security
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400/70" />
              Instant settlement
            </span>
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Link to="/" className="inline-flex lg:hidden">
            <Logo />
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-400 transition hover:border-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="animate-fade-up w-full max-w-[400px]">
            {badge ? <div className="mb-4">{badge}</div> : null}
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white">{title}</h1>
            {subtitle ? <p className="mt-2 text-sm leading-relaxed text-slate-400">{subtitle}</p> : null}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
