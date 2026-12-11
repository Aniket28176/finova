import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Banknote,
  BarChart3,
  Check,
  CheckCircle2,
  CreditCard,
  Fingerprint,
  Gauge,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  Menu,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  Wallet,
  X,
  Zap,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo'
import { Avatar, Badge, Button, cx } from '../components/ui'

const CURRENT_YEAR = new Date().getFullYear()

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant transfers',
    description:
      'Move money between FINOVA accounts in a heartbeat. No queues, no waiting, no surprises.',
    tone: 'emerald',
  },
  {
    icon: Layers,
    title: 'Multiple accounts',
    description:
      'Run savings and current accounts side by side, each with its own balance and activity feed.',
    tone: 'indigo',
  },
  {
    icon: BarChart3,
    title: 'Smart insights',
    description:
      'See cash flow, inflow and outflow at a glance with a living picture of your money.',
    tone: 'sky',
  },
  {
    icon: ShieldCheck,
    title: 'Admin console',
    description:
      'Role-based controls let administrators oversee users, accounts and the full ledger.',
    tone: 'amber',
  },
  {
    icon: Lock,
    title: 'Secure by design',
    description:
      'JWT sessions live in encrypted http-only cookies. Your credentials never touch the client.',
    tone: 'rose',
  },
  {
    icon: ReceiptText,
    title: 'A clean ledger',
    description:
      'Every transfer and account credit is timestamped and ready to export whenever you need it.',
    tone: 'emerald',
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Create your profile',
    description: 'Sign up in seconds with your name, email and a password. Your session is secured instantly.',
    icon: UserRound,
  },
  {
    number: '02',
    title: 'Get your account',
    description: 'A FINOVA administrator opens a savings or current account with a unique 10-digit number.',
    icon: CreditCard,
  },
  {
    number: '03',
    title: 'Move money with intent',
    description: 'Transfer money between FINOVA accounts in real time and watch your insights update live.',
    icon: ArrowLeftRight,
  },
]

const SECURITY_POINTS = [
  {
    icon: KeyRound,
    title: 'Encrypted sessions',
    description: 'Sign-in is backed by signed JWT tokens stored in http-only cookies.',
  },
  {
    icon: Fingerprint,
    title: 'Protected routes',
    description: 'Every account and transaction endpoint requires a verified session.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based admin',
    description: 'Administrative tools are locked behind a second, server-side check.',
  },
  {
    icon: Activity,
    title: 'Live ledger',
    description: 'Transfers commit atomically so balances and records always agree.',
  },
]

