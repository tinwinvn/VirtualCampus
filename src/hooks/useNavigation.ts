import { useCallback, useMemo, useState } from 'react'
import { GEO_ANCHORS, GEO_CALIBRATED, NAV_EDGES, NAV_ENTRANCES, NAV_NODES } from '@/services/data/navGraph'
import type { Point } from '@/utils/geometry'
import { createProjector } from '@/utils/geo'
import { buildGraph, polylineLength, routeFromPoint, snapToGraph, snapToPolyline } from '@/utils/routing'
import { useGeolocation, type GeoError, type GeoFix } from './useGeolocation'

/** Origin value meaning "follow my device" (otherwise a location id). */
export const GPS_ORIGIN = 'gps'

/** Further than this from the route → compute a new one. */
const OFF_ROUTE_M = 25
/** Closer than this to the destination → arrived. */
const ARRIVE_M = 10
/** Further than this from every path → the user is not on campus. */
const OUTSIDE_M = 60
/** Fixes less accurate than this (typical indoors) are not trusted for routing. */
const WEAK_ACCURACY_M = 80
const WALK_SPEED_MPS = 1.3

const GRAPH = buildGraph(NAV_NODES, NAV_EDGES)
const PROJECTOR = createProjector(GEO_ANCHORS)
const FALLBACK_M_PER_UNIT = 0.3

const OFFSET_KEY = 'vc-geo-offset'

function readOffset(): Point | null {
  try {
    const v = JSON.parse(localStorage.getItem(OFFSET_KEY) ?? 'null') as Point | null
    return v && Number.isFinite(v.x) && Number.isFinite(v.y) ? v : null
  } catch {
    return null
  }
}

export type NavStatus = 'idle' | 'same' | 'locating' | 'weak' | 'active' | 'arrived' | 'outside' | 'error' | 'noRoute'

export interface NavigationState {
  status: NavStatus
  /** Part of the route still ahead (shrinks as the user walks). */
  route: Point[] | null
  remainingM: number
  etaMin: number
  /** Live device position on the map, when following GPS. */
  userPoint: Point | null
  /** Accuracy radius in map units. */
  accuracyUnits: number
  accuracyM: number
  originPoint: Point | null
  destPoint: Point | null
  geoError: GeoError | null
  /** Raw device fix and how far it lands from the nearest path, for diagnostics. */
  fix: GeoFix | null
  offPathM: number | null
  calibrated: boolean
  /** True when the user aligned GPS to the map by hand ("I am standing at…"). */
  hasOffset: boolean
  /** Declare that the device is currently at this location's entrance. */
  calibrateAt: (locationId: string) => void
  resetOffset: () => void
}

/**
 * Computes the walking route and keeps it up to date.
 * - origin = location id → fixed route (preview).
 * - origin = GPS_ORIGIN → every GPS fix trims the route; leaving it reroutes.
 */
