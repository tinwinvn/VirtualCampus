import type { Point } from '@/utils/geometry'

export interface GeoAnchor {
  lat: number
  lng: number
  /** Matching point on the campus map (SVG user space). */
  x: number
  y: number
}

export interface GeoProjector {
  /** Real-world coordinates → campus map coordinates. */
  toMap: (lat: number, lng: number) => Point
  /** Real-world metres covered by one map unit. */
  metersPerUnit: number
}

const M_PER_DEG_LAT = 111_320

/** Solve a 3×3 linear system with Gaussian elimination; null when singular. */
function solve3(m: number[][], v: number[]): number[] | null {
  const a = m.map((row, i) => [...row, v[i]])
  for (let col = 0; col < 3; col++) {
    let pivot = col
    for (let r = col + 1; r < 3; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r
    if (Math.abs(a[pivot][col]) < 1e-9) return null
    ;[a[col], a[pivot]] = [a[pivot], a[col]]
    for (let r = 0; r < 3; r++) {
      if (r === col) continue
      const f = a[r][col] / a[col][col]
      for (let c = col; c < 4; c++) a[r][c] -= f * a[col][c]
    }
  }
  return [a[0][3] / a[0][0], a[1][3] / a[1][1], a[2][3] / a[2][2]]
}

/**
 * Fits an affine transform (rotation, scale, shear, offset) from GPS to map
 * coordinates by least squares. Needs ≥ 3 anchors that are not on one line;
 * extra anchors average out measurement error. Returns null if it cannot fit.
 */
export function createProjector(anchors: readonly GeoAnchor[]): GeoProjector | null {
  if (anchors.length < 3) return null
  const lat0 = anchors.reduce((s, a) => s + a.lat, 0) / anchors.length
  const lng0 = anchors.reduce((s, a) => s + a.lng, 0) / anchors.length
  const mPerDegLng = M_PER_DEG_LAT * Math.cos((lat0 * Math.PI) / 180)
  const local = (lat: number, lng: number) => ({ e: (lng - lng0) * mPerDegLng, n: (lat - lat0) * M_PER_DEG_LAT })

  // Normal equations for [e n 1] · p = target
  const m = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const bx = [0, 0, 0]
  const by = [0, 0, 0]
  for (const a of anchors) {
    const { e, n } = local(a.lat, a.lng)
    const row = [e, n, 1]
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) m[i][j] += row[i] * row[j]
      bx[i] += row[i] * a.x
      by[i] += row[i] * a.y
    }
  }
  const px = solve3(m, bx)
  const py = solve3(m, by)
  if (!px || !py) return null

  const det = Math.abs(px[0] * py[1] - px[1] * py[0])
  if (det < 1e-9) return null

  return {
    toMap: (lat, lng) => {
      const { e, n } = local(lat, lng)
      return { x: px[0] * e + px[1] * n + px[2], y: py[0] * e + py[1] * n + py[2] }
    },
    metersPerUnit: 1 / Math.sqrt(det),
  }
}

/** A raw GPS-projected map point paired with the real map point the user stood at. */
export interface CalPair {
  p: Point
  t: Point
}

/** Pairs closer than this (map units) cannot define a scale. */
export const MIN_PAIR_UNITS = 30

/**
 * Map a raw projected point through hand calibration. One pair shifts the map;
 * two pairs also fix scale and rotation (similarity transform). `scale` is the
 * true map units per raw unit.
 */
export function applyCal(cal: readonly CalPair[], raw: Point): { point: Point; scale: number } {
  if (cal.length === 2 && Math.hypot(cal[1].p.x - cal[0].p.x, cal[1].p.y - cal[0].p.y) >= MIN_PAIR_UNITS) {
    const [{ p: p0, t: t0 }, { p: p1, t: t1 }] = cal
    const dpx = p1.x - p0.x
    const dpy = p1.y - p0.y
    const n2 = dpx * dpx + dpy * dpy
    const zr = ((t1.x - t0.x) * dpx + (t1.y - t0.y) * dpy) / n2
    const zi = ((t1.y - t0.y) * dpx - (t1.x - t0.x) * dpy) / n2
    const dx = raw.x - p0.x
    const dy = raw.y - p0.y
    return { point: { x: t0.x + zr * dx - zi * dy, y: t0.y + zr * dy + zi * dx }, scale: Math.hypot(zr, zi) }
  }
  const last = cal[cal.length - 1]
  return last ? { point: { x: last.t.x + raw.x - last.p.x, y: last.t.y + raw.y - last.p.y }, scale: 1 } : { point: raw, scale: 1 }
}
