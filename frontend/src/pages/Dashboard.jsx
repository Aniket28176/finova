import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Landmark,
  PiggyBank,
  Plus,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Wifi,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useBanking } from '../context/BankingContext'
import { ActivityChart, FlowDonut } from '../components/charts'
import { TxRow } from '../components/transactions'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  SectionHeading,
  Skeleton,
  StatCard,
  cx,
} from '../components/ui'
import {
  formatAccountNumber,
  formatMoney,
  greeting,
  maskAccount,
  titleCase,
} from '../lib/format'

const QUICK_ACTIONS = [
  {
    to: '/transfer',
    label: 'Transfer',
    hint: 'Send instantly',
    icon: ArrowLeftRight,
    tone: 'border-amber-300/15 bg-amber-400/10 text-amber-300',
  },
  {
    to: '/accounts',
    label: 'Accounts',
    hint: 'Balances and details',
    icon: Wallet,
    tone: 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300',
  },
  {
    to: '/transactions',
    label: 'Ledger',
    hint: 'Every movement',
    icon: ReceiptText,
    tone: 'border-indigo-300/15 bg-indigo-400/10 text-indigo-300',
  },
  {
    to: '/admin',
    label: 'Admin console',
    hint: 'Fund and manage',
    icon: ShieldCheck,
    tone: 'border-sky-300/15 bg-sky-400/10 text-sky-300',
    adminOnly: true,
  },
]

