import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { CategoryBadge, MediaBadge } from '@/components/ui/Badge'
import { SmartImage } from '@/components/ui/SmartImage'
import { useLanguage } from '@/hooks/useLanguage'
import { useMedia } from '@/hooks/useMedia'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'

/** Card used for featured locations; the whole card links to the tour. */
export function LocationCard({ location, className }: { location: Location; className?: string }) {
  const { t, l } = useLanguage()
  const { photo } = useMedia()
  const name = l(location.name)

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-white shadow-soft ring-1 ring-line transition-shadow duration-300 hover:shadow-panel',
        className,
      )}
    >
      <div className="relative">
        <SmartImage
          src={photo(location.thumbnail, location, { width: 960, height: 640, minimal: true })}
          alt={name}
          wrapperClassName="aspect-[3/2]"
          className="transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <MediaBadge panorama={!!location.panoramaAsset} onDark className="absolute top-3 right-3 shadow-sm" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <CategoryBadge category={location.category} className="self-start" />
        <h3 className="text-lg leading-snug font-bold text-primary">
          <Link to={`/tour/${location.id}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-secondary">
            {name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{l(location.description)}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-semibold text-secondary">
          {t.common.startTour}
          <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </span>
      </div>
    </article>
  )
}
