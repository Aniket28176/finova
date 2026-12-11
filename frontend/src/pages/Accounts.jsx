import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowLeftRight, Check, Copy, Landmark, PiggyBank, ReceiptText, RefreshCw, Wallet } from 'lucide-react'
import { useBanking } from '../context/BankingContext'
import { useToast } from '../context/ToastContext'
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, StatCard, cx } from '../components/ui'
import { formatAccountNumber, formatMoney, titleCase } from '../lib/format'

function AccountCard({ account, onCopy }) {
  const isSavings = account.accountType === 'savings'
  const active = account.status === 'active'
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await onCopy(account.accountNumber)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cx('inline-flex h-11 w-11 items-center justify-center rounded-2xl border', isSavings ? 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300' : 'border-indigo-300/15 bg-indigo-400/10 text-indigo-300')}>
            {isSavings ? <PiggyBank className="h-5 w-5" /> : <Landmark className="h-5 w-5" />}
          </span>
          <div>
            <p className="font-display text-sm font-semibold text-white">{titleCase(account.accountType)} account</p>
            <p className="text-[11px] text-slate-500">FINOVA bank account</p>
          </div>
        </div>
        <Badge tone={active ? 'emerald' : 'slate'} dot>{titleCase(account.status || 'active')}</Badge>
      </div>

      <div className="mt-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Available balance</p>
        <p className="numeric mt-1.5 font-display text-3xl font-semibold text-white">{formatMoney(account.balance)}</p>
      </div>

      <button type="button" onClick={handleCopy} className="mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-left transition hover:bg-white/[0.04]">
        <span className="numeric text-sm tracking-[0.12em] text-slate-300">{formatAccountNumber(account.accountNumber)}</span>
        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
          {copied ? <><Check className="h-3.5 w-3.5 text-emerald-300" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
        </span>
      </button>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-4">
        <Link to={`/transfer?account=${account._id}`} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.07] px-2 py-2 text-[11px] font-medium text-slate-300 hover:bg-white/[0.04]">
          <ArrowLeftRight className="h-3.5 w-3.5" /> Transfer
        </Link>
        <Link to={`/transactions?account=${account._id}`} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.07] px-2 py-2 text-[11px] font-medium text-slate-300 hover:bg-white/[0.04]">
          <ReceiptText className="h-3.5 w-3.5" /> Activity
        </Link>
      </div>
    </Card>
  )
}

export default function Accounts() {
  const { accounts, loading, error, refresh, totals } = useBanking()
  const { toast } = useToast()

  const copyNumber = async (number) => {
    try {
      await navigator.clipboard.writeText(number)
      toast('Account number copied.', 'success')
      return true
    } catch {
      toast('Could not copy account number.', 'error')
      return false
    }
  }

  return (
    <div>
      <PageHeader
        title="Accounts"
        subtitle="Your bank accounts and balances."
        actions={<Button variant="secondary" icon={RefreshCw} onClick={refresh} loading={loading}>Refresh</Button>}
      />

      {error ? (
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
        </div>
      ) : null}

      {loading && accounts.length === 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72 rounded-3xl" />)}</div>
      ) : accounts.length === 0 ? (
        <Card className="p-5">
          <EmptyState icon={Wallet} title="No account found" description="Ask the bank admin to create your account. After that you can login and see it here." />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total balance" value={formatMoney(totals.balance)} hint={`${accounts.length} account(s)`} icon={Wallet} />
            <StatCard label="Active accounts" value={String(accounts.filter((a) => a.status === 'active').length).padStart(2, '0')} hint="Available for transactions" icon={Wallet} tone="indigo" />
            <StatCard label="Accounts" value={String(accounts.length).padStart(2, '0')} hint="Linked to your customer profile" icon={Wallet} tone="sky" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {accounts.map((account) => <AccountCard key={account._id} account={account} onCopy={copyNumber} />)}
          </div>
        </div>
      )}
    </div>
  )
}
