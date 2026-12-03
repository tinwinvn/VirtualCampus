import { Search, X } from 'lucide-react'
import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { CategoryIcon } from '@/components/location/CategoryIcon'
import { MediaBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/hooks/useLanguage'
import { CATEGORY_BY_ID } from '@/services/data/categories'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'
import { findRoom, matchesQuery } from '@/utils/search'

interface MapSearchProps {
  locations: Location[]
  onPick: (location: Location, room?: string) => void
  className?: string
}

/** Accessible combobox for finding a location on the map. */
export function MapSearch({ locations, onPick, className }: MapSearchProps) {
  const { t, l } = useLanguage()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()

  const results = useMemo(() => (query.trim() ? locations.filter((loc) => matchesQuery(loc, query, l)).slice(0, 8) : []), [query, locations, l])

  const pick = (loc: Location) => {
    onPick(loc, findRoom(loc, query)?.code)
    setQuery('')
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      pick(results[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const expanded = open && query.trim().length > 0

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={`${listId}-input`} className="sr-only">
        {t.map.searchLabel}
      </label>
      <div className="flex h-12 items-center gap-2 rounded-full bg-white pr-1.5 pl-4 shadow-panel ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-secondary">
        <Search className="size-5 shrink-0 text-muted" aria-hidden />
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && results[active] ? `${listId}-${results[active].id}` : undefined}
          autoComplete="off"
          value={query}
          placeholder={t.map.search}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t.common.close}
            className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {expanded && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-auto rounded-2xl bg-white p-1.5 shadow-panel ring-1 ring-black/5 scrollbar-thin"
        >
          {results.length === 0 && <li className="px-3 py-3 text-sm text-muted">{t.map.noResults}</li>}
          {results.map((loc, i) => (
            <li
              key={loc.id}
              id={`${listId}-${loc.id}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(loc)}
              onMouseEnter={() => setActive(i)}
              className={cn('flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5', i === active && 'bg-primary-50')}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full text-white" style={{ background: CATEGORY_BY_ID[loc.category].color }}>
                <CategoryIcon category={loc.category} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{[findRoom(loc, query)?.code, l(loc.name)].filter(Boolean).join(' · ')}</span>
                <span className="block truncate text-xs text-muted">{l(CATEGORY_BY_ID[loc.category].name)}</span>
              </span>
              <MediaBadge panorama={!!loc.panoramaAsset} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
