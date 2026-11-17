import type { MapShape } from '@/types/location'

export interface Point {
  x: number
  y: number
}

export interface Bounds {
  x: number
  y: number
  w: number
  h: number
}

export function shapeBounds(shape: MapShape): Bounds {
  switch (shape.kind) {
    case 'rect':
      return { x: shape.x, y: shape.y, w: shape.w, h: shape.h }
    case 'point':
      return { x: shape.x - 16, y: shape.y - 16, w: 32, h: 32 }
    case 'polygon': {
      const xs = shape.points.map((p) => p[0])
      const ys = shape.points.map((p) => p[1])
      const minX = Math.min(...xs)
      const minY = Math.min(...ys)
      return { x: minX, y: minY, w: Math.max(...xs) - minX, h: Math.max(...ys) - minY }
    }
  }
}

export function shapeCenter(shape: MapShape): Point {
  if (shape.kind === 'point') return { x: shape.x, y: shape.y }
  const b = shapeBounds(shape)
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 }
}

/**
 * Compass bearing in degrees (0 = map-up / north, 90 = east) from `a` to `b`.
 * Used to point panorama hotspots toward the connected building.
 */
export function bearing(a: Point, b: Point): number {
  const deg = (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI
  return (deg + 360) % 360
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
