import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { SmartImage } from '@/components/ui/SmartImage'
import { format } from '@/i18n'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/utils/cn'

export interface GalleryItem {
  /** Resolved, displayable URL. */
  src: string
  alt: string
  caption?: string
  /** Text printed under the thumbnail. */
  label?: string
  /** Extra control shown under the enlarged image. */
  action?: ReactNode
}

interface ImageGalleryProps {
  items: GalleryItem[]
  /** Grid columns preset. */
  layout?: 'grid' | 'mosaic' | 'strip'
  className?: string
}

/** Thumbnail grid + accessible lightbox (native <dialog>, Esc / arrows). */
export function ImageGallery({ items, layout = 'grid', className }: ImageGalleryProps) {
  const { t } = useLanguage()
  const [index, setIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  if (items.length === 0) return null

  const step = (delta: number) => setIndex((i) => (i === null ? i : (i + delta + items.length) % items.length))
  const current = index !== null ? items[index] : null

  return (
    <>
      <ul
        className={cn(
          layout === 'grid' && 'grid grid-cols-2 gap-3 sm:grid-cols-3',
          layout === 'mosaic' && 'grid auto-rows-[160px] grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-4',
          layout === 'strip' && 'grid grid-cols-3 gap-2',
          className,
        )}
      >
        {items.map((item, i) => (
          <li key={`${item.src.slice(-40)}-${i}`} className={cn(layout === 'mosaic' && i % 5 === 0 && 'md:col-span-2 md:row-span-2')}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={format(t.gallery.open, { n: i + 1 }) + ` – ${item.alt}`}
              className="group block size-full overflow-hidden rounded-xl focus-visible:outline-3 focus-visible:outline-secondary"
            >
              <SmartImage
                src={item.src}
                alt=""
                wrapperClassName={cn('size-full', layout !== 'mosaic' && 'aspect-[4/3]')}
                className="transition-transform duration-500 group-hover:scale-[1.04]"
              />
              {item.label && <span className="block truncate py-1 text-xs font-semibold text-ink">{item.label}</span>}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={t.gallery.lightbox}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIndex(null)
        }}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-slate-950/90 backdrop:backdrop-blur-sm"
      >
        {current && (
          <div className="relative flex h-dvh w-screen flex-col items-center justify-center gap-4 p-4 sm:p-10" onClick={(e) => e.target === e.currentTarget && setIndex(null)}>
            <img key={index} src={current.src} alt={current.alt} className="max-h-[78dvh] max-w-full animate-fade-in rounded-xl object-contain shadow-float" />
            <p className="text-center text-sm text-white/90">
              {current.caption ?? current.alt} · {index! + 1}/{items.length}
            </p>
            {current.action}
            <IconButton label={t.common.close} tone="dark" onClick={() => setIndex(null)} className="absolute top-4 right-4">
              <X className="size-5" />
            </IconButton>
            {items.length > 1 && (
              <>
                <IconButton label={t.gallery.previous} tone="dark" onClick={() => step(-1)} className="absolute top-1/2 left-3 -translate-y-1/2 sm:left-6">
                  <ChevronLeft className="size-6" />
                </IconButton>
                <IconButton label={t.gallery.next} tone="dark" onClick={() => step(1)} className="absolute top-1/2 right-3 -translate-y-1/2 sm:right-6">
                  <ChevronRight className="size-6" />
                </IconButton>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}
