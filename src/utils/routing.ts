import type { Point } from '@/utils/geometry'

export interface NavGraph {
  nodes: ReadonlyMap<string, Point>
  adjacency: ReadonlyMap<string, ReadonlyArray<{ to: string; w: number }>>
  edges: ReadonlyArray<readonly [string, string]>
}

export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

export function buildGraph(
  nodeList: Readonly<Record<string, readonly [number, number]>>,
  edges: ReadonlyArray<readonly [string, string]>,
): NavGraph {
  const nodes = new Map<string, Point>(Object.entries(nodeList).map(([id, [x, y]]) => [id, { x, y }]))
  const adjacency = new Map<string, { to: string; w: number }[]>()
  for (const [a, b] of edges) {
    const pa = nodes.get(a)
    const pb = nodes.get(b)
    if (!pa || !pb) throw new Error(`Navigation edge references unknown node: ${a} – ${b}`)
    const w = dist(pa, pb)
    adjacency.set(a, [...(adjacency.get(a) ?? []), { to: b, w }])
    adjacency.set(b, [...(adjacency.get(b) ?? []), { to: a, w }])
  }
  return { nodes, adjacency, edges }
}

export interface GraphSnap {
  point: Point
  /** Edge endpoints the point lies on. */
  a: string
  b: string
  /** Distance from the query point to the graph, in map units. */
  distance: number
}

/** Closest point on a segment to p. */
function closestOnSegment(p: Point, a: Point, b: Point): { point: Point; t: number } {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len2 = dx * dx + dy * dy
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2))
  return { point: { x: a.x + t * dx, y: a.y + t * dy }, t }
}

export function snapToGraph(graph: NavGraph, p: Point): GraphSnap | null {
  let best: GraphSnap | null = null
  for (const [a, b] of graph.edges) {
    const pa = graph.nodes.get(a)!
    const pb = graph.nodes.get(b)!
    const { point } = closestOnSegment(p, pa, pb)
    const d = dist(p, point)
    if (!best || d < best.distance) best = { point, a, b, distance: d }
  }
  return best
}

/** Shortest walking route from any map point to a graph node, or null if unreachable. */
export function routeFromPoint(graph: NavGraph, from: Point, targetId: string): Point[] | null {
  const target = graph.nodes.get(targetId)
  const snap = snapToGraph(graph, from)
  if (!target || !snap) return null

  const costs = new Map<string, number>()
  const prev = new Map<string, string | null>()
  const open = new Set<string>()
  const seed = (id: string) => {
    const c = dist(snap.point, graph.nodes.get(id)!)
    if (c < (costs.get(id) ?? Infinity)) {
      costs.set(id, c)
      prev.set(id, null)
      open.add(id)
    }
  }
  seed(snap.a)
  seed(snap.b)

  const done = new Set<string>()
  while (open.size) {
    let current = ''
    let best = Infinity
    for (const id of open) {
      const c = costs.get(id)!
      if (c < best) {
        best = c
        current = id
      }
    }
    open.delete(current)
    if (current === targetId) break
    done.add(current)
    for (const { to, w } of graph.adjacency.get(current) ?? []) {
      if (done.has(to)) continue
      const next = best + w
      if (next < (costs.get(to) ?? Infinity)) {
        costs.set(to, next)
        prev.set(to, current)
        open.add(to)
      }
    }
  }
  if (!costs.has(targetId)) return null

  const ids: string[] = []
  for (let id: string | null | undefined = targetId; id; id = prev.get(id)) ids.unshift(id)
  const route = [snap.point, ...ids.map((id) => graph.nodes.get(id)!)]
  return dedupe(route)
}

/** Drop consecutive duplicates (e.g. when the start sits exactly on a node). */
function dedupe(points: Point[]): Point[] {
  const out: Point[] = []
  for (const p of points) {
    const last = out[out.length - 1]
    if (!last || dist(last, p) > 0.01) out.push(p)
  }
  return out.length === 1 ? [out[0], out[0]] : out
}

export function polylineLength(points: ReadonlyArray<Point>): number {
  let total = 0
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1], points[i])
  return total
}

export interface RouteSnap {
  /** Closest point on the route to the user. */
  point: Point
  /** How far the user is from the route, in map units. */
  distance: number
  /** The part of the route still ahead, starting at `point`. */
  remaining: Point[]
}

/** Project a position onto a route and return what is left of it. */
export function snapToPolyline(route: ReadonlyArray<Point>, p: Point): RouteSnap {
  let bestIndex = 0
  let bestPoint = route[0]
  let bestDist = Infinity
  for (let i = 0; i < route.length - 1; i++) {
    const { point } = closestOnSegment(p, route[i], route[i + 1])
    const d = dist(p, point)
    if (d < bestDist) {
      bestDist = d
      bestIndex = i
      bestPoint = point
    }
  }
  return { point: bestPoint, distance: bestDist, remaining: dedupe([bestPoint, ...route.slice(bestIndex + 1)]) }
}
