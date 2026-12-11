import { useId } from 'react'
import { cx } from './ui'

const SIZES = {
  sm: { tile: 'h-8 w-8 rounded-xl', glyph: 'h-4 w-4', text: 'text-sm tracking-[0.18em]' },
  md: { tile: 'h-10 w-10 rounded-2xl', glyph: 'h-5 w-5', text: 'text-base tracking-[0.18em]' },
  lg: { tile: 'h-12 w-12 rounded-2xl', glyph: 'h-6 w-6', text: 'text-lg tracking-[0.2em]' },
}

export default function Logo({ size = 'md', withText = true, className }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const scale = SIZES[size] || SIZES.md

  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <span
        className={cx(
          'relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-200 via-emerald-400 to-teal-500 p-[1.5px] shadow-[0_10px_30px_-12px_rgba(45,212,191,0.8)]',
          scale.tile,
        )}
      >
        <span className="flex h-full w-full items-center justify-center rounded-[inherit] bg-[#06110e]">
          <svg viewBox="0 0 24 24" fill="none" className={scale.glyph} aria-hidden="true">
            <defs>
              <linearGradient id={gradientId} x1="6" y1="4" x2="19" y2="20" gradientUnits="userSpaceOnUse">
                <stop stopColor="#d1fae5" />
                <stop offset="0.6" stopColor="#34d399" />
                <stop offset="1" stopColor="#2dd4bf" />
              </linearGradient>
            </defs>
            <path
              d="M6.5 19V5h11.2v4.1h-6.3v2.4h5.5v3.9h-5.5V19H6.5Z"
              fill={`url(#${gradientId})`}
            />
            <circle cx="18.3" cy="17.4" r="2.1" fill={`url(#${gradientId})`} />
          </svg>
        </span>
      </span>
      {withText ? (
        <span className={cx('font-display font-bold text-white', scale.text)}>FINOVA</span>
      ) : null}
    </span>
  )
}
