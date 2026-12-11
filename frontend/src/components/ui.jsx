import { forwardRef, useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Loader2, X } from 'lucide-react'
import { initials } from '../lib/format'

export function cx(...classes) {
  return classes.filter(Boolean).join(' ')
}

const BUTTON_VARIANTS = {
  primary:
    'bg-gradient-to-r from-emerald-400 to-teal-400 text-emerald-950 shadow-[0_14px_34px_-14px_rgba(45,212,191,0.75)] hover:from-emerald-300 hover:to-teal-300 active:scale-[0.99]',
  secondary:
    'border border-white/10 bg-white/[0.04] text-slate-100 hover:border-white/20 hover:bg-white/[0.08] active:scale-[0.99]',
  ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
  subtle:
    'border border-emerald-300/15 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/15',
  danger:
    'border border-rose-400/25 bg-rose-500/10 text-rose-200 hover:border-rose-400/40 hover:bg-rose-500/20',
}

const BUTTON_SIZES = {
  sm: 'h-9 gap-1.5 rounded-xl px-3.5 text-xs',
  md: 'h-11 gap-2 rounded-2xl px-5 text-sm',
  lg: 'h-12 gap-2 rounded-2xl px-6 text-sm',
  icon: 'h-10 w-10 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        'inline-flex select-none items-center justify-center font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 disabled:pointer-events-none disabled:opacity-50',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className="h-4 w-4" />
      ) : null}
      {children}
      {IconRight ? <IconRight className="h-4 w-4" /> : null}
    </button>
  )
}

export const Input = forwardRef(function Input(
  { label, icon: Icon, right, error, hint, className, id, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-slate-400">
          {label}
        </label>
      ) : null}
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={cx(
            'h-12 w-full rounded-2xl border bg-white/[0.03] text-sm text-white placeholder:text-slate-500 transition focus:outline-none focus:ring-2',
            Icon ? 'pl-11' : 'pl-4',
            right ? 'pr-12' : 'pr-4',
            error
              ? 'border-rose-400/50 focus:border-rose-400/60 focus:ring-rose-400/15'
              : 'border-white/10 focus:border-emerald-400/50 focus:ring-emerald-400/15',
            className,
          )}
          {...props}
        />
        {right ? (
          <div className="absolute inset-y-0 right-2 flex items-center">{right}</div>
        ) : null}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-rose-300">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
})

export function Select({ label, error, hint, className, children, id, ...props }) {
  const autoId = useId()
  const selectId = id || autoId

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={selectId} className="mb-1.5 block text-xs font-medium text-slate-400">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          className={cx(
            'h-12 w-full cursor-pointer appearance-none rounded-2xl border bg-white/[0.03] px-4 pr-10 text-sm text-white transition focus:outline-none focus:ring-2',
            error
              ? 'border-rose-400/50 focus:border-rose-400/60 focus:ring-rose-400/15'
              : 'border-white/10 focus:border-emerald-400/50 focus:ring-emerald-400/15',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      </div>
      {error ? <p className="mt-1.5 text-xs text-rose-300">{error}</p> : null}
      {!error && hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

const BADGE_TONES = {
  emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200',
  teal: 'border-teal-400/20 bg-teal-400/10 text-teal-200',
  amber: 'border-amber-400/20 bg-amber-400/10 text-amber-200',
  rose: 'border-rose-400/20 bg-rose-400/10 text-rose-200',
  indigo: 'border-indigo-400/20 bg-indigo-400/10 text-indigo-200',
  slate: 'border-white/10 bg-white/[0.04] text-slate-300',
}

const BADGE_DOTS = {
  emerald: 'bg-emerald-400',
  teal: 'bg-teal-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  indigo: 'bg-indigo-400',
  slate: 'bg-slate-400',
}

export function Badge({ tone = 'slate', dot = false, className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
        BADGE_TONES[tone] || BADGE_TONES.slate,
        className,
      )}
    >
      {dot ? <span className={cx('h-1.5 w-1.5 rounded-full', BADGE_DOTS[tone])} /> : null}
      {children}
    </span>
  )
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cx('panel', className)} {...props}>
      {children}
    </div>
  )
}

export function SectionHeading({ title, subtitle, action, className }) {
  return (
    <div className={cx('flex flex-wrap items-center justify-between gap-3', className)}>
      <div>
        <h2 className="font-display text-base font-semibold text-white">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions, className }) {
  return (
    <div className={cx('mb-6 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1 max-w-2xl text-sm text-slate-400">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

const AVATAR_PALETTES = [
  'from-emerald-400/25 to-teal-500/25 text-emerald-200',
  'from-indigo-400/25 to-violet-500/25 text-indigo-200',
  'from-amber-400/25 to-orange-500/25 text-amber-200',
  'from-sky-400/25 to-cyan-500/25 text-sky-200',
  'from-rose-400/25 to-pink-500/25 text-rose-200',
]

export function Avatar({ name, size = 'md', className }) {
  const palette =
    AVATAR_PALETTES[
      [...String(name || '')].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
        AVATAR_PALETTES.length
    ]
  const sizes = {
    sm: 'h-8 w-8 text-[11px]',
    md: 'h-10 w-10 text-xs',
    lg: 'h-12 w-12 text-sm',
  }
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br font-semibold',
        palette,
        sizes[size] || sizes.md,
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          'animate-pop-in relative w-full rounded-3xl border border-white/10 bg-[#0a0f17] p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]',
          sizes[size] || sizes.md,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {title ? (
              <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
            ) : null}
            {description ? <p className="mt-1 text-sm text-slate-400">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white/5 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
        {footer ? <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  )
}

export function Spinner({ className }) {
  return <Loader2 className={cx('h-5 w-5 animate-spin text-emerald-300', className)} />
}

export function Skeleton({ className }) {
  return <div className={cx('skeleton rounded-xl', className)} />
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-12 text-center',
        className,
      )}
    >
      {Icon ? (
        <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-emerald-300">
          <Icon className="h-6 w-6" />
        </span>
      ) : null}
      <h3 className="font-display text-base font-semibold text-white">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

const STAT_TONES = {
  emerald: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/15',
  indigo: 'bg-indigo-400/10 text-indigo-300 border-indigo-300/15',
  amber: 'bg-amber-400/10 text-amber-300 border-amber-300/15',
  rose: 'bg-rose-400/10 text-rose-300 border-rose-300/15',
  sky: 'bg-sky-400/10 text-sky-300 border-sky-300/15',
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'emerald', className }) {
  return (
    <Card className={cx('p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">{label}</p>
        {Icon ? (
          <span
            className={cx(
              'inline-flex h-9 w-9 items-center justify-center rounded-xl border',
              STAT_TONES[tone] || STAT_TONES.emerald,
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <p className="numeric mt-3 font-display text-2xl font-semibold text-white">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </Card>
  )
}
