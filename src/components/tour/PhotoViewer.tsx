import { Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/ui/Feedback'
import { format } from '@/i18n'
import { useLanguage } from '@/hooks/useLanguage'
import { useMedia } from '@/hooks/useMedia'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'

interface PhotoViewerProps {
  location: Location
  previous?: Location
  next?: Location
  onNavigate: (id: string) => void
}

/**
 * Viewer for locations that only have regular photographs.
 * Clearly labelled as "not 360°" and offers previous / next location navigation.
 */
export function PhotoViewer({ location, previous, next, onNavigate }: PhotoViewerProps) {
  const { t, l } = useLanguage()
  const { photo } = useMedia()
  const [state, setState] = useState({ id: location.id, index: 0 })
  const index = state.id === location.id ? state.index : 0
  const setIndex = (i: number) => setState({ id: location.id, index: i })
  const images = location.images
  const name = l(location.name)

  if (images.length === 0) {
    return (
      <div className="grid size-full place-items-center bg-slate-900">
        <EmptyState icon="image" title={t.common.imageUnavailable} onDark />
      </div>
    )
  }

  const current = photo(images[index].src, location, { width: 1920, height: 1080, title: images.length > 1 ? `${name} · ${index + 1}` : name })

  return (
    <div className="relative size-full overflow-hidden bg-slate-950">
      {/* Blurred backdrop keeps letterboxing elegant */}
      <img src={current} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-2xl" />
      <img
        key={`${location.id}-${index}`}
        src={current}
        alt={`${name}${images.length > 1 ? ` – ${format(t.tour.photoOf, { n: index + 1, total: images.length })}` : ''}`}
        className="relative size-full animate-fade-in object-contain"
      />

      <p className="absolute top-20 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-900/70 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white backdrop-blur md:top-4">
        <Camera className="size-4" aria-hidden />
        {t.tour.photoHint}
      </p>

      {/* Previous / next location */}
      {previous && (
        <SideNav direction="prev" label={`${t.tour.previousLocation}: ${l(previous.name)}`} onClick={() => onNavigate(previous.id)} />
      )}
      {next && <SideNav direction="next" label={`${t.tour.nextLocation}: ${l(next.name)}`} onClick={() => onNavigate(next.id)} />}

      {/* Photo thumbnails */}
      {images.length > 1 && (
        <div className="absolute bottom-40 left-1/2 flex -translate-x-1/2 gap-2 rounded-2xl bg-slate-900/60 p-2 backdrop-blur md:bottom-6">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={format(t.tour.photoOf, { n: i + 1, total: images.length })}
              aria-current={i === index}
              className={cn(
                'h-11 w-16 overflow-hidden rounded-lg ring-2 transition-[box-shadow,opacity] duration-200',
                i === index ? 'opacity-100 ring-white' : 'opacity-60 ring-transparent hover:opacity-100',
              )}
            >
              <img src={photo(img.src, location, { width: 320, height: 200, minimal: true })} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function SideNav({ direction, label, onClick }: { direction: 'prev' | 'next'; label: string; onClick: () => void }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-primary shadow-panel transition-colors hover:bg-secondary hover:text-white',
        direction === 'prev' ? 'left-3 md:left-5' : 'right-3 md:right-20',
      )}
    >
      <Icon className="size-6" aria-hidden />
    </button>
  )
}
