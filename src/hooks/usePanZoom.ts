import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { clamp, type Point } from '@/utils/geometry'

export interface ViewBox {
  x: number
  y: number
  width: number
  height: number
}

export interface PanZoomState {
  k: number
  x: number
  y: number
}

interface Options {
  viewBox: ViewBox
  minZoom?: number
  maxZoom?: number
}

const DRAG_THRESHOLD = 5

/**
 * Pan / zoom / pinch for an SVG whose content is wrapped in a transformed <g>.
 * Content point c maps to SVG user space as  s = c·k + (x, y).
 */
export function usePanZoom(svgRef: RefObject<SVGSVGElement | null>, { viewBox, minZoom = 1, maxZoom = 5 }: Options) {
  const [state, setState] = useState<PanZoomState>({ k: 1, x: 0, y: 0 })
  const [animating, setAnimating] = useState(false)
  const pointers = useRef(new Map<number, Point>())
  const gesture = useRef<{ start: Point; moved: boolean; pinchDist?: number }>({ start: { x: 0, y: 0 }, moved: false })
  /** Set when the last pointer sequence was a drag, so the click that follows is ignored. */
  const suppressClick = useRef(false)

  const constrain = useCallback(
    (s: PanZoomState): PanZoomState => {
      const k = clamp(s.k, minZoom, maxZoom)
      const minX = viewBox.x
      const maxX = viewBox.x + viewBox.width
      const minY = viewBox.y
      const maxY = viewBox.y + viewBox.height
      return {
        k,
        x: clamp(s.x, maxX * (1 - k), minX * (1 - k)),
        y: clamp(s.y, maxY * (1 - k), minY * (1 - k)),
      }
    },
    [viewBox, minZoom, maxZoom],
  )

  /** Screen (client) → SVG user-space coordinates. */
  const toSvg = useCallback(
    (clientX: number, clientY: number): Point => {
      const svg = svgRef.current
      const ctm = svg?.getScreenCTM()
      if (!svg || !ctm) return { x: 0, y: 0 }
      const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse())
      return { x: p.x, y: p.y }
    },
    [svgRef],
  )

  const zoomAt = useCallback(
    (factor: number, at: Point, animate = false) => {
      setAnimating(animate)
      setState((s) => {
        const k = clamp(s.k * factor, minZoom, maxZoom)
        const cx = (at.x - s.x) / s.k
        const cy = (at.y - s.y) / s.k
        return constrain({ k, x: at.x - cx * k, y: at.y - cy * k })
      })
    },
    [constrain, minZoom, maxZoom],
  )

  const center = { x: viewBox.x + viewBox.width / 2, y: viewBox.y + viewBox.height / 2 }

  const zoomIn = () => zoomAt(1.5, center, true)
  const zoomOut = () => zoomAt(1 / 1.5, center, true)
  const reset = useCallback(() => {
    setAnimating(true)
    setState({ k: 1, x: 0, y: 0 })
  }, [])

  /** Centre a content point, zooming in to at least `minK`. */
  const focus = useCallback(
    (p: Point, minK = 2) => {
      const c = { x: viewBox.x + viewBox.width / 2, y: viewBox.y + viewBox.height / 2 }
      setAnimating(true)
      setState((s) => {
        const k = Math.max(s.k, minK)
        return constrain({ k, x: c.x - p.x * k, y: c.y - p.y * k })
      })
    },
    [constrain, viewBox],
  )

  const panBy = (dx: number, dy: number) => {
    setAnimating(true)
    setState((s) => constrain({ ...s, x: s.x + dx, y: s.y + dy }))
  }

  // Wheel must be non-passive to prevent page scroll.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018))
      zoomAt(factor, toSvg(e.clientX, e.clientY))
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [svgRef, toSvg, zoomAt])

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 1) {
      gesture.current = { start: { x: e.clientX, y: e.clientY }, moved: false }
      suppressClick.current = false
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current.pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
      gesture.current.moved = true
    }
  }

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    const next = { x: e.clientX, y: e.clientY }
    pointers.current.set(e.pointerId, next)

    if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const last = gesture.current.pinchDist ?? dist
      gesture.current.pinchDist = dist
      zoomAt(dist / last, toSvg((a.x + b.x) / 2, (a.y + b.y) / 2))
      return
    }

    const g = gesture.current
    if (!g.moved && Math.hypot(next.x - g.start.x, next.y - g.start.y) > DRAG_THRESHOLD) {
      g.moved = true
      suppressClick.current = true
      // Capture only once it's a real drag so plain clicks still reach the building shapes.
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (!g.moved) return
    const p0 = toSvg(prev.x, prev.y)
    const p1 = toSvg(next.x, next.y)
    setAnimating(false)
    setState((s) => constrain({ ...s, x: s.x + (p1.x - p0.x), y: s.y + (p1.y - p0.y) }))
  }

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) gesture.current.pinchDist = undefined
  }

  /** Keyboard: + / − zoom, arrows pan, 0 reset. */
  const onKeyDown = (e: KeyboardEvent) => {
    const step = 60
    const keys: Record<string, () => void> = {
      '+': zoomIn,
      '=': zoomIn,
      '-': zoomOut,
      '0': reset,
      ArrowLeft: () => panBy(step, 0),
      ArrowRight: () => panBy(-step, 0),
      ArrowUp: () => panBy(0, step),
      ArrowDown: () => panBy(0, -step),
    }
    const fn = keys[e.key]
    if (fn && e.target === e.currentTarget) {
      e.preventDefault()
      fn()
    }
  }

  return {
    state,
    animating,
    zoomIn,
    zoomOut,
    reset,
    focus,
    /** Returns true (once) if the current click is the tail of a drag. */
    consumeDrag: () => {
      const v = suppressClick.current
      suppressClick.current = false
      return v
    },
    canZoomIn: state.k < maxZoom - 0.01,
    canZoomOut: state.k > minZoom + 0.01,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave: onPointerUp,
    },
    onKeyDown,
  }
}