export function useNavigation(origin: string | null, destinationId: string | null): NavigationState {
  const live = origin === GPS_ORIGIN && !!destinationId
  const { fix, error: geoError } = useGeolocation(live)
  const mpu = PROJECTOR?.metersPerUnit ?? FALLBACK_M_PER_UNIT

  const destNode = destinationId ? NAV_ENTRANCES[destinationId] : undefined
  const destPoint = destNode ? (GRAPH.nodes.get(destNode) ?? null) : null

  const [offset, setOffset] = useState<Point | null>(readOffset)
  const rawPoint = useMemo(() => (fix && PROJECTOR ? PROJECTOR.toMap(fix.lat, fix.lng) : null), [fix])
  const userPoint = useMemo(() => (rawPoint ? (offset ? { x: rawPoint.x + offset.x, y: rawPoint.y + offset.y } : rawPoint) : null), [rawPoint, offset])

  const saveOffset = useCallback((next: Point | null) => {
    setOffset(next)
    try {
      if (next) localStorage.setItem(OFFSET_KEY, JSON.stringify(next))
      else localStorage.removeItem(OFFSET_KEY)
    } catch {
      /* storage unavailable: keep the offset for this session only */
    }
  }, [])
  const calibrateAt = useCallback(
    (locationId: string) => {
      const node = NAV_ENTRANCES[locationId]
      const target = node ? GRAPH.nodes.get(node) : undefined
      if (target && rawPoint) saveOffset({ x: target.x - rawPoint.x, y: target.y - rawPoint.y })
    },
    [rawPoint, saveOffset],
  )
  const resetOffset = useCallback(() => saveOffset(null), [saveOffset])
  const offPathM = useMemo(() => {
    if (!userPoint) return null
    const snap = snapToGraph(GRAPH, userPoint)
    return snap ? Math.round(snap.distance * mpu) : null
  }, [userPoint, mpu])
  const weak = !!fix && fix.accuracy > WEAK_ACCURACY_M
  // Allow for the fix's own error before declaring the user off campus.
  const outside = !weak && offPathM !== null && offPathM > OUTSIDE_M + (fix?.accuracy ?? 0)

  // Fixed route between two chosen locations.
  const staticRoute = useMemo(() => {
    if (live || !origin || !destNode || origin === destinationId) return null
    const originNode = NAV_ENTRANCES[origin]
    const from = originNode ? GRAPH.nodes.get(originNode) : undefined
    return from ? routeFromPoint(GRAPH, from, destNode) : null
  }, [live, origin, destNode, destinationId])

  // Live route: trimmed on each fix, rebuilt when the user leaves it.
  // Updated while rendering (React's "derive state from props" pattern) so each
  // GPS fix produces exactly one route update, with no extra effect pass.
  const [track, setTrack] = useState<{ user: Point | null; dest?: string; route: Point[] | null }>({ user: null, route: null })
  if (track.user !== userPoint || track.dest !== destNode || (!live && track.route)) {
    let next: Point[] | null = live && track.dest === destNode ? track.route : null
    if (live && userPoint && destNode && !outside && !weak) {
      const snap = next ? snapToPolyline(next, userPoint) : null
      next = snap && snap.distance * mpu <= OFF_ROUTE_M ? snap.remaining : routeFromPoint(GRAPH, userPoint, destNode)
    }
    setTrack({ user: userPoint, dest: destNode, route: next })
  }
  const liveRoute = track.route

  const route = live ? (outside || weak ? null : liveRoute) : staticRoute
  const remainingM = route ? Math.round(polylineLength(route) * mpu) : 0
  const etaMin = Math.max(1, Math.ceil(remainingM / WALK_SPEED_MPS / 60))
  const arrived = live && !!route && remainingM <= ARRIVE_M

  let status: NavStatus
  if (!origin || !destinationId) status = 'idle'
  else if (origin === destinationId) status = 'same'
  else if (!live) status = route ? 'active' : 'noRoute'
  else if (geoError || !PROJECTOR) status = 'error'
  else if (!fix) status = 'locating'
  else if (weak) status = 'weak'
  else if (outside) status = 'outside'
  else if (arrived) status = 'arrived'
  else status = route ? 'active' : 'noRoute'

  const originNode = origin && origin !== GPS_ORIGIN ? NAV_ENTRANCES[origin] : undefined

  return {
    status,
    route,
    remainingM,
    etaMin,
    userPoint: live ? userPoint : null,
    accuracyUnits: fix ? fix.accuracy / mpu : 0,
    accuracyM: fix ? Math.round(fix.accuracy) : 0,
    originPoint: originNode ? (GRAPH.nodes.get(originNode) ?? null) : null,
    destPoint,
    fix,
    offPathM,
    geoError: geoError ?? (live && !PROJECTOR ? 'unavailable' : null),
    calibrated: GEO_CALIBRATED || !!offset,
    hasOffset: !!offset,
    calibrateAt,
    resetOffset,
  }
}
