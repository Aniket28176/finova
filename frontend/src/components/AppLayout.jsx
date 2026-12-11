import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Logo from './Logo'
import { Avatar, Badge, cx } from './ui'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
  { to: '/transfer', label: 'Move money', icon: ArrowLeftRight },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText },
  { to: '/admin', label: 'Admin console', icon: ShieldCheck, adminOnly: true },
]

const CURRENT_YEAR = new Date().getFullYear()

function NavItems({ onNavigate }) {
  const { user } = useAuth()

  return (
    <nav className="space-y-1">
      {NAV_ITEMS.filter((item) => !item.adminOnly || user?.isAdmin).map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'group relative flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'border-emerald-300/15 bg-gradient-to-r from-emerald-400/[0.14] to-transparent text-white'
                  : 'border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cx(
                    'absolute inset-y-2 -left-px w-0.5 rounded-full bg-gradient-to-b from-emerald-300 to-teal-400 transition',
                    isActive ? 'opacity-100' : 'opacity-0',
                  )}
                />
                <Icon
                  className={cx(
                    'h-[18px] w-[18px] transition',
                    isActive ? 'text-emerald-300' : 'text-slate-500 group-hover:text-slate-300',
                  )}
                />
                {item.label}
                {item.adminOnly ? (
                  <span className="ml-auto rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Admin
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

function SidebarBody({ onNavigate }) {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast('You have been signed out securely.', 'info', 'Goodbye')
    navigate('/')
  }

  return (
    <div className="flex h-full flex-col">
      <Link to="/dashboard" onClick={onNavigate} className="px-2">
        <Logo />
      </Link>

      <div className="mt-8 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
        Workspace
      </div>
      <div className="mt-2">
        <NavItems onNavigate={onNavigate} />
      </div>

      <div className="mt-auto space-y-4 pt-8">
        <div className="rounded-2xl border border-emerald-300/10 bg-emerald-400/[0.045] p-3.5">
          <div className="flex items-center gap-2 text-emerald-200">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-semibold">Bank-grade security</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            Your session is protected with encrypted, http-only cookies.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-300"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5">
            <Badge tone={user?.isAdmin ? 'indigo' : 'emerald'} dot>
              {user?.isAdmin ? 'Administrator' : 'Customer'}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AppLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const active = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to))
  const title = active?.label || 'Dashboard'

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.06] bg-[#070b12]/80 px-4 py-5 backdrop-blur-xl lg:flex lg:flex-col">
        <SidebarBody />
      </aside>

      {/* Mobile drawer */}
      <div
        className={cx(
          'fixed inset-0 z-50 lg:hidden',
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={cx(
            'absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity',
            mobileOpen ? 'opacity-100' : 'opacity-0',
          )}
        />
        <aside
          className={cx(
            'absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-[#070b12] px-4 py-5 shadow-2xl transition-transform duration-300',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="absolute right-3 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
          <SidebarBody onNavigate={() => setMobileOpen(false)} />
        </aside>
      </div>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-canvas/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                FINOVA
              </p>
              <h2 className="truncate font-display text-sm font-semibold text-white">{title}</h2>
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-slate-400 sm:inline-flex">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                All systems operational
              </span>
              <Link
                to="/transfer"
                className="hidden items-center gap-1.5 rounded-xl border border-emerald-300/15 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/15 sm:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Quick transfer
              </Link>
              <Avatar name={user?.name} size="sm" className="lg:cursor-default" />
            </div>
          </div>
        </header>

        <main className="relative mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="border-t border-white/[0.05] px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <span>FINOVA · Considered banking for everyday life.</span>
            <span>© {CURRENT_YEAR} FINOVA. All rights reserved.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
