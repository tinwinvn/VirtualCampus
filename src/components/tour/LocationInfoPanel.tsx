import { ArrowUpRight, ChevronDown, Info, Map as MapIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { CategoryBadge, MediaBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { format } from '@/i18n'
import { useLanguage } from '@/hooks/useLanguage'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'

interface LocationInfoPanelProps {
  location: Location
  connections: Location[]
  onNavigate: (id: string) => void
  onShowDetails: () => void
  defaultCollapsed?: boolean
  className?: string
}

/**
 * Floating information card for the current tour location.
 * The "continue to" buttons are the keyboard-accessible equivalent of panorama hotspots.
 */
export function LocationInfoPanel({ location, connections, onNavigate, onShowDetails, defaultCollapsed = false, className }: LocationInfoPanelProps) {
  const { t, l } = useLanguage()
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  return (
    <section
      aria-label={l(location.name)}
      className={cn('glass overflow-hidden rounded-[var(--radius-panel)] shadow-panel', className)}
    >
      <div className="flex items-start gap-3 p-4 pb-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <CategoryBadge category={location.category} />
            <MediaBadge panorama={!!location.panoramaAsset} />
          </div>
          <h1 className="text-lg leading-snug font-bold text-primary md:text-xl">{l(location.name)}</h1>
        </div>
        <IconButton
          label={collapsed ? t.tour.expandPanel : t.tour.collapsePanel}
          tone="plain"
          size="sm"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
        >
          <ChevronDown className={cn('size-5 transition-transform duration-200', !collapsed && 'rotate-180')} />
        </IconButton>
      </div>

      {!collapsed && (
        <div className="animate-fade-in space-y-4 px-4 pb-4">
          <p className="line-clamp-3 text-sm leading-relaxed text-ink">{l(location.description)}</p>

          <div>
            <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{t.tour.nearby}</h2>
            {connections.length === 0 ? (
              <p className="text-sm text-muted">{t.tour.noNearby}</p>
            ) : (
              <ul className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5">
                {connections.map((c) => (
                  <li key={c.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(c.id)}
                      aria-label={format(t.tour.goTo, { name: l(c.name) })}
                      className="flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:bg-primary hover:text-white hover:ring-primary"
                    >
                      {l(c.shortName ?? c.name)}
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onShowDetails} icon={<Info className="size-4" aria-hidden />} className="flex-1">
              {t.common.viewDetails}
            </Button>
            <Link
              to={`/map?loc=${location.id}`}
              className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
            >
              <MapIcon className="size-4" aria-hidden />
              {t.common.viewOnMap}
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
