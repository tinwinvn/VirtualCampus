import { memo, type KeyboardEvent, type ReactNode } from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import { CATEGORY_BY_ID } from '@/services/data/categories'
import { MAP_LAYOUT } from '@/services/data/mapLayout'
import type { Location } from '@/types/location'
import { shapeCenter } from '@/utils/geometry'
import { CATEGORY_ICONS } from '@/components/location/CategoryIcon'

export interface CampusMapSvgProps {
  locations: Location[]
  selectedId?: string | null
  /** Locations failing this predicate are dimmed and not interactive. */
  isActive?: (location: Location) => boolean
  onSelect?: (location: Location) => void
  showLabels?: boolean
  showStreetLabels?: boolean
  showRoutes?: boolean
  /** Rendered on top of everything (inside the same transform). */
  children?: ReactNode
}

/**
 * Pure drawing of the campus site plan. Rendered inside an <svg> provided
 * by the caller (interactive map, mini map, home preview).
 */
export const CampusMapSvg = memo(function CampusMapSvg({
  locations,
  selectedId,
  isActive = () => true,
  onSelect,
  showLabels = true,
  showStreetLabels = true,
  showRoutes = true,
  children,
}: CampusMapSvgProps) {
  const { l } = useLanguage()
  const L = MAP_LAYOUT
  // Areas first, sub-locations (with parentId) on top, point markers last.
  const areas = locations.filter((x) => x.mapShape.kind !== 'point' && !x.parentId)
  const subAreas = locations.filter((x) => x.mapShape.kind !== 'point' && x.parentId)
  const points = locations.filter((x) => x.mapShape.kind === 'point')

  return (
    <g>
      <defs>
        <pattern id="map-grass" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#3f8f4f" />
          <path d="M0 12 L12 0" stroke="#4fa35f" strokeWidth="2" />
        </pattern>
        <marker id="arrow-orange" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#EA580C" />
        </marker>
        <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#16A34A" />
        </marker>
        <filter id="map-shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Base layers */}
      <rect {...rectProps(L.campus)} fill="var(--color-map-ground)" />
      {L.outside.map((r, i) => (
        <rect key={i} {...rectProps(r)} fill="var(--color-map-outside)" />
      ))}
      <rect {...rectProps(L.pavement)} fill="#e2e8f0" />
      {L.roads.map((r, i) => (
        <rect key={i} {...rectProps(r)} fill="var(--color-map-road)" />
      ))}
      <line x1={L.roads[3].x} x2={L.roads[3].x + L.roads[3].w} y1={1001} y2={1001} stroke="#eab308" strokeWidth="2" strokeDasharray="18 12" opacity="0.8" />
      {L.walkways.map((r, i) => (
        <rect key={i} {...rectProps(r)} fill="#ffffff" stroke="#cbd5e1" />
      ))}

      {showStreetLabels &&
        L.streetLabels.map((s, i) => (
          <text key={i} x={s.x} y={s.y} textAnchor={s.anchor} dominantBaseline="middle" fill="#ffffff" fontSize="12" fontWeight="700" style={{ pointerEvents: 'none' }}>
            {l(s.text)}
          </text>
        ))}

      {showRoutes && (
        <g fill="none" strokeWidth="3" strokeDasharray="8 5" strokeLinejoin="round" style={{ pointerEvents: 'none' }}>
          {L.routes.entry.map((d) => (
            <path key={d} d={d} stroke="#EA580C" markerEnd="url(#arrow-orange)" />
          ))}
          {L.routes.exit.map((d) => (
            <path key={d} d={d} stroke="#16A34A" markerEnd="url(#arrow-green)" />
          ))}
        </g>
      )}

      {[...areas, ...subAreas].map((loc) => (
        <MapArea
          key={loc.id}
          location={loc}
          label={l(loc.shortName ?? loc.name)}
          fullName={l(loc.name)}
          selected={selectedId === loc.id}
          active={isActive(loc)}
          showLabel={showLabels}
          onSelect={onSelect}
        />
      ))}
      {points.map((loc) => (
        <MapPoint
          key={loc.id}
          location={loc}
          label={l(loc.shortName ?? loc.name)}
          fullName={l(loc.name)}
          selected={selectedId === loc.id}
          active={isActive(loc)}
          showLabel={showLabels}
          onSelect={onSelect}
        />
      ))}
      {children}
    </g>
  )
})

