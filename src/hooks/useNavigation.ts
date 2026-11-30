import { useMemo, useState } from 'react'
import { GEO_ANCHORS, GEO_CALIBRATED, NAV_EDGES, NAV_ENTRANCES, NAV_NODES } from '@/services/data/navGraph'
import type { Point } from '@/utils/geometry'
import { createProjector } from '@/utils/geo'
import { buildGraph, polylineLength, routeFromPoint, snapToGraph, snapToPolyline } from '@/utils/routing'
import { useGeolocation, type GeoError } from './useGeolocation'

/** Origin value meaning "follow my device" (otherwise a location id). */
export const GPS_ORIGIN = 'gps'

/** Further than this from the route → compute a new one. */
const OFF_ROUTE_M = 25
/** Closer than this to the destination → arrived. */
const ARRIVE_M = 10
/** Further than this from every path → the user is not on campus. */
const OUTSIDE_M = 60
const WALK_SPEED_MPS = 1.3

const GRAPH = buildGraph(NAV_NODES, NAV_EDGES)
const PROJECTOR = createProjector(GEO_ANCHORS)
const FALLBACK_M_PER_UNIT = 0.3

export type NavStatus = 'idle' | 'same' | 'locating' | 'active' | 'arrived' | 'outside' | 'error' | 'noRoute'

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
  calibrated: boolean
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

  const userPoint = useMemo(() => (fix && PROJECTOR ? PROJECTOR.toMap(fix.lat, fix.lng) : null), [fix])
  const outside = useMemo(() => {
    if (!userPoint) return false
    const snap = snapToGraph(GRAPH, userPoint)
    return !snap || snap.distance * mpu > OUTSIDE_M
  }, [userPoint, mpu])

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
    if (live && userPoint && destNode && !outside) {
      const snap = next ? snapToPolyline(next, userPoint) : null
      next = snap && snap.distance * mpu <= OFF_ROUTE_M ? snap.remaining : routeFromPoint(GRAPH, userPoint, destNode)
    }
    setTrack({ user: userPoint, dest: destNode, route: next })
  }
  const liveRoute = track.route

  const route = live ? (outside ? null : liveRoute) : staticRoute
  const remainingM = route ? Math.round(polylineLength(route) * mpu) : 0
  const etaMin = Math.max(1, Math.ceil(remainingM / WALK_SPEED_MPS / 60))
  const arrived = live && !!route && remainingM <= ARRIVE_M

  let status: NavStatus
  if (!origin || !destinationId) status = 'idle'
  else if (origin === destinationId) status = 'same'
  else if (!live) status = route ? 'active' : 'noRoute'
  else if (geoError || !PROJECTOR) status = 'error'
  else if (!fix) status = 'locating'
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
    geoError: geoError ?? (live && !PROJECTOR ? 'unavailable' : null),
    calibrated: GEO_CALIBRATED,
  }
}
