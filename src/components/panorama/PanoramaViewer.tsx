import { Viewer } from '@photo-sphere-viewer/core'
import { MarkersPlugin, type MarkerConfig } from '@photo-sphere-viewer/markers-plugin'
import '@photo-sphere-viewer/core/index.css'
import '@photo-sphere-viewer/markers-plugin/index.css'
import { Hand } from 'lucide-react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { useLanguage } from '@/hooks/useLanguage'
import { useReducedMotion } from '@/hooks/useMediaQuery'

export interface PanoramaControls {
  zoomIn: () => void
  zoomOut: () => void
  rotate: (direction: -1 | 1) => void
}

interface PanoramaViewerProps {
  /** Resolved equirectangular image URL. */
  src: string
  /** Stable key of the scene (location id) — a change triggers a transition. */
  sceneId: string
  markers: MarkerConfig[]
  onHotspot: (targetId: string) => void
  ref?: Ref<PanoramaControls>
}

/**
 * 360° panoramic viewer (Photo Sphere Viewer).
 * Drag / touch to look around, wheel / pinch to zoom, hotspots to navigate.
 * The built-in navbar is disabled — the tour page provides its own controls.
 */
export function PanoramaViewer({ src, sceneId, markers, onHotspot, ref }: PanoramaViewerProps) {
  const { t } = useLanguage()
  const reducedMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<Viewer | null>(null)
  const markersRef = useRef<MarkersPlugin | null>(null)
  const onHotspotRef = useRef(onHotspot)
  useEffect(() => {
    onHotspotRef.current = onHotspot
  }, [onHotspot])

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [showHint, setShowHint] = useState(true)

  // Create the viewer once.
  useEffect(() => {
    if (!containerRef.current) return
    const viewer = new Viewer({
      container: containerRef.current,
      navbar: false,
      loadingTxt: '',
      defaultZoomLvl: 30,
      minFov: 30,
      maxFov: 90,
      mousewheelCtrlKey: false,
      touchmoveTwoFingers: false,
      keyboard: 'fullscreen',
      canvasBackground: '#0f172a',
      plugins: [[MarkersPlugin, { defaultHoverScale: true }]],
    })
    const markersPlugin = viewer.getPlugin<MarkersPlugin>(MarkersPlugin)
    markersPlugin.addEventListener('select-marker', ({ marker }) => {
      const targetId = (marker.data as { targetId?: string } | undefined)?.targetId
      if (targetId) onHotspotRef.current(targetId)
    })
    const hideHint = () => setShowHint(false)
    viewer.addEventListener('position-updated', hideHint, { once: true })

    viewerRef.current = viewer
    markersRef.current = markersPlugin
    return () => {
      viewer.destroy()
      viewerRef.current = null
      markersRef.current = null
    }
  }, [])

  // Load / transition to a scene.
  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    let cancelled = false
    setStatus('loading')
    markersRef.current?.clearMarkers()
    const load = (attempt: number): Promise<void> =>
      viewer
        .setPanorama(src, {
          showLoader: false,
          position: { yaw: 0, pitch: 0 },
          zoom: 30,
          transition: !viewer.state.ready || reducedMotion ? false : { speed: 900, rotation: false, effect: 'fade' },
        })
        .then((completed) => {
          if (cancelled) return
          // `false` = the load was aborted. When it wasn't us (e.g. three.js shares an in-flight
          // request with a viewer that was just destroyed), retry once instead of hanging.
          if (!completed) return attempt < 1 ? load(attempt + 1) : setStatus('error')
          markersRef.current?.setMarkers(markers)
          setStatus('ready')
        })
    load(0).catch(() => {
      if (!cancelled) setStatus('error')
    })
    return () => {
      cancelled = true
    }
    // `markers` is derived from sceneId; re-running on identity changes would reload the image.
  }, [sceneId, src])

  // Keep hotspot labels in sync (e.g. language switch) without reloading.
  useEffect(() => {
    if (status === 'ready') markersRef.current?.setMarkers(markers)
  }, [markers, status])

  useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => viewerRef.current?.zoomIn(10),
      zoomOut: () => viewerRef.current?.zoomOut(10),
      rotate: (direction) => {
        const v = viewerRef.current
        if (!v) return
        const { yaw, pitch } = v.getPosition()
        const target = { yaw: yaw + (direction * Math.PI) / 4, pitch }
        if (reducedMotion) v.rotate(target)
        else v.animate({ ...target, speed: '6rpm' })
      },
    }),
    [reducedMotion],
  )

  return (
    <div className="relative size-full bg-slate-900">
      <div ref={containerRef} className="size-full" />

      {status === 'loading' && (
        <div className="absolute inset-0 grid place-items-center bg-slate-900/40 backdrop-blur-[2px]">
          <Spinner label={t.tour.loadingPanorama} onDark />
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 grid place-items-center bg-slate-900">
          <EmptyState icon="image" title={t.tour.panoramaError} onDark />
        </div>
      )}
      {status === 'ready' && showHint && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 animate-fade-in items-center gap-2 rounded-full whitespace-nowrap bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-white backdrop-blur">
          <Hand className="size-4" aria-hidden />
          {t.tour.dragHint}
        </div>
      )}
    </div>
  )
}