function rectProps(r: { x: number; y: number; w: number; h: number }) {
  return { x: r.x, y: r.y, width: r.w, height: r.h }
}

interface ShapeProps {
  location: Location
  label: string
  fullName: string
  selected: boolean
  active: boolean
  showLabel: boolean
  onSelect?: (location: Location) => void
}

function interactiveProps({ location, fullName, selected, active, onSelect }: ShapeProps) {
  const interactive = !!onSelect && active
  return {
    className: 'map-shape',
    'data-selected': selected,
    'data-interactive': interactive,
    role: interactive ? 'button' : undefined,
    tabIndex: interactive ? 0 : undefined,
    'aria-label': interactive ? fullName : undefined,
    'aria-pressed': interactive ? selected : undefined,
    opacity: active ? 1 : 0.22,
    style: { cursor: interactive ? 'pointer' : 'default', pointerEvents: active ? 'auto' : 'none' } as const,
    onClick: interactive ? () => onSelect?.(location) : undefined,
    onKeyDown: interactive
      ? (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect?.(location)
          }
        }
      : undefined,
  }
}

function MapArea(props: ShapeProps) {
  const { location, label, fullName, showLabel } = props
  const shape = location.mapShape
  const color = location.category === 'sports' && location.id === 'san-bong-da' ? 'url(#map-grass)' : CATEGORY_BY_ID[location.category].color
  const c = shapeCenter(shape)
  const lx = location.mapLabel?.x ?? c.x
  const ly = location.mapLabel?.y ?? c.y
  const fs = location.mapLabel?.fontSize ?? 16
  const rotate = location.mapLabel?.rotate

  const body =
    shape.kind === 'rect' ? (
      <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.r ?? 0} />
    ) : shape.kind === 'polygon' ? (
      <polygon points={shape.points.map((p) => p.join(',')).join(' ')} />
    ) : null

  return (
    <g {...interactiveProps(props)}>
      <title>{fullName}</title>
      {/* Selection halo */}
      <g className="map-shape__halo" fill="none" stroke="#93c5fd" strokeWidth="16" strokeLinejoin="round" opacity="0">
        {body}
      </g>
      <g className="map-shape__body" fill={color} stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" filter="url(#map-shadow)">
        {body}
      </g>
      {showLabel && (
        <text
          x={lx}
          y={ly}
          transform={rotate ? `rotate(${rotate} ${lx} ${ly})` : undefined}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffffff"
          fontSize={fs}
          fontWeight={700}
          style={{ pointerEvents: 'none', paintOrder: 'stroke' }}
          stroke="rgba(15,23,42,0.25)"
          strokeWidth={2}
        >
          {label}
        </text>
      )}
    </g>
  )
}

function MapPoint(props: ShapeProps) {
  const { location, label, fullName, selected, showLabel } = props
  if (location.mapShape.kind !== 'point') return null
  const { x, y } = location.mapShape
  const color = CATEGORY_BY_ID[location.category].color
  const Icon = CATEGORY_ICONS[location.category]
  const north = y < MAP_LAYOUT.campus.y
  const onRoad = north || y > MAP_LAYOUT.pavement.y
  return (
    <g {...interactiveProps(props)}>
      <title>{fullName}</title>
      {selected && <circle cx={x} cy={y} r={22} fill="#2563EB" className="map-pulse" />}
      {/* Generous invisible hit area (≥ 44 px at overview zoom) */}
      <circle cx={x} cy={y} r={26} fill="transparent" />
      <g className="map-shape__body" fill={selected ? '#2563EB' : color} stroke="#ffffff" strokeWidth="3" filter="url(#map-shadow)">
        <circle cx={x} cy={y} r={17} />
      </g>
      <Icon x={x - 9} y={y - 9} width={18} height={18} color="#ffffff" strokeWidth={2.4} aria-hidden />
      {showLabel && (
        <g style={{ pointerEvents: 'none' }}>
          <text
            x={x}
            y={y + (north ? -30 : 34)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={13}
            fontWeight={700}
            fill={onRoad ? '#ffffff' : '#0f172a'}
            stroke={onRoad ? '#17365D' : '#ffffff'}
            strokeWidth={4}
            style={{ paintOrder: 'stroke' }}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  )
}
