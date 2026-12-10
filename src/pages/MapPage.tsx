import { Hand, Navigation, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { cn } from '@/utils/cn'
import { useSearchParams } from 'react-router'
import { LocationDetailDrawer } from '@/components/location/LocationDetailDrawer'
import { CampusMap } from '@/components/map/CampusMap'
import { CategoryFilter } from '@/components/map/CategoryFilter'
import { MapSearch } from '@/components/map/MapSearch'
import { DirectionsPanel } from '@/components/navigation/DirectionsPanel'
import { RouteOverlay } from '@/components/navigation/RouteOverlay'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { IconButton } from '@/components/ui/IconButton'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLanguage } from '@/hooks/useLanguage'
import { format } from '@/i18n'
import { useCampus } from '@/hooks/useLocations'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { GPS_ORIGIN, useNavigation } from '@/hooks/useNavigation'
import type { CategoryId, Location } from '@/types/location'

export default function MapPage() {
  const { t, l } = useLanguage()
  const { data, isLoading, isError, refetch } = useCampus()
  const [params, setParams] = useSearchParams()
  const [focusToken, setFocusToken] = useState(() => (params.get('loc') ? 1 : 0))
  useDocumentTitle(t.map.pageTitle)

  const selectedId = params.get('loc')
  const categoryParam = params.get('cat') as CategoryId | null
  const category = categoryParam && data?.categoryById.has(categoryParam) ? categoryParam : null
  const selected = selectedId ? (data?.byId.get(selectedId) ?? null) : null

  // Wayfinding state lives in the URL: ?to=<location id>&from=<location id | gps>
  const toParam = params.get('to')
  const fromParam = params.get('from')
  const destination = toParam ? (data?.byId.get(toParam) ?? null) : null
  const room = destination?.rooms?.find((r) => r.code === params.get('room')) ?? null
  // On phones the visitor is usually on campus, so start from GPS without asking;
  // desktop visitors are previewing and pick a start themselves.
  const isPhone = useMediaQuery('(pointer: coarse)')
  const origin = fromParam === GPS_ORIGIN || (fromParam && data?.byId.has(fromParam)) ? fromParam : isPhone ? GPS_ORIGIN : null
  const navigating = !!destination
  // Closing the panel only hides it: the route stays on the map until directions are ended.
  const [panelOpen, setPanelOpen] = useState(true)
  const panelShown = navigating && panelOpen
  const nav = useNavigation(origin, destination?.id ?? null)

  const updateParams = useCallback(
    (next: { loc?: string | null; cat?: string | null; to?: string | null; from?: string | null; room?: string | null }) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(next)) {
            if (v === undefined) continue
            if (v === null) p.delete(k)
            else p.set(k, v)
          }
          return p
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const select = useCallback(
    (loc: Location, cat?: null) => updateParams(panelShown ? { to: loc.id, room: null, cat } : { loc: loc.id, cat }),
    [panelShown, updateParams],
  )
  const startDirections = useCallback(
    (loc: Location, roomCode?: string, cat?: null) => {
      setPanelOpen(true)
      updateParams({ to: loc.id, loc: null, room: roomCode ?? null, cat })
    },
    [updateParams, setPanelOpen],
  )
  const endDirections = useCallback(() => updateParams({ to: null, from: null, room: null }), [updateParams])

  useEffect(() => {
    if (!panelShown) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panelShown])
  const close = useCallback(() => updateParams({ loc: null }), [updateParams])

  const counts = useMemo(() => {
    const c: Partial<Record<CategoryId, number>> = {}
    data?.locations.forEach((loc) => (c[loc.category] = (c[loc.category] ?? 0) + 1))
    return c
  }, [data])

  const isActive = useCallback((loc: Location) => !category || loc.category === category, [category])

  if (isLoading) {
    return (
      <div className="grid h-full place-items-center bg-surface">
        <Spinner label={t.common.loading} />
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

  return (
    <div className="relative h-full overflow-hidden">
      <h1 className="sr-only">{t.map.pageTitle}</h1>
      <CampusMap locations={data.locations} selectedId={selectedId} onSelect={select} isActive={isActive} focusToken={focusToken}
        overlay={navigating ? <RouteOverlay nav={nav} /> : undefined}
        followPoint={navigating ? (nav.userPoint ?? nav.originPoint) : null}
        controlsClassName={selected || panelShown ? 'md:right-[432px]!' : undefined}
      />

      {/* Search + filters */}
      <div className={cn('pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2 p-3 md:p-4', (selected || panelShown) && 'md:pr-[432px]')}>
        <MapSearch
          locations={data.locations}
          onPick={(loc, roomCode) => {
            const cat = category && loc.category !== category ? null : undefined
            // A searched room goes straight to directions.
            if (roomCode) startDirections(loc, roomCode, cat)
            else select(loc, cat)
            setFocusToken((n) => n + 1)
          }}
          className="pointer-events-auto w-full max-w-md"
        />
        <CategoryFilter
          categories={data.categories}
          counts={counts}
          value={category}
          onChange={(cat) => updateParams({ cat })}
          className="pointer-events-auto -mx-3 px-3 md:mx-0 md:px-0"
        />
      </div>

      {/* Route legend + gesture hint */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden flex-col gap-2 md:flex">
        <div className="glass rounded-2xl p-3 text-xs shadow-soft">
          <p className="mb-1.5 font-semibold text-ink">{t.map.legend}</p>
          <p className="flex items-center gap-2 text-ink">
            <span className="h-1 w-6 rounded bg-accent" aria-hidden />
            {t.map.motorbikeIn}
          </p>
          <p className="mt-1 flex items-center gap-2 text-ink">
            <span className="h-1 w-6 rounded bg-brand-green" aria-hidden />
            {t.map.motorbikeOut}
          </p>
        </div>
        <p className="flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-white">
          <Hand className="size-3.5" aria-hidden />
          {t.map.hint}
        </p>
      </div>

      {destination && !panelOpen && (
        <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex max-w-[calc(100%-6rem)] -translate-x-1/2 items-center gap-1 rounded-full bg-white p-1.5 pl-2 shadow-float md:bottom-6">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-full px-3 text-left transition-colors hover:bg-primary-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            aria-label={t.wayfinding.reopen}
          >
            <Navigation className="size-5 shrink-0 text-secondary" aria-hidden />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-primary">{[room?.code, l(destination.name)].filter(Boolean).join(' · ')}</span>
              {nav.route && (
                <span className="block text-xs text-muted tabular-nums">
                  {format(t.wayfinding.meters, { n: nav.remainingM })} · {format(t.wayfinding.minutes, { n: nav.etaMin })}
                </span>
              )}
            </span>
          </button>
          <IconButton label={t.wayfinding.close} tone="plain" onClick={endDirections}>
            <X className="size-5" />
          </IconButton>
        </div>
      )}

      {destination && panelOpen && (
        <DirectionsPanel
          locations={data.locations}
          origin={origin}
          destination={destination}
          room={room}
          nav={nav}
          onOriginChange={(next) => updateParams({ from: next })}
          onDestinationChange={(id) => updateParams({ to: id, room: null })}
          onClose={() => setPanelOpen(false)}
          onEnd={endDirections}
        />
      )}

      {selected && !panelShown && (
        <>
          <div className="fixed inset-0 z-30 animate-fade-in bg-slate-950/30 md:hidden" onClick={close} aria-hidden />
          <LocationDetailDrawer location={selected} onClose={close} onSelectLocation={select} onDirections={startDirections} />
        </>
      )}
    </div>
  )
}
