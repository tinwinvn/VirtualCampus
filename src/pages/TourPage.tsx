import { ChevronRight, List, MapPinned, X } from 'lucide-react'
import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { LocationDetailDrawer } from '@/components/location/LocationDetailDrawer'
import { MiniMap } from '@/components/map/MiniMap'
import type { PanoramaControls } from '@/components/panorama/PanoramaViewer'
import { buildHotspotMarkers } from '@/components/panorama/hotspots'
import { LocationInfoPanel } from '@/components/tour/LocationInfoPanel'
import { LocationSelector } from '@/components/tour/LocationSelector'
import { PhotoViewer } from '@/components/tour/PhotoViewer'
import { ViewerControls } from '@/components/tour/ViewerControls'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { IconButton } from '@/components/ui/IconButton'
import { format } from '@/i18n'
import { useFullscreen } from '@/hooks/useFullscreen'
import { useLanguage } from '@/hooks/useLanguage'
import { useCampus } from '@/hooks/useLocations'
import { useMedia } from '@/hooks/useMedia'
import { useIsDesktop, useMediaQuery } from '@/hooks/useMediaQuery'
import { TOUR_START_ID } from '@/services/data/locations'
import type { Location } from '@/types/location'
import { cn } from '@/utils/cn'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

// three.js + Photo Sphere Viewer are only downloaded when a panorama is shown.
const PanoramaViewer = lazy(() => import('@/components/panorama/PanoramaViewer').then((m) => ({ default: m.PanoramaViewer })))