function HeroPreview() {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-tr from-emerald-400/20 via-teal-400/10 to-indigo-400/20 blur-3xl" />

      <div className="animate-fade-up relative overflow-hidden rounded-[28px] border border-white/10 bg-[#070c14]/95 p-5 shadow-[0_40px_120px_-40px_rgba(16,185,129,0.35)] backdrop-blur-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Total balance
            </p>
            <p className="numeric mt-1.5 font-display text-3xl font-semibold text-white">
              ₹4,86,200<span className="text-xl text-slate-500">.00</span>
            </p>
            <p className="mt-1 text-[11px] text-emerald-300/80">+₹28,450 this month</p>
          </div>
          <Badge tone="emerald" dot>
            Live
          </Badge>
        </div>

        <svg viewBox="0 0 320 96" className="mt-4 h-24 w-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" stopOpacity="0.32" />
              <stop offset="1" stopColor="#34d399" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 74C28 70 40 52 64 54C88 56 98 72 124 64C150 56 156 34 184 36C212 38 216 54 244 44C268 36 286 18 320 14V96H0V74Z"
            fill={`url(#${gradientId})`}
          />
          <path
            d="M0 74C28 70 40 52 64 54C88 56 98 72 124 64C150 56 156 34 184 36C212 38 216 54 244 44C268 36 286 18 320 14"
            stroke="#34d399"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <Wallet className="h-3 w-3" /> Savings
            </div>
            <p className="numeric mt-1 text-sm font-semibold text-white">₹3,24,900</p>
            <p className="numeric text-[10px] text-slate-600">•••• 4128</p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <Landmark className="h-3 w-3" /> Current
            </div>
            <p className="numeric mt-1 text-sm font-semibold text-white">₹1,61,300</p>
            <p className="numeric text-[10px] text-slate-600">•••• 7734</p>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-400">Recent activity</p>
            <span className="text-[10px] text-emerald-300/80">View all</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {[
              { icon: ArrowDownLeft, label: 'Admin credit', meta: 'Savings · Today', amount: '+₹18,500', tone: 'text-emerald-300 bg-emerald-400/10 border-emerald-300/15' },
              { icon: ArrowLeftRight, label: 'Transfer out', meta: 'Current · Today', amount: '−₹7,200', tone: 'text-amber-300 bg-amber-400/10 border-amber-300/15' },
              { icon: ArrowDownLeft, label: 'Transfer in', meta: 'Savings · Yesterday', amount: '+₹2,400', tone: 'text-emerald-300 bg-emerald-400/10 border-emerald-300/15' },
            ].map((row) => {
              const Icon = row.icon
              return (
                <div key={row.label + row.meta} className="flex items-center gap-2.5">
                  <span className={cx('inline-flex h-7 w-7 items-center justify-center rounded-lg border', row.tone)}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-slate-200">{row.label}</p>
                    <p className="text-[9px] text-slate-600">{row.meta}</p>
                  </div>
                  <p className="numeric text-[11px] font-semibold text-slate-300">{row.amount}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="animate-floaty absolute -right-2 top-16 hidden sm:-right-5 sm:block">
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-300/20 bg-[#08120f]/95 px-3.5 py-2.5 shadow-[0_20px_50px_-20px_rgba(16,185,129,0.5)] backdrop-blur-xl">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-400/15 text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-white">Transfer sent</p>
            <p className="numeric text-[10px] text-emerald-300/80">+₹18,500 · instant</p>
          </div>
        </div>
      </div>

      <div
        className="animate-floaty absolute -left-2 bottom-16 hidden sm:-left-5 sm:block"
        style={{ animationDelay: '1.4s' }}
      >
        <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0a0f17]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-indigo-300/20 bg-indigo-400/15 text-indigo-300">
            <Gauge className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-white">Settlement</p>
            <p className="text-[10px] text-slate-500">under 1 second</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionEyebrow({ children }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300/80">{children}</p>
  )
}

export default function Landing() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const go = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="FINOVA home">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#security" className="transition hover:text-white">
              Security
            </a>
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            {user ? (
              <Button size="sm" iconRight={ArrowRight} onClick={() => go('/dashboard')}>
                Open dashboard
              </Button>
            ) : (
              <Button size="sm" onClick={() => go('/login')}>
                Sign in
              </Button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-xl border border-white/10 p-2 text-slate-300 sm:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-white/[0.06] bg-[#070b12] px-4 py-4 sm:hidden">
            <div className="space-y-1 text-sm">
              {[
                ['Features', '#features'],
                ['How it works', '#how-it-works'],
                ['Security', '#security'],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  {label}
                </a>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2">
              <Button size="sm" onClick={() => go(user ? '/dashboard' : '/login')}>
                {user ? 'Dashboard' : 'Sign in'}
              </Button>
            </div>
          </div>
        ) : null}
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 h-[640px] overflow-hidden">
          <div className="grid-lines absolute inset-0" />
          <div className="animate-drift absolute -left-24 top-16 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
          <div
            className="animate-drift absolute -right-20 top-0 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl"
            style={{ animationDelay: '3s' }}
          />
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-24 lg:pt-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              A new standard for everyday banking
            </span>

            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-6xl">
              Banking that feels
              <br />
              <span className="text-gradient">beautifully simple.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              FINOVA brings your accounts, transfers and insights into one calm, considered
              space. Sign in, move money in seconds, and see exactly where you stand.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                iconRight={ArrowRight}
                onClick={() => go(user ? '/dashboard' : '/login')}
              >
                {user ? 'Go to dashboard' : 'Create your profile'}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => go(user ? '/transfer' : '/login')}>
                {user ? 'Make a transfer' : 'Sign in to your bank'}
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-400" /> No hidden fees
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-400" /> Instant transfers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-400" /> Bank-grade security
              </span>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                <Avatar name="Ananya Mehta" size="sm" className="ring-2 ring-canvas" />
                <Avatar name="Rohit Sharma" size="sm" className="ring-2 ring-canvas" />
                <Avatar name="Ira Kapoor" size="sm" className="ring-2 ring-canvas" />
              </div>
              <div className="text-xs">
                <div className="flex items-center gap-0.5 text-amber-300">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <p className="mt-0.5 text-slate-500">Loved by savers, teams and admins alike</p>
              </div>
            </div>
          </div>

          <HeroPreview />
        </div>
      </section>

      {/* Quick facts */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] divide-y divide-white/[0.06] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            { icon: Zap, value: '< 1 sec', label: 'Average settlement' },
            { icon: Wallet, value: '2 account types', label: 'Savings & current' },
            { icon: ShieldCheck, value: '100%', label: 'Session encryption' },
            { icon: Landmark, value: '24 / 7', label: 'Always-on access' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="flex items-center gap-3 px-5 py-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-400/10 text-emerald-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-white">{item.value}</p>
                  <p className="text-[11px] text-slate-500">{item.label}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <SectionEyebrow>Why FINOVA</SectionEyebrow>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Everything a modern account should be.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
            Thoughtful details on every screen — from the moment you sign in to the second a
            transfer clears. No clutter, no guesswork.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 transition duration-300 hover:-translate-y-1 hover:border-white/[0.16] hover:bg-white/[0.04]"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-emerald-400/5 blur-2xl transition group-hover:bg-emerald-400/10" />
                <span
                  className={cx(
                    'inline-flex h-11 w-11 items-center justify-center rounded-2xl border',
                    TONE_TILES[feature.tone],
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="relative scroll-mt-24 border-y border-white/[0.06] bg-white/[0.015]"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <SectionEyebrow>How it works</SectionEyebrow>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                From sign-up to your first transfer in minutes.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-slate-400">
              Three calm steps. The backend handles the ledger, authentication and admin
              permissions behind the scenes.
            </p>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <div
                  key={step.number}
                  className="relative rounded-3xl border border-white/[0.08] bg-[#080d15]/70 p-6"
                >
                  {index < STEPS.length - 1 ? (
                    <div className="absolute -right-2 top-14 hidden h-px w-4 bg-gradient-to-r from-emerald-400/40 to-transparent lg:block" />
                  ) : null}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-400/10 text-emerald-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl font-semibold text-white/[0.08]">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Security */}
      <section
        id="security"
        className="mx-auto grid w-full max-w-7xl scroll-mt-24 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28"
      >
        <div>
          <SectionEyebrow>Security first</SectionEyebrow>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Your money, quietly protected.
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
            FINOVA was built with a security-first backend: signed sessions, protected routes
            and an atomic transaction ledger. You just enjoy the calm.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {SECURITY_POINTS.map((point) => {
              const Icon = point.icon
              return (
                <div key={point.title} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <Icon className="h-5 w-5 text-emerald-300" />
                  <h3 className="mt-3 text-sm font-semibold text-white">{point.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{point.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 rounded-[36px] bg-gradient-to-tr from-emerald-400/15 via-transparent to-indigo-400/15 blur-2xl" />
          <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#070c14]/90 p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Logo size="sm" withText={false} />
                <div>
                  <p className="text-sm font-semibold text-white">Security centre</p>
                  <p className="text-[11px] text-slate-500">Session & ledger status</p>
                </div>
              </div>
              <Badge tone="emerald" dot>
                Protected
              </Badge>
            </div>

            <div className="relative mx-auto my-8 flex h-40 w-40 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-emerald-300/10" />
              <span className="absolute inset-4 rounded-full border border-emerald-300/15" />
              <span className="absolute inset-8 rounded-full border border-emerald-300/25" />
              <span className="absolute inset-0 animate-ping rounded-full border border-emerald-300/10" />
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-300/25 bg-emerald-400/15 text-emerald-300 shadow-[0_0_50px_-10px_rgba(16,185,129,0.6)]">
                <ShieldCheck className="h-8 w-8" />
              </span>
            </div>

            <div className="space-y-2">
              {[
                ['Session encrypted', 'http-only cookie · JWT'],
                ['Routes protected', 'Auth middleware active'],
                ['Ledger synchronised', 'All balances reconciled'],
              ].map(([title, meta]) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-300/20 bg-emerald-400/10 text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-200">{title}</p>
                    <p className="text-[10px] text-slate-600">{meta}</p>
                  </div>
                  <span className="text-[10px] font-medium text-emerald-300/80">Secure</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] border border-emerald-300/20 bg-gradient-to-br from-emerald-400/[0.14] via-teal-400/[0.06] to-indigo-400/[0.1] px-6 py-12 text-center sm:px-12">
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-10 h-52 w-52 rounded-full bg-indigo-400/20 blur-3xl" />
          <Badge tone="emerald" className="mx-auto">
            <BadgeCheck className="h-3 w-3" /> Free to get started
          </Badge>
          <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Ready to move your money with intent?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300/80">
            Create your FINOVA profile, ask your administrator for an account, and make your
            first transfer in minutes.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button size="lg" iconRight={ArrowRight} onClick={() => go(user ? '/dashboard' : '/login')}>
              {user ? 'Open your dashboard' : 'Create your profile'}
            </Button>
            <Button variant="secondary" size="lg" onClick={() => go(user ? '/accounts' : '/login')}>
              {user ? 'View accounts' : 'Sign in'}
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] bg-[#070b12]/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-10">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Considered banking for everyday life. Accounts, transfers and insights in one
                beautifully simple experience.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/70" />
                Secured with encrypted sessions
              </div>
            </div>

            <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  Product
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-500">
                  <li><Link to="/accounts" className="hover:text-white">Accounts</Link></li>
                  <li><Link to="/transfer" className="hover:text-white">Transfers</Link></li>
                  <li><Link to="/transactions" className="hover:text-white">Transactions</Link></li>
                  <li><Link to="/dashboard" className="hover:text-white">Insights</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  Company
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-500">
                  <li><a href="#security" className="hover:text-white">Security</a></li>
                  <li><a href="#features" className="hover:text-white">Features</a></li>
                  
                  <li><Link to="/login" className="hover:text-white">Sign in</Link></li>
                </ul>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  Built with
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-500">
                  <li>React + Vite</li>
                  <li>Tailwind CSS</li>
                  <li>Node · Express</li>
                  <li>MongoDB</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-[11px] text-slate-600">
            <span>© {CURRENT_YEAR} FINOVA. All rights reserved.</span>
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="h-3.5 w-3.5" /> A portfolio banking experience
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

const TONE_TILES = {
  emerald: 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300',
  indigo: 'border-indigo-300/15 bg-indigo-400/10 text-indigo-300',
  sky: 'border-sky-300/15 bg-sky-400/10 text-sky-300',
  amber: 'border-amber-300/15 bg-amber-400/10 text-amber-300',
  rose: 'border-rose-300/15 bg-rose-400/10 text-rose-300',
}
