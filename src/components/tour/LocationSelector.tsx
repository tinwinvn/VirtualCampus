import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CategoryIcon } from '@/components/location/CategoryIcon'
import { MediaBadge } from '@/components/ui/Badge'
import { IconButton } from '@/components/ui/IconButton'
import { useLanguage } from '@/hooks/useLanguage'
import type { Category, Location } from '@/types/location'
import { cn } from '@/utils/cn'
import { matchesQuery } from '@/utils/search'

interface LocationSelectorProps {
  locations: Location[]
  categories: Category[]
  currentId: string
  onSelect: (id: string) => void
  onClose: () => void
  className?: string
}

/** Collapsible list of tour locations, grouped by category, with 360°/photo badges. */
export function LocationSelector({ locations, categories, currentId, onSelect, onClose, className }: LocationSelectorProps) {
  const { t, l } = useLanguage()
  const [query, setQuery] = useState('')
  const currentRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' })
  }, [currentId])

  const groups = useMemo(() => {
    const filtered = locations.filter((loc) => matchesQuery(loc, query, l))
    return categories
      .map((c) => ({ category: c, items: filtered.filter((loc) => loc.category === c.id) }))
      .filter((g) => g.items.length > 0)
  }, [locations, categories, query, l])

  return (
    <nav aria-label={t.tour.locationList} className={cn('flex h-full flex-col bg-white', className)}>
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2">
        <h2 className="text-base font-bold text-primary">{t.tour.locationList}</h2>
        <IconButton label={t.tour.hideList} tone="plain" size="sm" onClick={onClose}>
          <X className="size-5" />
        </IconButton>
      </div>
      <div className="px-4 pb-3">
        <label className="flex h-11 items-center gap-2 rounded-full bg-surface px-3.5 ring-1 ring-line focus-within:ring-2 focus-within:ring-secondary">
          <Search className="size-4 text-muted" aria-hidden />
          <span className="sr-only">{t.tour.searchLocations}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.tour.searchLocations}
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
          />
        </label>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
        {groups.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">{t.tour.noResults}</p>}
        {groups.map(({ category, items }) => (
          <section key={category.id} className="mb-2">
            <h3 className="flex items-center gap-2 px-3 pt-3 pb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
              <span className="size-2 rounded-full" style={{ background: category.color }} aria-hidden />
              {l(category.name)}
            </h3>
            <ul>
              {items.map((loc) => {
                const current = loc.id === currentId
                return (
                  <li key={loc.id}>
                    <button
                      ref={current ? currentRef : undefined}
                      type="button"
                      onClick={() => onSelect(loc.id)}
                      aria-current={current ? 'location' : undefined}
                      className={cn(
                        'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors duration-150',
                        current ? 'bg-primary text-white' : 'text-ink hover:bg-surface',
                      )}
                    >
                      <span
                        className={cn('grid size-7 shrink-0 place-items-center rounded-full', current ? 'bg-white/20' : 'text-white')}
                        style={current ? undefined : { background: category.color }}
                        aria-hidden
                      >
                        <CategoryIcon category={loc.category} className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{l(loc.name)}</span>
                      <MediaBadge panorama={!!loc.panoramaAsset} onDark={current} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  )
}