export default function TourPage() {
  const { locationId } = useParams()
  const { t, l } = useLanguage()
  const { data, isLoading, isError, refetch } = useCampus()
  const navigate = useNavigate()
  const { panorama } = useMedia()
  const isDesktop = useIsDesktop()
  const isWide = useMediaQuery('(min-width: 1280px)')

  const stageRef = useRef<HTMLDivElement>(null)
  const panoRef = useRef<PanoramaControls>(null)
  const fullscreen = useFullscreen(stageRef)

  const [listOpen, setListOpen] = useState(isWide)
  const [miniMapOpen, setMiniMapOpen] = useState(true)
  // Detail drawer is tied to the location it was opened for, so navigating closes it.
  const [detailFor, setDetailFor] = useState<string | null>(null)

  const location = locationId ? data?.byId.get(locationId) : undefined
  useDocumentTitle(location ? `${l(location.name)} · ${t.tour.pageTitle}` : t.tour.pageTitle)

  const goTo = useCallback(
    (id: string) => {
      setDetailFor(null)
      if (!isWide) setListOpen(false)
      navigate(`/tour/${id}`)
    },
    [navigate, isWide],
  )

  const connections = useMemo(
    () => (location && data ? location.tourConnections.map((id) => data.byId.get(id)).filter((x): x is Location => !!x) : []),
    [location, data],
  )

  const markers = useMemo(
    () => (location ? buildHotspotMarkers(location, connections, (target) => format(t.tour.goTo, { name: l(target.name) })) : []),
    [location, connections, t, l],
  )

  const panoSrc = useMemo(() => (location ? panorama(location) : null), [location, panorama])

  if (!locationId) return <Navigate to={`/tour/${TOUR_START_ID}`} replace />

  if (isLoading) {
    return (
      <div className="grid h-full place-items-center bg-slate-900">
        <Spinner label={t.common.loading} onDark />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="grid h-full place-items-center">
        <EmptyState title={t.common.errorTitle} body={t.common.errorBody} action={<button onClick={refetch} className="font-semibold text-secondary">{t.common.retry}</button>} />
      </div>
    )
  }

  if (!location) {
    return (
      <div className="grid h-full place-items-center bg-surface">
        <EmptyState
          icon="location"
          title={t.tour.notFoundTitle}
          body={t.tour.notFoundBody}
          action={
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <ButtonLink to={`/tour/${TOUR_START_ID}`}>{t.tour.backToList}</ButtonLink>
              <ButtonLink to="/map" variant="outline">
                {t.nav.map}
              </ButtonLink>
            </div>
          }
        />
      </div>
    )
  }

  const order = data.locations
  const idx = order.findIndex((x) => x.id === location.id)
  const previous = idx > 0 ? order[idx - 1] : undefined
  const next = idx < order.length - 1 ? order[idx + 1] : undefined
  const category = data.categoryById.get(location.category)
  const detailOpen = detailFor === location.id
  const closeDetail = () => setDetailFor(null)

  return (
    <div className="relative flex h-full overflow-hidden bg-slate-900">
      {/* Location list — sidebar on wide screens, overlay drawer otherwise */}
      {listOpen && (
        <>
          {!isWide && <div className="absolute inset-0 z-30 animate-fade-in bg-slate-950/40" onClick={() => setListOpen(false)} aria-hidden />}
          <LocationSelector
            locations={data.locations}
            categories={data.categories}
            currentId={location.id}
            onSelect={goTo}
            onClose={() => setListOpen(false)}
            className={cn(
              'z-40 w-[min(320px,88vw)] shrink-0 border-r border-line',
              isWide ? 'relative' : 'absolute inset-y-0 left-0 animate-slide-in-left shadow-float',
            )}
          />
        </>
      )}

      {/* Viewer stage (fullscreen target) */}
      <div ref={stageRef} className="relative min-w-0 flex-1 bg-slate-900">
        {panoSrc ? (
          <Suspense
            fallback={
              <div className="grid size-full place-items-center">
                <Spinner label={t.tour.loadingPanorama} onDark />
              </div>
            }
          >
            <PanoramaViewer ref={panoRef} src={panoSrc} sceneId={location.id} markers={markers} onHotspot={goTo} />
          </Suspense>
        ) : (
          <PhotoViewer location={location} previous={previous} next={next} onNavigate={goTo} />
        )}

        {/* Top-left: list toggle + breadcrumb */}
        <div className="pointer-events-none absolute top-3 left-3 flex max-w-[calc(100%-5rem)] items-center gap-2 md:top-4 md:left-4">
          {!listOpen && (
            <button
              type="button"
              onClick={() => setListOpen(true)}
              aria-label={t.tour.showList}
              className="pointer-events-auto flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink shadow-panel transition-colors hover:bg-primary-50 hover:text-primary"
            >
              <List className="size-5" aria-hidden />
              <span className="hidden sm:inline">{t.tour.locationList}</span>
            </button>
          )}
          <nav aria-label="Breadcrumb" className="pointer-events-auto hidden min-w-0 md:block">
            <ol className="flex h-11 min-w-0 items-center gap-1.5 rounded-full bg-slate-900/65 px-4 text-sm text-white/80 backdrop-blur">
              <li className="shrink-0">
                <Link to="/map" className="hover:text-white hover:underline">
                  {t.nav.map}
                </Link>
              </li>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
              <li className="shrink-0">
                <Link to={`/map?cat=${location.category}`} className="hover:text-white hover:underline">
                  {category ? l(category.name) : ''}
                </Link>
              </li>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
              <li className="truncate font-semibold text-white" aria-current="page">
                {l(location.name)}
              </li>
            </ol>
          </nav>
        </div>

        {/* Right: viewer controls */}
        <ViewerControls
          panorama={!!panoSrc}
          onZoomIn={() => panoRef.current?.zoomIn()}
          onZoomOut={() => panoRef.current?.zoomOut()}
          onRotate={(d) => panoRef.current?.rotate(d)}
          fullscreen={fullscreen}
          className={cn('absolute top-3 right-3 md:top-1/2 md:right-4 md:-translate-y-1/2', isDesktop && miniMapOpen && 'lg:top-auto lg:bottom-4 lg:translate-y-0')}
        />

        {/* Top-right: mini map (desktop) */}
        {isDesktop &&
          (miniMapOpen ? (
            <div className="absolute top-4 right-4 w-56 animate-fade-in overflow-hidden rounded-2xl bg-white/95 shadow-panel ring-1 ring-black/5 xl:w-64">
              <div className="flex items-center justify-between py-1 pr-1 pl-3">
                <span className="text-xs font-semibold text-muted">{t.tour.miniMap}</span>
                <IconButton label={t.tour.hideMiniMap} tone="plain" size="sm" onClick={() => setMiniMapOpen(false)}>
                  <X className="size-4" />
                </IconButton>
              </div>
              <MiniMap
                locations={data.locations}
                currentId={location.id}
                onSelect={(loc) => goTo(loc.id)}
                label={t.tour.miniMap}
                className="aspect-[950/1030] w-full bg-primary-100"
              />
            </div>
          ) : (
            <IconButton label={t.tour.showMiniMap} onClick={() => setMiniMapOpen(true)} className="absolute top-4 right-4 shadow-panel">
              <MapPinned className="size-5" />
            </IconButton>
          ))}

        {/* Bottom-left: location information */}
        <LocationInfoPanel
          key={isDesktop ? 'desktop' : 'mobile'}
          location={location}
          connections={connections}
          onNavigate={goTo}
          onShowDetails={() => setDetailFor(location.id)}
          defaultCollapsed={!isDesktop}
          className="absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-4 md:left-4 md:w-[380px]"
        />

        {detailOpen && (
          <div className="absolute inset-0 z-40 md:pointer-events-none">
            <div className="absolute inset-0 bg-slate-950/40 md:hidden" onClick={closeDetail} aria-hidden />
            <div className="md:pointer-events-auto">
              <LocationDetailDrawer location={location} onClose={closeDetail} hideTourCta showMapLink onSelectLocation={(loc) => goTo(loc.id)} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
