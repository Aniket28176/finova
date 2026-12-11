import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Banknote, CheckCircle2 } from 'lucide-react'
import {
  formatDateTime,
  formatMoney,
  maskAccount,
  titleCase,
} from '../lib/format'
import { cx } from './ui'

const META = {
  deposit: {
    label: 'Deposit',
    icon: ArrowDownLeft,
    sign: '+',
    amountClass: 'text-emerald-300',
    tileClass: 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300',
    prep: 'to',
  },
  withdraw: {
    label: 'Withdrawal',
    icon: ArrowUpRight,
    sign: '−',
    amountClass: 'text-rose-300',
    tileClass: 'border-rose-300/15 bg-rose-400/10 text-rose-300',
    prep: 'from',
  },
  incoming: {
    label: 'Transfer in',
    icon: ArrowDownLeft,
    sign: '+',
    amountClass: 'text-emerald-300',
    tileClass: 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300',
    prep: 'to',
  },
  outgoing: {
    label: 'Transfer out',
    icon: ArrowLeftRight,
    sign: '−',
    amountClass: 'text-amber-300',
    tileClass: 'border-amber-300/15 bg-amber-400/10 text-amber-300',
    prep: 'from',
  },
  'admin-credit': {
    label: 'Admin credit',
    icon: Banknote,
    sign: '+',
    amountClass: 'text-emerald-300',
    tileClass: 'border-emerald-300/15 bg-emerald-400/10 text-emerald-300',
    prep: 'to',
  },
}

export function txMeta(tx = {}) {
  if (tx.direction === 'admin-credit') return META['admin-credit']
  if (tx.type === 'transfer') return tx.direction === 'incoming' ? META.incoming : META.outgoing
  return META[tx.type] || META[tx.direction] || META.deposit
}

export function TxIcon({ tx, className }) {
  const meta = txMeta(tx)
  const Icon = meta.icon
  return (
    <span
      className={cx(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
        meta.tileClass,
        className,
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
    </span>
  )
}

export function SignedAmount({ tx, className }) {
  const meta = txMeta(tx)
  return (
    <span className={cx('numeric font-semibold', meta.amountClass, className)}>
      {meta.sign}
      {formatMoney(tx.amount)}
    </span>
  )
}

export function TxRow({ tx, showAccount = true }) {
  const meta = txMeta(tx)
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 transition hover:border-white/10 hover:bg-white/[0.04]">
      <TxIcon tx={tx} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">
          {meta.label}
          {showAccount ? (
            <span className="text-slate-500">
              {' '}
              · {titleCase(tx.accountType)} {maskAccount(tx.accountNumber)}
            </span>
          ) : null}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">{formatDateTime(tx.createdAt)}</p>
      </div>
      <div className="text-right">
        <SignedAmount tx={tx} className="text-sm" />
        <p className="mt-0.5 hidden text-[11px] text-slate-600 sm:block">Completed</p>
      </div>
    </div>
  )
}

export function TxTable({ transactions }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.14em] text-slate-500">
            <th className="px-5 py-3.5 font-semibold">Transaction</th>
            <th className="px-5 py-3.5 font-semibold">Account</th>
            <th className="px-5 py-3.5 font-semibold">Date</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const meta = txMeta(tx)
            return (
              <tr
                key={tx._id}
                className="border-b border-white/[0.04] transition last:border-0 hover:bg-white/[0.025]"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <TxIcon tx={tx} />
                    <div>
                      <p className="font-medium text-white">{meta.label}</p>
                      <p className="text-[11px] text-slate-500">
                        {meta.prep} {titleCase(tx.accountType)} account
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <p className="text-slate-300">{titleCase(tx.accountType)}</p>
                  <p className="numeric text-[11px] text-slate-500">
                    {maskAccount(tx.accountNumber)}
                  </p>
                </td>
                <td className="px-5 py-3.5 text-slate-400">{formatDateTime(tx.createdAt)}</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/15 bg-emerald-400/[0.07] px-2.5 py-1 text-[11px] font-medium text-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Completed
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <SignedAmount tx={tx} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
