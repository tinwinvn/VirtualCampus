import { Camera, Rotate3d } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import { CATEGORY_BY_ID } from '@/services/data/categories'
import type { CategoryId } from '@/types/location'
import { cn } from '@/utils/cn'
import { CategoryIcon } from '@/components/location/CategoryIcon'

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs leading-none font-semibold', className)}>
      {children}
    </span>
  )
}

/** Distinguishes 360° panoramas from regular photographs everywhere in the UI. */
export function MediaBadge({
  panorama,
  long = false,
  onDark = false,
  className,
}: {
  panorama: boolean
  long?: boolean
  onDark?: boolean
  className?: string
}) {
  const { t } = useLanguage()
  const label = panorama ? (long ? t.common.panoramaLong : t.common.panorama) : long ? t.common.photoLong : t.common.photo
  return (
    <Badge
      className={cn(
        panorama
          ? onDark
            ? 'bg-secondary text-white'
            : 'bg-secondary-50 text-secondary ring-1 ring-secondary/25'
          : onDark
            ? 'bg-white/90 text-ink'
            : 'bg-slate-100 text-muted ring-1 ring-slate-300/60',
        className,
      )}
    >
      {panorama ? <Rotate3d className="size-3.5" aria-hidden /> : <Camera className="size-3.5" aria-hidden />}
      {label}
    </Badge>
  )
}

export function CategoryBadge({ category, className }: { category: CategoryId; className?: string }) {
  const { l } = useLanguage()
  const cat = CATEGORY_BY_ID[category]
  return (
    <Badge className={cn('bg-surface text-ink ring-1 ring-line', className)}>
      <span className="grid size-4 place-items-center rounded-full text-white" style={{ background: cat.color }} aria-hidden>
        <CategoryIcon category={category} className="size-2.5" />
      </span>
      {l(cat.name)}
    </Badge>
  )
}
