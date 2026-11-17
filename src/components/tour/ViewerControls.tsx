import { Maximize, Minimize, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'
import { IconButton } from '@/components/ui/IconButton'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/utils/cn'

interface ViewerControlsProps {
  /** Panorama-only controls are disabled for regular photos. */
  panorama: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onRotate: (direction: -1 | 1) => void
  fullscreen: { isFullscreen: boolean; toggle: () => void; supported: boolean }
  className?: string
}

/** Compact vertical control stack for the tour viewer. */
export function ViewerControls({ panorama, onZoomIn, onZoomOut, onRotate, fullscreen, className }: ViewerControlsProps) {
  const { t } = useLanguage()
  return (
    <div className={cn('flex flex-col gap-2', className)} role="toolbar" aria-orientation="vertical" aria-label={t.tour.pageTitle}>
      {fullscreen.supported && (
        <IconButton label={fullscreen.isFullscreen ? t.tour.exitFullscreen : t.tour.enterFullscreen} tone="dark" onClick={fullscreen.toggle}>
          {fullscreen.isFullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
        </IconButton>
      )}
      {panorama && (
        <>
          <div className="flex flex-col overflow-hidden rounded-full bg-slate-900/70 backdrop-blur">
            <IconButton label={t.tour.zoomIn} tone="dark" className="bg-transparent" onClick={onZoomIn}>
              <ZoomIn className="size-5" />
            </IconButton>
            <IconButton label={t.tour.zoomOut} tone="dark" className="bg-transparent" onClick={onZoomOut}>
              <ZoomOut className="size-5" />
            </IconButton>
          </div>
          <div className="hidden flex-col overflow-hidden rounded-full bg-slate-900/70 backdrop-blur sm:flex">
            <IconButton label={t.tour.rotateLeft} tone="dark" className="bg-transparent" onClick={() => onRotate(-1)}>
              <RotateCcw className="size-5" />
            </IconButton>
            <IconButton label={t.tour.rotateRight} tone="dark" className="bg-transparent" onClick={() => onRotate(1)}>
              <RotateCw className="size-5" />
            </IconButton>
          </div>
        </>
      )}
    </div>
  )
}
