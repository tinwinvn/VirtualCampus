import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'light' | 'onDark'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none transition-[background-color,color,border-color,box-shadow] duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45'

const variants: Record<Variant, string> = {
  primary: 'bg-accent-strong text-white shadow-sm hover:bg-accent-strong-hover active:bg-primary',
  secondary: 'bg-primary text-white shadow-sm hover:bg-primary-hover active:bg-ink',
  outline: 'border border-line bg-white text-ink hover:border-primary hover:text-primary active:bg-primary-50',
  ghost: 'text-ink hover:bg-surface active:bg-primary-50',
  light: 'bg-white text-primary shadow-sm hover:bg-primary-50 active:bg-primary-100',
  onDark: 'border border-white/70 text-white hover:bg-white/15 active:bg-white/25',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-[0.95rem] tracking-wide',
}

export function buttonClasses(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}

interface CommonProps {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  type = 'button',
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  )
}

export function ButtonLink({ variant, size, icon, iconRight, className, children, ...rest }: CommonProps & LinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  )
}
