import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowDownLeft,
  Download,
  ReceiptText,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import { useBanking } from '../context/BankingContext'
import { useToast } from '../context/ToastContext'
import { TxRow, TxTable } from '../components/transactions'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Skeleton,
  cx,
} from '../components/ui'
import {
  formatDate,
  formatMoney,
  isIncomingTransaction,
  maskAccount,
  titleCase,
  transactionDirection,
} from '../lib/format'

const FLOW_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'incoming', label: 'Money in' },
  { value: 'outgoing', label: 'Money out' },
]

function SummaryCell({ label, value, hint, tone = 'emerald' }) {
  const tones = {
    emerald: 'text-emerald-300',
    rose: 'text-rose-300',
    sky: 'text-sky-300',
    slate: 'text-white',
  }
  return (
    <div className="bg-[#0a0f17]/80 p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className={cx('numeric mt-1.5 font-display text-xl font-semibold', tones[tone])}>{value}</p>
      <p className="mt-1 text-[11px] text-slate-600">{hint}</p>
    </div>
  )
}

function escapeCsv(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

export default function Transactions() {
  const { accounts, transactions, loading, error, refresh } = useBanking()
  const { toast } = useToast()
  const [searchParams] = useSearchParams()

  const [accountFilter, setAccountFilter] = useState(searchParams.get('account') || 'all')
  const [flowFilter, setFlowFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const requested = searchParams.get('account')
    if (requested && accounts.some((account) => account._id === requested)) {
      setAccountFilter(requested)
    }
  }, [searchParams, accounts])

  const accountFiltered = useMemo(
    () =>
      accountFilter === 'all'
        ? transactions
        : transactions.filter((tx) => tx.accountId === accountFilter),
    [transactions, accountFilter],
  )

  const flowCounts = useMemo(() => {
    const counts = { all: accountFiltered.length, incoming: 0, outgoing: 0 }
    for (const tx of accountFiltered) {
      if (isIncomingTransaction(tx)) counts.incoming += 1
      else counts.outgoing += 1
    }
    return counts
  }, [accountFiltered])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return accountFiltered.filter((tx) => {
      if (flowFilter === 'incoming' && !isIncomingTransaction(tx)) return false
      if (flowFilter === 'outgoing' && isIncomingTransaction(tx)) return false
      if (!term) return true
      const haystack = [
        tx.type,
        transactionDirection(tx),
        tx.accountType,
        tx.accountNumber,
        tx.amount,
        formatDate(tx.createdAt),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [accountFiltered, flowFilter, query])

  const counts = useMemo(() => {
    let income = 0
    let outflow = 0
    for (const tx of filtered) {
      if (isIncomingTransaction(tx)) income += Number(tx.amount || 0)
      else outflow += Number(tx.amount || 0)
    }
    return { income, outflow, net: income - outflow }
  }, [filtered])

  const activeFilterCount =
    (accountFilter !== 'all' ? 1 : 0) + (flowFilter !== 'all' ? 1 : 0) + (query.trim() ? 1 : 0)

  const resetFilters = () => {
    setAccountFilter('all')
    setFlowFilter('all')
    setQuery('')
  }

  const exportCsv = () => {
    if (!filtered.length) return
    const rows = [
      ['Date', 'Time', 'Type', 'Direction', 'Account type', 'Account number', 'Amount (INR)', 'Status'],
      ...filtered.map((tx) => [
        formatDate(tx.createdAt),
        new Date(tx.createdAt).toLocaleTimeString('en-IN'),
        titleCase(tx.type),
        titleCase(transactionDirection(tx)),
        titleCase(tx.accountType),
        tx.accountNumber,
        Number(tx.amount).toFixed(2),
        'Completed',
      ]),
    ]
    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `finova-transactions-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast('Your CSV export has been downloaded.', 'success', 'Export ready')
  }

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Every transfer, credit and legacy movement — searchable, filterable and exportable."
        actions={
          <>
            <Button variant="secondary" icon={RefreshCw} onClick={refresh} loading={loading}>
              Refresh
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              onClick={exportCsv}
              disabled={!filtered.length}
            >
              Export CSV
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

      {loading && transactions.length === 0 ? (
        <div className="space-y-4">
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-20 rounded-3xl" />
          <Skeleton className="h-80 rounded-3xl" />
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/[0.06] sm:grid-cols-4">
            <SummaryCell
              label="Money in"
              value={formatMoney(counts.income)}
              hint="Incoming transfers and credits"
              tone="emerald"
            />
            <SummaryCell
              label="Money out"
              value={formatMoney(counts.outflow)}
              hint="Outgoing transfers"
              tone="rose"
            />
            <SummaryCell
              label="Net flow"
              value={`${counts.net < 0 ? '−' : '+'}${formatMoney(Math.abs(counts.net))}`}
              hint={counts.net < 0 ? 'Net outflow' : 'Net inflow'}
              tone="sky"
            />
            <SummaryCell
              label="Movements"
              value={String(filtered.length).padStart(2, '0')}
              hint={`${accountFiltered.length} in this account`}
              tone="slate"
            />
          </Card>

          <Card className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-full sm:w-56">
                <Select
                  value={accountFilter}
                  onChange={(event) => setAccountFilter(event.target.value)}
                  aria-label="Filter by account"
                >
                  <option value="all">All accounts</option>
                  {accounts.map((account) => (
                    <option key={account._id} value={account._id}>
                      {titleCase(account.accountType)} · {maskAccount(account.accountNumber)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex flex-1 flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-white/[0.02] p-1">
                {FLOW_FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFlowFilter(item.value)}
                    className={cx(
                      'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition sm:text-xs',
                      flowFilter === item.value
                        ? 'bg-white/[0.08] text-white'
                        : 'text-slate-400 hover:text-white',
                    )}
                  >
                    {item.label}
                    <span className="numeric text-[10px] text-slate-600">
                      {flowCounts[item.value]}
                    </span>
                  </button>
                ))}
              </div>

              <div className="w-full sm:ml-auto sm:w-64">
                <Input
                  placeholder="Search amount, account, date…"
                  icon={Search}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  right={
                    query ? (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-white"
                        aria-label="Clear search"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : null
                  }
                />
              </div>
            </div>

            {activeFilterCount ? (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="h-3.5 w-3.5" />
                  Showing {filtered.length} of {transactions.length} movements
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[10px] text-slate-400 transition hover:border-white/20 hover:text-white"
                >
                  <X className="h-3 w-3" /> Clear filters
                </button>
              </div>
            ) : null}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">Transaction ledger</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Newest first · {filtered.length} of {transactions.length} movements
                </p>
              </div>
              <Badge tone={filtered.length ? 'emerald' : 'slate'} dot>
                {filtered.length ? 'Ledger in sync' : 'No matches'}
              </Badge>
            </div>

            {filtered.length ? (
              <>
                <div className="hidden lg:block">
                  <TxTable transactions={filtered} />
                </div>
                <div className="space-y-2 p-4 lg:hidden">
                  {filtered.map((tx) => (
                    <TxRow key={tx._id} tx={tx} />
                  ))}
                </div>
              </>
            ) : (
              <div className="p-4">
                <EmptyState
                  icon={ReceiptText}
                  title={transactions.length ? 'No transactions match your filters' : 'No transactions yet'}
                  description={
                    transactions.length
                      ? 'Try a different account, flow or search term to find what you need.'
                      : 'Transfers and account credits will appear here as soon as they happen.'
                  }
                  action={
                    transactions.length ? (
                      <Button variant="secondary" size="sm" onClick={resetFilters}>
                        Clear filters
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={ArrowDownLeft}
                        onClick={refresh}
                      >
                        Check again
                      </Button>
                    )
                  }
                />
              </div>
            )}
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400/70" />
              Totals reflect the current filters.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ReceiptText className="h-3.5 w-3.5 text-emerald-400/70" />
              Export to CSV for your own records.
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
