import { AlertTriangle, ImageOff, MapPinOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export function Spinner({ label, className, onDark = false }: { label?: string; className?: string; onDark?: boolean }) {
  return (
    <div role="status" aria-live="polite" className={cn('flex flex-col items-center gap-3', className)}>
      <span
        className={cn(
          'size-10 animate-spin rounded-full border-[3px]',
          onDark ? 'border-white/25 border-t-white' : 'border-primary-100 border-t-secondary',
        )}
        aria-hidden
      />
      {label && <span className={cn('text-sm font-medium', onDark ? 'text-white' : 'text-muted')}>{label}</span>}
    </div>
  )
}

const ICONS = { error: AlertTriangle, image: ImageOff, location: MapPinOff }

/** Empty / error state with an optional action. */
export function EmptyState({
  title,
  body,
  action,
  icon = 'error',
  onDark = false,
  className,
}: {
  title: string
  body?: string
  action?: ReactNode
  icon?: keyof typeof ICONS
  onDark?: boolean
  className?: string
}) {
  const Icon = ICONS[icon]
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 p-6 text-center', className)}>
      <span className={cn('grid size-14 place-items-center rounded-full', onDark ? 'bg-white/10 text-white' : 'bg-surface text-muted')}>
        <Icon className="size-7" aria-hidden />
      </span>
      <p className={cn('text-base font-semibold', onDark ? 'text-white' : 'text-ink')}>{title}</p>
      {body && <p className={cn('max-w-sm text-sm', onDark ? 'text-white/80' : 'text-muted')}>{body}</p>}
      {action}
    </div>
  )
}