function BankCard({ account, user }) {
  return (
    <div className="relative ml-auto w-full max-w-xs overflow-hidden rounded-[26px] border border-emerald-200/20 bg-gradient-to-br from-[#0b3b30] via-[#082720] to-[#031411] p-5 shadow-[0_30px_80px_-30px_rgba(16,185,129,0.55)]">
      <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border border-emerald-200/10" />
      <div className="pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full border border-emerald-200/10" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-2xl" />

      <div className="relative flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-200" />
          </span>
          <span className="font-display text-xs font-bold tracking-[0.22em] text-white">FINOVA</span>
        </span>
        <Wifi className="h-4 w-4 rotate-90 text-emerald-200/70" />
      </div>

      <div className="relative mt-6 flex items-center gap-2">
        <span className="h-7 w-9 rounded-md bg-gradient-to-br from-amber-200/90 via-amber-300/70 to-amber-500/60 shadow-inner">
          <span className="mx-auto mt-1.5 block h-4 w-6 rounded-sm border border-amber-700/30" />
        </span>
        {account?.status === 'inactive' ? (
          <span className="rounded-full border border-rose-200/20 bg-rose-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-rose-200">
            Inactive
          </span>
        ) : (
          <span className="rounded-full border border-emerald-200/20 bg-emerald-300/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-200">
            Active
          </span>
        )}
      </div>

      <p className="numeric relative mt-5 font-display text-base tracking-[0.14em] text-white/90">
        {account ? formatAccountNumber(account.accountNumber) : '•••• •••• 0000'}
      </p>

      <div className="relative mt-5 flex items-end justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.16em] text-emerald-200/50">Account holder</p>
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-white">
            {user?.name || 'FINOVA member'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[9px] uppercase tracking-[0.16em] text-emerald-200/50">Type</p>
          <p className="mt-0.5 text-xs font-semibold text-white">
            {account ? titleCase(account.accountType) : '—'}
          </p>
        </div>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-52 w-full rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-28 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-3xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-3xl" />
      </div>
    </div>
  )
}

function Onboarding({ isAdmin, onCreate, onRefresh }) {
  const navigate = useNavigate()

  return (
    <div className="space-y-4">
      <Card className="relative overflow-hidden p-8 text-center sm:p-12">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl" />
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-300/20 bg-emerald-400/10 text-emerald-300">
          <Wallet className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-white">
          {isAdmin ? 'Open your first FINOVA account' : 'Your first account is on the way'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {isAdmin
            ? 'Choose savings for everyday money or current for business cash flow. Your unique 10-digit account number is generated instantly.'
            : 'A FINOVA administrator can open a savings or current account for you. Once it is ready, refresh this page.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {isAdmin ? (
            <>
              <Button icon={Plus} onClick={onCreate}>
                Open an account
              </Button>
              <Button variant="secondary" icon={ArrowLeftRight} onClick={() => navigate('/transfer')}>
                Explore transfers
              </Button>
            </>
          ) : (
            <Button icon={RefreshCw} onClick={onRefresh}>
              Refresh accounts
            </Button>
          )}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Sparkles,
            title: 'Admin-issued accounts',
            text: 'Accounts are opened and managed by FINOVA administrators.',
          },
          {
            icon: ShieldCheck,
            title: 'Protected by design',
            text: 'Every action is secured by an authenticated session.',
          },
          {
            icon: TrendingUp,
            title: 'Living insights',
            text: 'Charts and totals appear as soon as money starts moving.',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.title} className="p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-400/10 text-emerald-300">
                <Icon className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{item.text}</p>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { accounts, transactions, loading, error, refresh, totals } = useBanking()
  const navigate = useNavigate()
  const isAdmin = Boolean(user?.isAdmin)

  const firstName = user?.name?.split(' ')[0] || 'there'
  const primary = accounts[0]
  const savings = accounts.filter((account) => account.accountType === 'savings').length
  const current = accounts.filter((account) => account.accountType === 'Current').length
  const activeAccounts = accounts.filter((account) => account.status === 'active').length
  const recent = transactions.slice(0, 5)

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle="Here's a calm look at your money, all in one place."
        actions={
          <>
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={refresh}
              loading={loading}
              aria-label="Refresh data"
            >
              Refresh
            </Button>
            <Button icon={ArrowLeftRight} onClick={() => navigate('/transfer')}>
              Move money
            </Button>
          </>
        }
      />

      {error ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <Button variant="secondary" size="sm" onClick={refresh}>
            Try again
          </Button>
        </div>
      ) : null}

      {loading && accounts.length === 0 ? (
        <DashboardSkeleton />
      ) : accounts.length === 0 ? (
        <Onboarding onRefresh={refresh} />
      ) : (
        <div className="space-y-4">
          {/* Balance hero */}
          <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-emerald-300/10 bg-gradient-to-br from-emerald-400/[0.12] via-[#0a0f17]/50 to-indigo-400/[0.08] p-6 shadow-[0_30px_90px_-50px_rgba(16,185,129,0.5)] sm:p-8">
            <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-indigo-400/10 blur-3xl" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Total available balance
                  </p>
                  <Badge tone="emerald" dot>
                    Live
                  </Badge>
                </div>
                <p className="numeric mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  {formatMoney(totals.balance)}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Across {accounts.length} account{accounts.length === 1 ? '' : 's'} ·{' '}
                  {activeAccounts} active · synced moments ago
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Button icon={ArrowLeftRight} onClick={() => navigate('/transfer')}>
                    Transfer money
                  </Button>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-400">
                    <PiggyBank className="h-3.5 w-3.5 text-emerald-300" /> {savings} savings
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-400">
                    <Briefcase className="h-3.5 w-3.5 text-indigo-300" /> {current} current
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Secured session
                  </span>
                </div>
              </div>

              <BankCard account={primary} user={user} />
            </div>
          </section>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total money in"
              value={formatMoney(totals.income)}
              hint="Incoming transfers and credits"
              icon={ArrowDownLeft}
              tone="emerald"
            />
            <StatCard
              label="Total money out"
              value={formatMoney(totals.outflow)}
              hint="Outgoing transfers"
              icon={ArrowUpRight}
              tone="rose"
            />
            <StatCard
              label="Net flow"
              value={`${totals.net < 0 ? '−' : '+'}${formatMoney(Math.abs(totals.net))}`}
              hint={totals.net < 0 ? 'Outflow exceeds inflow' : 'Inflow exceeds outflow'}
              icon={TrendingUp}
              tone={totals.net < 0 ? 'amber' : 'sky'}
            />
            <StatCard
              label="Accounts held"
              value={String(accounts.length).padStart(2, '0')}
              hint={`${activeAccounts} active · ${accounts.length - activeAccounts} inactive`}
              icon={Wallet}
              tone="indigo"
            />
          </div>

          {/* Quick actions */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.filter((action) => !action.adminOnly || isAdmin).map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-white/[0.04]"
                >
                  <span
                    className={cx(
                      'inline-flex h-10 w-10 items-center justify-center rounded-xl border',
                      action.tone,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white">{action.label}</span>
                    <span className="block text-[11px] text-slate-500">{action.hint}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-slate-300" />
                </Link>
              )
            })}
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <SectionHeading
                title="Cash flow"
                subtitle="Money in against money out, last six months"
                action={
                  <Link
                    to="/transactions"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
                  >
                    View ledger <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              <div className="mt-5">
                <ActivityChart transactions={transactions} />
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading title="Outflow split" subtitle="Where your money went" />
              <div className="mt-5">
                <FlowDonut transactions={transactions} />
              </div>
            </Card>
          </div>

          {/* Recent + accounts */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <SectionHeading
                title="Recent activity"
                subtitle="The latest movements across your accounts"
                action={
                  <Link
                    to="/transactions"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
                  >
                    All transactions <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
              <div className="mt-4 space-y-2">
                {recent.length ? (
                  recent.map((tx) => <TxRow key={tx._id} tx={tx} />)
                ) : (
                  <EmptyState
                    icon={ArrowLeftRight}
                    title="No activity yet"
                    description="Transfers and account credits will appear here."
                    action={
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={ArrowLeftRight}
                        onClick={() => navigate('/transfer')}
                      >
                        Make a transfer
                      </Button>
                    }
                  />
                )}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading
                title="Your accounts"
                subtitle={`${accounts.length} total`}
              />
              <div className="mt-4 space-y-2">
                {accounts.map((account) => {
                  const isSavings = account.accountType === 'savings'
                  return (
                    <Link
                      key={account._id}
                      to="/accounts"
                      className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 transition hover:border-white/10 hover:bg-white/[0.04]"
                    >
                      <span
                        className={cx(
                          'inline-flex h-9 w-9 items-center justify-center rounded-xl border',
                          isSavings
                            ? 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300'
                            : 'border-indigo-300/15 bg-indigo-400/10 text-indigo-300',
                        )}
                      >
                        {isSavings ? <PiggyBank className="h-4 w-4" /> : <Landmark className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white">
                          {titleCase(account.accountType)}
                        </p>
                        <p className="numeric text-[11px] text-slate-500">
                          {maskAccount(account.accountNumber)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="numeric text-sm font-semibold text-white">
                          {formatMoney(account.balance)}
                        </p>
                        <p
                          className={cx(
                            'text-[10px]',
                            account.status === 'active' ? 'text-emerald-300/80' : 'text-slate-500',
                          )}
                        >
                          {titleCase(account.status || 'active')}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
