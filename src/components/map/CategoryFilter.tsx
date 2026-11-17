import { CategoryIcon } from '@/components/location/CategoryIcon'
import { useLanguage } from '@/hooks/useLanguage'
import type { Category, CategoryId } from '@/types/location'
import { cn } from '@/utils/cn'

interface CategoryFilterProps {
  categories: Category[]
  value: CategoryId | null
  onChange: (value: CategoryId | null) => void
  /** Only show categories that have at least one location. */
  counts: Partial<Record<CategoryId, number>>
  className?: string
}

/** Horizontal, scrollable chip group. Doubles as the map legend. */
export function CategoryFilter({ categories, value, onChange, counts, className }: CategoryFilterProps) {
  const { t, l } = useLanguage()
  const visible = categories.filter((c) => (counts[c.id] ?? 0) > 0)

  const chip = 'flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-medium shadow-soft ring-1 transition-colors duration-200'

  return (
    <div role="radiogroup" aria-label={t.map.filterLabel} className={cn('no-scrollbar flex gap-2 overflow-x-auto py-1', className)}>
      <button
        type="button"
        role="radio"
        aria-checked={value === null}
        onClick={() => onChange(null)}
        className={cn(chip, value === null ? 'bg-primary text-white ring-primary' : 'bg-white text-ink ring-black/5 hover:bg-primary-50')}
      >
        {t.map.allCategories}
      </button>
      {visible.map((c) => {
        const selected = value === c.id
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? null : c.id)}
            className={cn(chip, selected ? 'bg-primary text-white ring-primary' : 'bg-white text-ink ring-black/5 hover:bg-primary-50')}
          >
            <span className="grid size-5 place-items-center rounded-full text-white" style={{ background: c.color }} aria-hidden>
              <CategoryIcon category={c.id} className="size-3" />
            </span>
            {l(c.name)}
            <span className={cn('text-xs', selected ? 'text-white/80' : 'text-muted')}>{counts[c.id]}</span>
          </button>
        )
      })}
    </div>
  )
}
