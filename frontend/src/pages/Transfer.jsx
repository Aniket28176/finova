import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  IndianRupee,
  Landmark,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  Wallet,
  Zap,
} from 'lucide-react'
import { useBanking } from '../context/BankingContext'
import { useToast } from '../context/ToastContext'
import { transactionApi } from '../lib/api'
import {
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  SectionHeading,
  cx,
} from '../components/ui'
import { formatMoney, maskAccount, titleCase } from '../lib/format'

const QUICK_AMOUNTS = [500, 1000, 5000, 10000]

function AccountOption({ account, selected, onSelect }) {
  const isSavings = account.accountType === 'savings'
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cx(
        'flex w-full items-center gap-2.5 rounded-2xl border p-3 text-left transition',
        selected
          ? 'border-emerald-400/35 bg-emerald-400/[0.07] ring-1 ring-emerald-400/25'
          : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]',
      )}
    >
      <span
        className={cx(
          'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
          isSavings
            ? 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300'
            : 'border-indigo-300/15 bg-indigo-400/10 text-indigo-300',
        )}
      >
        {isSavings ? <PiggyBank className="h-4 w-4" /> : <Landmark className="h-4 w-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-white">
          {titleCase(account.accountType)} · {maskAccount(account.accountNumber)}
        </span>
        <span className="numeric block text-[11px] text-slate-500">
          {formatMoney(account.balance)} available
        </span>
      </span>
      <span
        className={cx(
          'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
          selected ? 'border-emerald-400 bg-emerald-400' : 'border-white/20',
        )}
      >
        {selected ? <span className="h-1.5 w-1.5 rounded-full bg-emerald-950" /> : null}
      </span>
    </button>
  )
}

