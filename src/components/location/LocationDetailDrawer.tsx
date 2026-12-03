import { AlertCircle, Building2, Layers, Map as MapIcon, MapPin, Navigation, Rotate3d, X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ImageGallery } from '@/components/gallery/ImageGallery'
import { CategoryBadge, MediaBadge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { SmartImage } from '@/components/ui/SmartImage'
import { format } from '@/i18n'
import { useLanguage } from '@/hooks/useLanguage'
import { useCampus } from '@/hooks/useLocations'
import { useMedia } from '@/hooks/useMedia'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'

interface LocationDetailDrawerProps {
  location: Location | null
  onClose: () => void
  /** Show a "view on map" link (hidden when already on the map). */
  showMapLink?: boolean
  /** Hide the main "tour this location" CTA (e.g. when already touring it). */
  hideTourCta?: boolean
  /** Navigate to another location from the "connections" list. */
  onSelectLocation?: (location: Location) => void
  /** Show a "Directions" button that starts wayfinding to this location. */
  onDirections?: (location: Location, room?: string) => void
}

const roomAction = 'inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-5 text-sm font-semibold text-primary hover:bg-primary-50'

/**
 * Location detail interface.
 * Desktop/tablet: floating side drawer. Mobile: bottom sheet.
 * Non-modal so the map stays usable; Esc closes it.
 */
export function LocationDetailDrawer({ location, onClose, showMapLink = false, hideTourCta = false, onSelectLocation, onDirections }: LocationDetailDrawerProps) {
  const { t, l } = useLanguage()
  const { photo } = useMedia()
  const { data } = useCampus()
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!location) return
    scrollRef.current?.scrollTo({ top: 0 })
    closeRef.current?.focus({ preventScroll: true })
  }, [location])

  useEffect(() => {
    if (!location) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [location, onClose])

  if (!location) return null

  const name = l(location.name)
  const parent = location.parentId ? data?.byId.get(location.parentId) : undefined
  const connections = location.tourConnections.map((id) => data?.byId.get(id)).filter((x): x is Location => !!x)
  const [main, ...rest] = location.images

  return (
    <aside
      aria-labelledby={titleId}
      className={cn(
        'z-40 flex flex-col overflow-hidden bg-white shadow-float',
        // Mobile: bottom sheet
        'fixed inset-x-0 bottom-0 max-h-[78dvh] animate-slide-up rounded-t-[1.5rem]',
        // Tablet & desktop: floating side drawer
        'md:absolute md:inset-x-auto md:top-4 md:right-4 md:bottom-4 md:max-h-none md:w-[400px] md:animate-slide-in-right md:rounded-[var(--radius-panel)]',
      )}
    >
      {/* Mobile grab handle */}
      <div className="flex justify-center pt-2 md:hidden" aria-hidden>
        <span className="h-1.5 w-10 rounded-full bg-slate-300" />
      </div>

      <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto overscroll-contain">
        <div className="relative">
          <SmartImage
            src={photo(main?.src ?? location.thumbnail, location, { width: 1200, height: 750, minimal: true })}
            alt={name}
            loading="eager"
            wrapperClassName="aspect-[16/10] md:rounded-none"
          />
          <IconButton ref={closeRef} label={t.common.close} onClick={onClose} className="absolute top-3 right-3 shadow-panel">
            <X className="size-5" />
          </IconButton>
          <div className="absolute bottom-3 left-3">
            <MediaBadge panorama={!!location.panoramaAsset} long onDark />
          </div>
        </div>

        <div className="space-y-5 p-5">
          <header className="space-y-2">
            <CategoryBadge category={location.category} />
            <h2 id={titleId} className="text-xl leading-tight font-bold text-primary">
              {name}
            </h2>
            {parent && (
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <Building2 className="size-4" aria-hidden />
                {format(t.detail.partOf, { name: l(parent.name) })}
              </p>
            )}
          </header>

          <p className="text-[0.95rem] leading-relaxed text-ink">{l(location.description)}</p>

          {location.needsVerification && (
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t.common.needsVerification}
            </p>
          )}

          {(location.buildingOrArea || location.floors) && (
            <dl className="grid grid-cols-2 gap-3">
              {location.buildingOrArea && (
                <InfoItem icon={<MapPin className="size-4" />} label={t.detail.location} value={l(location.buildingOrArea)} />
              )}
              {location.floors && <InfoItem icon={<Layers className="size-4" />} label={t.detail.floors} value={l(location.floors)} />}
            </dl>
          )}

          {location.facilities && location.facilities.length > 0 && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink">{t.detail.facilities}</h3>
              <ul className="space-y-1.5">
                {location.facilities.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-ink">
                    <span className="size-1.5 rounded-full bg-secondary" aria-hidden />
                    {l(f)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {location.rooms && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink">{t.detail.rooms}</h3>
              <div className="space-y-3">
                {[...new Set(location.rooms.map((r) => r.floor))].map((floor) => (
                  <div key={floor}>
                    <h4 className="mb-1.5 text-xs font-semibold text-muted">{format(t.detail.floorN, { n: floor })}</h4>
                    <ImageGallery
                      layout="strip"
                      items={(location.rooms ?? [])
                        .filter((r) => r.floor === floor)
                        .flatMap((r) => {
                          const label = r.name ? l(r.name) : r.code
                          const text = format(t.detail.directionsTo, { name: label })
                          const action = onDirections ? (
                            <button type="button" onClick={() => onDirections(location, r.code)} className={roomAction}>
                              {text}
                            </button>
                          ) : (
                            <Link to={`/map?to=${location.id}&room=${r.code}`} className={roomAction}>
                              {text}
                            </Link>
                          )
                          return r.images.map((img) => ({
                            src: photo(img.src, location, { width: 800, height: 600, title: label }),
                            alt: `${label} – ${name}`,
                            caption: img.caption ? l(img.caption) : undefined,
                            label,
                            action,
                          }))
                        })}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink">{t.detail.morePhotos}</h3>
              <ImageGallery
                layout="strip"
                items={rest.map((img, i) => ({
                  src: photo(img.src, location, { width: 1400, height: 875, title: `${name} · ${i + 2}` }),
                  alt: `${name} – ${i + 2}`,
                  caption: img.caption ? l(img.caption) : undefined,
                }))}
              />
            </section>
          )}

          {connections.length > 0 && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink">{t.detail.connections}</h3>
              <ul className="flex flex-wrap gap-2">
                {connections.map((c) => (
                  <li key={c.id}>
                    {onSelectLocation ? (
                      <button
                        type="button"
                        onClick={() => onSelectLocation(c)}
                        className="rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:bg-primary-50 hover:text-primary"
                      >
                        {l(c.shortName ?? c.name)}
                      </button>
                    ) : (
                      <span className="rounded-full bg-surface px-3 py-1.5 text-sm text-ink ring-1 ring-line">{l(c.shortName ?? c.name)}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="text-xs leading-relaxed text-muted">{t.common.placeholderNotice}</p>
        </div>
      </div>

      {(!hideTourCta || showMapLink || onDirections) && (
        <footer className="flex gap-2 border-t border-line bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {onDirections && (
            <button
              type="button"
              onClick={() => onDirections(location)}
              className={cn(
                'inline-flex h-13 items-center justify-center gap-2 rounded-full border border-secondary px-5 text-sm font-semibold text-secondary transition-colors hover:bg-secondary-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary',
                hideTourCta && !showMapLink && 'flex-1',
              )}
            >
              <Navigation className="size-5" aria-hidden />
              {t.wayfinding.directions}
            </button>
          )}
          {!hideTourCta && (
            <ButtonLink to={`/tour/${location.id}`} size="lg" className="flex-1" icon={<Rotate3d className="size-5" aria-hidden />}>
              {t.detail.tourThis}
            </ButtonLink>
          )}
          {showMapLink && (
            <Link
              to={`/map?loc=${location.id}`}
              className={cn(
                'inline-flex h-13 items-center justify-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary',
                hideTourCta && 'flex-1',
              )}
            >
              <MapIcon className="size-5" aria-hidden />
              {t.common.viewOnMap}
            </Link>
          )}
        </footer>
      )}
    </aside>
  )
}

function InfoItem({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-3">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}
