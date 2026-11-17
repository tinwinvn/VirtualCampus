import { MAP_VIEWBOX } from '@/services/data/mapLayout'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'
import { CampusMapSvg } from './CampusMapSvg'

interface MiniMapProps {
  locations: Location[]
  currentId?: string | null
  onSelect?: (location: Location) => void
  showLabels?: boolean
  className?: string
  label: string
}

const VB = `${MAP_VIEWBOX.x} ${MAP_VIEWBOX.y} ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`

/** Static, compact rendering of the campus map (tour orientation, home preview). */
export function MiniMap({ locations, currentId, onSelect, showLabels = false, className, label }: MiniMapProps) {
  return (
    <svg viewBox={VB} preserveAspectRatio="xMidYMid meet" className={cn('block', className)} role="group" aria-label={label}>
      <CampusMapSvg
        locations={locations}
        selectedId={currentId}
        onSelect={onSelect}
        showLabels={showLabels}
        showStreetLabels={showLabels}
        showRoutes={showLabels}
      />
    </svg>
  )
}
