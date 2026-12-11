import { useMemo } from 'react'
import {
  formatCompactMoney,
  formatMoney,
  isIncomingTransaction,
} from '../lib/format'

const MONTH_FMT = new Intl.DateTimeFormat('en-IN', { month: 'short' })

function buildMonths(transactions) {
  const now = new Date()
  const buckets = []
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: MONTH_FMT.format(date),
      in: 0,
      out: 0,
    })
  }
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]))
  for (const tx of transactions) {
    const date = new Date(tx.createdAt)
    if (Number.isNaN(date.getTime())) continue
    const bucket = byKey.get(`${date.getFullYear()}-${date.getMonth()}`)
    if (!bucket) continue
    const amount = Number(tx.amount || 0)
    if (isIncomingTransaction(tx)) bucket.in += amount
    else bucket.out += amount
  }
  return buckets
}

export function ActivityChart({ transactions }) {
  const months = useMemo(() => buildMonths(transactions), [transactions])
  const max = Math.max(1, ...months.flatMap((month) => [month.in, month.out]))
  const hasActivity = months.some((month) => month.in > 0 || month.out > 0)

  const totalIn = months.reduce((sum, month) => sum + month.in, 0)
  const totalOut = months.reduce((sum, month) => sum + month.out, 0)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Money in
          <span className="numeric text-slate-500">{formatCompactMoney(totalIn)}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-indigo-400" />
          Money out
          <span className="numeric text-slate-500">{formatCompactMoney(totalOut)}</span>
        </span>
      </div>

      <div className="relative mt-4 h-44">
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((line) => (
            <div key={line} className="h-px w-full bg-white/[0.05]" />
          ))}
        </div>

        {!hasActivity ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="rounded-full border border-white/10 bg-canvas/70 px-3 py-1.5 text-[11px] text-slate-500 backdrop-blur">
              No activity in the last 6 months
            </p>
          </div>
        ) : null}

        <div className="absolute inset-0 flex items-end gap-2 sm:gap-4">
          {months.map((month) => (
            <div key={month.key} className="group flex h-full flex-1 items-end justify-center gap-1">
              <div
                title={`In · ${formatMoney(month.in)}`}
                style={{ height: `${Math.max((month.in / max) * 100, month.in > 0 ? 4 : 1.5)}%` }}
                className="w-2.5 rounded-t-md bg-gradient-to-t from-emerald-500/40 via-emerald-400/70 to-emerald-300 transition group-hover:brightness-125 sm:w-3.5"
              />
              <div
                title={`Out · ${formatMoney(month.out)}`}
                style={{ height: `${Math.max((month.out / max) * 100, month.out > 0 ? 4 : 1.5)}%` }}
                className="w-2.5 rounded-t-md bg-gradient-to-t from-indigo-500/40 via-indigo-400/70 to-indigo-300 transition group-hover:brightness-125 sm:w-3.5"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2.5 flex gap-2 sm:gap-4">
        {months.map((month) => (
          <div
            key={month.key}
            className="flex-1 text-center text-[10px] font-medium uppercase tracking-wider text-slate-600"
          >
            {month.label}
          </div>
        ))}
      </div>
    </div>
  )
}

const OUT_TYPES = [
  { type: 'withdraw', label: 'Withdrawals', color: '#fb7185' },
  { type: 'transfer', label: 'Transfers', color: '#fbbf24' },
]

export function FlowDonut({ transactions }) {
  const { total, slices } = useMemo(() => {
    const sums = { withdraw: 0, transfer: 0 }
    for (const tx of transactions) {
      if (!isIncomingTransaction(tx) && tx.type in sums) {
        sums[tx.type] += Number(tx.amount || 0)
      }
    }
    const outTotal = sums.withdraw + sums.transfer
    const list = OUT_TYPES.map((item) => ({
      ...item,
      value: sums[item.type],
      percent: outTotal ? (sums[item.type] / outTotal) * 100 : 0,
    }))
    return { total: outTotal, slices: list }
  }, [transactions])

  const radius = 48
  const circumference = 2 * Math.PI * radius
  const arcs = slices.reduce((list, slice) => {
    const dash = (slice.percent / 100) * circumference
    const start = list.length ? list[list.length - 1].start + list[list.length - 1].dash : 0
    return [...list, { ...slice, dash, start }]
  }, [])

  return (
    <div>
      <div className="relative mx-auto h-44 w-44">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
          {arcs.map((slice) => {
            if (slice.dash <= 0) return null
            return (
              <circle
                key={slice.type}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(slice.dash - 3, 0)} ${circumference}`}
                strokeDashoffset={-slice.start}
                opacity="0.9"
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Outflow
          </span>
          <span className="numeric mt-0.5 font-display text-lg font-semibold text-white">
            {formatCompactMoney(total)}
          </span>
          <span className="text-[10px] text-slate-600">last 6 months</span>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        {slices.map((slice) => (
          <div key={slice.type} className="flex items-center gap-2.5 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: slice.color }} />
            <span className="text-slate-400">{slice.label}</span>
            <span className="numeric ml-auto text-slate-300">{formatMoney(slice.value)}</span>
            <span className="numeric w-10 text-right text-slate-600">
              {total ? `${Math.round(slice.percent)}%` : '—'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
