import { Link } from 'react-router'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/utils/cn'

/**
 * University logo lock-up.
 * Replace the inline mark with the official logo file (e.g. src/assets/logo-due.svg) when available.
 */
export function Logo({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  const { t } = useLanguage()
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label={`${t.meta.universityName} – ${t.nav.home}`}>
      <svg viewBox="0 0 64 64" className={cn('shrink-0', compact ? 'size-9' : 'size-10')} aria-hidden>
        <rect width="64" height="64" rx="14" fill={onDark ? '#ffffff' : '#17365D'} />
        <path d="M14 42V22l18-8 18 8v20" fill="none" stroke={onDark ? '#17365D' : '#ffffff'} strokeWidth="4" strokeLinejoin="round" />
        <path d="M24 46V32h16v14" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinejoin="round" />
      </svg>
      <span className={cn('flex flex-col leading-tight', compact && 'max-sm:hidden')}>
        <span className={cn('text-[0.7rem] font-medium tracking-wide uppercase', onDark ? 'text-white/75' : 'text-muted')}>{t.meta.universityParent}</span>
        <span className={cn('text-sm font-bold', onDark ? 'text-white' : 'text-primary')}>{t.meta.universityName}</span>
      </span>
    </Link>
  )
}
