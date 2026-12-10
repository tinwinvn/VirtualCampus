import { Link } from 'react-router'
import logoMark from '@/assets/logo-due-mark.png'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/utils/cn'

/**
 * University logo lock-up: the official DUE shield + the university name.
 * `logo-due-mark.png` is the shield cropped from Logo_due.png and scaled for the web.
 */
export function Logo({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  const { t } = useLanguage()
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label={`${t.meta.universityName} – ${t.nav.home}`}>
      <img src={logoMark} alt="" width={150} height={200} className={cn('w-auto shrink-0', compact ? 'h-10' : 'h-12')} />
      <span className={cn('flex flex-col leading-tight', compact && 'max-sm:hidden')}>
        <span className={cn('text-[0.7rem] font-medium tracking-wide uppercase', onDark ? 'text-white/75' : 'text-muted')}>{t.meta.universityParent}</span>
        <span className={cn('text-sm font-bold', onDark ? 'text-white' : 'text-primary')}>{t.meta.universityName}</span>
      </span>
    </Link>
  )
}
