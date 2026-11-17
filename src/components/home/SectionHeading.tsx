import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export function SectionHeading({
  eyebrow,
  title,
  action,
  className,
  id,
}: {
  eyebrow: string
  title: string
  action?: ReactNode
  className?: string
  id?: string
}) {
  return (
    <div className={cn('mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between', className)}>
      <div className="space-y-2">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="text-2xl font-bold tracking-tight text-primary text-balance sm:text-3xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}