export default function Transfer() {
  const { accounts, refresh } = useBanking()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [accountId, setAccountId] = useState('')
  const [receiver, setReceiver] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastSuccess, setLastSuccess] = useState('')

  const selectedAccount = accounts.find((account) => account._id === accountId)
  const numericAmount = Number(amount)

  useEffect(() => {
    if (!accounts.length) return
    const requested = searchParams.get('account')
    setAccountId((current) => {
      if (accounts.some((account) => account._id === current)) return current
      return accounts.some((account) => account._id === requested) ? requested : accounts[0]._id
    })
  }, [accounts, searchParams])

  const updateAmount = (value) => {
    setAmount(value)
    if (error) setError('')
    if (lastSuccess) setLastSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLastSuccess('')

    if (!selectedAccount) {
      setError('Choose an account to continue.')
      return
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setError('Enter an amount of at least ₹1.')
      return
    }
    if (numericAmount > Number(selectedAccount.balance)) {
      setError('That amount is more than your available balance.')
      return
    }

    const cleanReceiver = receiver.replace(/\s+/g, '')
    if (!/^\d{6,18}$/.test(cleanReceiver)) {
      setError('Enter a valid receiver account number.')
      return
    }
    if (cleanReceiver === selectedAccount.accountNumber) {
      setError('Choose a receiver account different from the sender.')
      return
    }

    setLoading(true)
    try {
      const result = await transactionApi.transfer({
        senderAccountNumber: selectedAccount.accountNumber,
        receiverAccountNumber: cleanReceiver,
        amount: numericAmount,
      })
      setLastSuccess(result?.message || 'Transfer successful')
      toast(result?.message || 'Your transfer went through.', 'success', 'Transfer complete')
      setAmount('')
      setReceiver('')
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!accounts.length) {
    return (
      <div>
        <PageHeader
          title="Transfer money"
          subtitle="Send money instantly to another FINOVA account."
        />
        <Card className="p-5">
          <EmptyState
            icon={Wallet}
            title="An account is needed to transfer"
            description="Ask your FINOVA administrator to open an account for you, then come back here."
            action={<Button onClick={() => navigate('/accounts')}>Go to accounts</Button>}
          />
        </Card>
      </div>
    )
  }

  const cleanReceiver = receiver.replace(/\s+/g, '')
  const summaryTo = cleanReceiver
    ? cleanReceiver.replace(/(.{4})/g, '$1 ').trim()
    : 'Receiver account'

  return (
    <div>
      <PageHeader
        title="Transfer money"
        subtitle="Send money instantly to another FINOVA account."
      />

      <form onSubmit={handleSubmit} className="grid items-start gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-400/10 text-emerald-300">
              <ArrowLeftRight className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Send money</h2>
              <p className="text-xs text-slate-500">Move funds instantly to another FINOVA account.</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-xs font-medium text-slate-400">From account</p>
            <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {accounts.map((account) => (
                <AccountOption
                  key={account._id}
                  account={account}
                  selected={account._id === accountId}
                  onSelect={() => {
                    setAccountId(account._id)
                    if (error) setError('')
                  }}
                />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <Input
              label="Receiver account number"
              placeholder="10-digit account number"
              icon={Landmark}
              inputMode="numeric"
              value={receiver}
              onChange={(event) => {
                setReceiver(event.target.value)
                if (error) setError('')
              }}
              hint="Ask the receiver for their FINOVA account number."
            />
          </div>

          <div className="mt-5">
            <Input
              label="Amount to send"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              placeholder="0.00"
              icon={IndianRupee}
              className="numeric text-base"
              value={amount}
              onChange={(event) => updateAmount(event.target.value)}
              hint={`Available balance: ${formatMoney(selectedAccount?.balance || 0)}`}
              right={
                <button
                  type="button"
                  onClick={() => updateAmount(String(Math.floor(Number(selectedAccount?.balance || 0))))}
                  className="rounded-lg border border-white/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 transition hover:border-emerald-300/25 hover:text-emerald-200"
                >
                  Max
                </button>
              }
            />

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => updateAmount(String(value))}
                  className={cx(
                    'rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition',
                    numericAmount === value
                      ? 'border-emerald-300/30 bg-emerald-400/10 text-emerald-200'
                      : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white',
                  )}
                >
                  ₹{value.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] px-3.5 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {lastSuccess ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-300/25 bg-emerald-400/[0.07] px-3.5 py-3 text-xs text-emerald-100">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <div>
                <p className="font-semibold text-white">{lastSuccess}</p>
                <p className="mt-0.5 text-emerald-200/70">
                  Your balances have been updated. The ledger is in sync.
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/80" />
              Protected by your authenticated session
            </p>
            <Button type="submit" icon={ArrowLeftRight} loading={loading}>
              Send transfer
            </Button>
          </div>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-24">
          <Card className="p-5">
            <SectionHeading title="Transfer summary" subtitle="Review before you confirm" />

            <div className="mt-5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">From</span>
                <span className="text-right font-medium text-slate-200">
                  {titleCase(selectedAccount?.accountType)} {maskAccount(selectedAccount?.accountNumber)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">To</span>
                <span className="numeric text-right font-medium text-slate-200">{summaryTo}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Amount</span>
                <span className="numeric font-semibold text-white">
                  {numericAmount > 0 ? formatMoney(numericAmount) : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Fee</span>
                <span className="font-medium text-emerald-300">₹0</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Settlement</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/15 bg-emerald-400/[0.07] px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                  <Zap className="h-3 w-3" /> Instant
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
              <span className="text-xs font-medium text-slate-400">Total</span>
              <span className="numeric font-display text-xl font-semibold text-white">
                {numericAmount > 0 ? formatMoney(numericAmount) : formatMoney(0)}
              </span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="space-y-3 text-[11px] text-slate-500">
              <p className="inline-flex items-center gap-2">
                <Zap className="h-3.5 w-3.5 text-emerald-400/80" />
                Transfers settle instantly between FINOVA accounts.
              </p>
              <p className="inline-flex items-center gap-2">
                <ReceiptText className="h-3.5 w-3.5 text-emerald-400/80" />
                Every movement is timestamped in your ledger.
              </p>
              <p className="inline-flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/80" />
                Requests are verified server-side before any balance changes.
              </p>
            </div>
          </Card>
        </div>
      </form>
    </div>
  )
}
