import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cn } from '@/utils/cn'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name — required because the button only shows an icon. */
  label: string
  children: ReactNode
  tone?: 'light' | 'dark' | 'plain'
  size?: 'sm' | 'md'
  active?: boolean
  ref?: Ref<HTMLButtonElement>
}

/** Icon-only button with a 44 px touch target and a tooltip via `title`. */
export function IconButton({ label, children, tone = 'light', size = 'md', active, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40',
        size === 'md' ? 'size-11' : 'size-9',
        tone === 'light' && 'bg-white text-ink shadow-soft hover:bg-primary-50 hover:text-primary active:bg-primary-100',
        tone === 'dark' && 'bg-slate-900/70 text-white backdrop-blur hover:bg-slate-900/90 active:bg-black',
        tone === 'plain' && 'text-muted hover:bg-surface hover:text-ink active:bg-primary-50',
        active && 'bg-primary! text-white!',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
