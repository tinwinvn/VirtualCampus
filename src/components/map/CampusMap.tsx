import { Maximize2, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { useLanguage } from '@/hooks/useLanguage'
import { usePanZoom } from '@/hooks/usePanZoom'
import { MAP_VIEWBOX } from '@/services/data/mapLayout'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'
import { shapeCenter, type Point } from '@/utils/geometry'
import { CampusMapSvg } from './CampusMapSvg'

interface CampusMapProps {
  locations: Location[]
  selectedId: string | null
  onSelect: (location: Location) => void
  isActive?: (location: Location) => boolean
  /** Increment to programmatically centre on the selected location (e.g. after a search). */
  focusToken?: number
  /** Drawn on top of the map (inside the pan/zoom transform), e.g. a navigation route. */
  overlay?: ReactNode
  /** Keeps this point centred whenever it changes (e.g. the user's live position). */
  followPoint?: Point | null
  className?: string
  /** Extra classes for the zoom control stack (e.g. shift it beside an open drawer). */
  controlsClassName?: string
}

const VB = `${MAP_VIEWBOX.x} ${MAP_VIEWBOX.y} ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`

/** Interactive campus map: pan, zoom, pinch, keyboard, selection. */
export function CampusMap({ locations, selectedId, onSelect, isActive, focusToken = 0, overlay, followPoint, className, controlsClassName }: CampusMapProps) {
  const { t } = useLanguage()
  const svgRef = useRef<SVGSVGElement>(null)
  const pz = usePanZoom(svgRef, { viewBox: MAP_VIEWBOX, minZoom: 1, maxZoom: 5 })
  const { focus } = pz

  useEffect(() => {
    if (!focusToken || !selectedId) return
    const loc = locations.find((l) => l.id === selectedId)
    if (loc) focus(shapeCenter(loc.mapShape), 2.2)
    // Only react to explicit focus requests.
  }, [focusToken])

  const followX = followPoint?.x
  const followY = followPoint?.y
  useEffect(() => {
    if (followX === undefined || followY === undefined) return
    focus({ x: followX, y: followY }, 2.2)
  }, [followX, followY, focus])

  const handleSelect = (loc: Location) => {
    if (pz.consumeDrag()) return
    onSelect(loc)
  }

  return (
    <div className={cn('relative size-full overflow-hidden bg-primary-100', className)}>
      <svg
        ref={svgRef}
        viewBox={VB}
        preserveAspectRatio="xMidYMid meet"
        className="size-full touch-none select-none focus-visible:outline-none"
        role="group"
        aria-label={t.map.mapLabel}
        tabIndex={0}
        onKeyDown={pz.onKeyDown}
        {...pz.handlers}
      >
        <g
          style={{
            transform: `translate(${pz.state.x}px, ${pz.state.y}px) scale(${pz.state.k})`,
            transformOrigin: '0 0',
            transition: pz.animating ? 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
        >
          <CampusMapSvg locations={locations} selectedId={selectedId} onSelect={handleSelect} isActive={isActive}>
            {overlay}
          </CampusMapSvg>
        </g>
      </svg>

      {/* Zoom controls */}
      <div className={cn('absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-2 transition-[right] duration-300 md:right-6 lg:bottom-6', controlsClassName)}>
        <div className="flex flex-col overflow-hidden rounded-full bg-white shadow-panel">
          <IconButton label={t.map.zoomIn} tone="plain" onClick={pz.zoomIn} disabled={!pz.canZoomIn}>
            <Plus className="size-5" />
          </IconButton>
          <span className="mx-2 h-px bg-line" aria-hidden />
          <IconButton label={t.map.zoomOut} tone="plain" onClick={pz.zoomOut} disabled={!pz.canZoomOut}>
            <Minus className="size-5" />
          </IconButton>
        </div>
        <IconButton label={t.map.reset} onClick={pz.reset} className="shadow-panel" disabled={!pz.canZoomOut && pz.state.x === 0 && pz.state.y === 0}>
          <Maximize2 className="size-5" />
        </IconButton>
      </div>
    </div>
  )
}
