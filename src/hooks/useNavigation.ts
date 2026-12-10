import { useCallback, useMemo, useState } from 'react'
import { GEO_ANCHORS, GEO_CALIBRATED, NAV_EDGES, NAV_ENTRANCES, NAV_NODES } from '@/services/data/navGraph'
import type { Point } from '@/utils/geometry'
import { applyCal, createProjector, type GeoAnchor, MIN_PAIR_UNITS, type CalPair } from '@/utils/geo'
import { buildGraph, dist, polylineLength, routeFromPoint, snapToGraph, snapToPolyline } from '@/utils/routing'
import { useGeolocation, type GeoError, type GeoFix } from './useGeolocation'

/** Origin value meaning "follow my device" (otherwise a location id). */
export const GPS_ORIGIN = 'gps'

/** Further than this from the route → compute a new one. */
const OFF_ROUTE_M = 25
/** Closer than this to the destination → arrived. */
const ARRIVE_M = 10
/** Further than this from every path → the user is not on campus. */
const OUTSIDE_M = 60
/** Fixes less accurate than this (typical indoors) still route, but with a warning. */
const WEAK_ACCURACY_M = 50
/** Fixes less accurate than this cover most of the campus: too vague to route from. */
const UNUSABLE_ACCURACY_M = 150
const WALK_SPEED_MPS = 1.3

const GRAPH = buildGraph(NAV_NODES, NAV_EDGES)
const PROJECTOR = createProjector(GEO_ANCHORS)
const FALLBACK_M_PER_UNIT = 0.3

/**
 * Hand calibration: pairs of (raw GPS-projected point, real map point), saved
 * when the user says "I am standing at X". One pair shifts the map to match;
 * two pairs also fix its scale and rotation (a similarity transform), so a
 * wrong metres-per-unit guess corrects itself.
 */
// v2: pairs saved under the old north-up placeholder projection no longer apply.
const CAL_KEY = 'vc-geo-cal-v2'
const ANCHOR_KEY = 'vc-geo-anchors'
/** Only fixes this good are worth exporting as permanent anchors. */
const ANCHOR_MAX_ACCURACY_M = 30
function readCal(): CalPair[] {
  try {
    const v = JSON.parse(localStorage.getItem(CAL_KEY) ?? '[]') as CalPair[]
    const ok = (q: Point) => Number.isFinite(q?.x) && Number.isFinite(q?.y)
    return Array.isArray(v) ? v.filter((c) => ok(c?.p) && ok(c?.t)).slice(-2) : []
  } catch {
    return []
  }
}

function readAnchors(): GeoAnchor[] {
  try {
    const v = JSON.parse(localStorage.getItem(ANCHOR_KEY) ?? '[]') as GeoAnchor[]
    return Array.isArray(v) ? v.filter((a) => [a?.lat, a?.lng, a?.x, a?.y].every(Number.isFinite)) : []
  } catch {
    return []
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
  /** The live fix is usable but imprecise (typical indoors): route shown with a warning. */
  lowAccuracy: boolean
  calibrated: boolean
  /** True when the user aligned GPS to the map by hand ("I am standing at…"). */
  /** How many "I am standing at…" points are saved (0–2; two fix the scale). */
  calPairs: number
  /** Measured lat/lng ↔ map points, as a paste-ready `GEO_ANCHORS` snippet (null until one is good enough). */
  anchorSnippet: string | null
  anchorCount: number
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
  const baseMpu = PROJECTOR?.metersPerUnit ?? FALLBACK_M_PER_UNIT

  const destNode = destinationId ? NAV_ENTRANCES[destinationId] : undefined
  const destPoint = destNode ? (GRAPH.nodes.get(destNode) ?? null) : null

  const [cal, setCal] = useState<CalPair[]>(readCal)
  const rawPoint = useMemo(() => (fix && PROJECTOR ? PROJECTOR.toMap(fix.lat, fix.lng) : null), [fix])
  const applied = useMemo(() => (rawPoint ? applyCal(cal, rawPoint) : null), [rawPoint, cal])
  const userPoint = applied?.point ?? null
  // Calibration can change the real size of a map unit.
  const mpu = baseMpu / (applied?.scale ?? applyCal(cal, { x: 0, y: 0 }).scale)

  const saveCal = useCallback((next: CalPair[]) => {
    setCal(next)
    try {
      if (next.length) localStorage.setItem(CAL_KEY, JSON.stringify(next))
      else localStorage.removeItem(CAL_KEY)
    } catch {
      /* storage unavailable: keep it for this session only */
    }
  }, [])
  const [anchors, setAnchors] = useState<GeoAnchor[]>(readAnchors)
  const calibrateAt = useCallback(
    (locationId: string) => {
      const node = NAV_ENTRANCES[locationId]
      const t = node ? GRAPH.nodes.get(node) : undefined
      if (!t || !rawPoint) return
      // Same spot as a saved pair → replace it; otherwise keep the two newest.
      const others = cal.filter((c) => dist(c.p, rawPoint) >= MIN_PAIR_UNITS)
      saveCal([...others, { p: rawPoint, t }].slice(-2))
      if (fix && fix.accuracy <= ANCHOR_MAX_ACCURACY_M) {
        const next = [...anchors.filter((a) => a.x !== t.x || a.y !== t.y), { lat: fix.lat, lng: fix.lng, x: t.x, y: t.y }].slice(-8)
        setAnchors(next)
        try {
          localStorage.setItem(ANCHOR_KEY, JSON.stringify(next))
        } catch {
          /* session only */
        }
      }
    },
    [cal, rawPoint, fix, anchors, saveCal],
  )
  const resetOffset = useCallback(() => saveCal([]), [saveCal])

  const anchorSnippet = anchors.length
    ? [
        'export const GEO_ANCHORS: readonly GeoAnchor[] = [',
        ...anchors.map((a) => `  { lat: ${a.lat.toFixed(6)}, lng: ${a.lng.toFixed(6)}, x: ${Math.round(a.x)}, y: ${Math.round(a.y)} },`),
        ']',
        '// then set GEO_CALIBRATED = true (needs 3+ anchors, not in a straight line)',
      ].join('\n')
    : null

  const offPathM = useMemo(() => {
    if (!userPoint) return null
    const snap = snapToGraph(GRAPH, userPoint)
    return snap ? Math.round(snap.distance * mpu) : null
  }, [userPoint, mpu])
  const lowAccuracy = !!fix && fix.accuracy > WEAK_ACCURACY_M
  const weak = !!fix && fix.accuracy > UNUSABLE_ACCURACY_M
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
    lowAccuracy: live && lowAccuracy,
    geoError: geoError ?? (live && !PROJECTOR ? 'unavailable' : null),
    calibrated: GEO_CALIBRATED || cal.length > 0,
    calPairs: cal.length,
    anchorSnippet,
    anchorCount: anchors.length,
    calibrateAt,
    resetOffset,
  }
}
