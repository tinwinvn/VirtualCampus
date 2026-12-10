import { ArrowDownUp, CheckCircle2, ChevronDown, Crosshair, Footprints, Info, TriangleAlert, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { useLanguage } from '@/hooks/useLanguage'
import { GPS_ORIGIN, type NavigationState } from '@/hooks/useNavigation'
import { format } from '@/i18n'
import { NAV_ENTRANCES } from '@/services/data/navGraph'
import type { Location, Room } from '@/types/location'
import { cn } from '@/utils/cn'

interface DirectionsPanelProps {
  locations: Location[]
  /** Location id, GPS_ORIGIN, or null while nothing is chosen. */
  origin: string | null
  destination: Location
  /** Room inside the destination building, if one was asked for. */
  room: Room | null
  nav: NavigationState
  onOriginChange: (origin: string | null) => void
  onDestinationChange: (id: string) => void
  /** Hide the panel; the route stays on the map. */
  onClose: () => void
  /** Stop navigating and clear the route. */
  onEnd: () => void
}

/** Directions UI: desktop side panel, mobile bottom sheet. */
export function DirectionsPanel({ locations, origin, destination, room, nav, onOriginChange, onDestinationChange, onClose, onEnd }: DirectionsPanelProps) {
  const { t, l } = useLanguage()
  const w = t.wayfinding
  const places = locations.filter((x) => NAV_ENTRANCES[x.id])
  const canSwap = !!origin && origin !== GPS_ORIGIN

  return (
    <aside
      aria-label={w.panelLabel}
      className={cn(
        'z-40 flex flex-col overflow-hidden bg-white shadow-float',
        'fixed inset-x-0 bottom-0 max-h-[78dvh] animate-slide-up rounded-t-[1.5rem]',
        'md:absolute md:inset-x-auto md:top-4 md:right-4 md:bottom-auto md:max-h-[calc(100%-2rem)] md:w-[400px] md:animate-slide-in-right md:rounded-[var(--radius-panel)]',
      )}
    >
      <div className="flex justify-center pt-2 md:hidden" aria-hidden>
        <span className="h-1.5 w-10 rounded-full bg-slate-300" />
      </div>

      <div className="scrollbar-thin overflow-y-auto overscroll-contain p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-primary">{w.directions}</h2>
          <IconButton label={w.hide} onClick={onClose} tone="plain">
            <X className="size-5" />
          </IconButton>
        </header>

        {/* From / To */}
        <div className="relative space-y-3">
          <Field label={w.from} marker={<span className="size-3 rounded-full border-[3px] border-brand-green bg-white" />}>
            <select
              value={origin ?? ''}
              onChange={(e) => onOriginChange(e.target.value || null)}
              className="h-12 w-full cursor-pointer appearance-none rounded-xl bg-surface pr-10 pl-10 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:ring-primary/40"
            >
              <option value="">{w.chooseStart}</option>
              <option value={GPS_ORIGIN}>{w.myLocation}</option>
              <optgroup label={t.map.pageTitle}>
                {places.map((x) => (
                  <option key={x.id} value={x.id}>
                    {l(x.name)}
                  </option>
                ))}
              </optgroup>
            </select>
          </Field>
          <Field label={w.to} marker={<span className="size-3 rounded-full bg-primary" />}>
            <select
              value={destination.id}
              onChange={(e) => onDestinationChange(e.target.value)}
              className="h-12 w-full cursor-pointer appearance-none rounded-xl bg-surface pr-10 pl-10 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:ring-primary/40"
            >
              {places.map((x) => (
                <option key={x.id} value={x.id}>
                  {l(x.name)}
                </option>
              ))}
            </select>
          </Field>
          {canSwap && (
            <IconButton
              label={w.swap}
              size="sm"
              onClick={() => {
                if (!origin) return
                onOriginChange(destination.id)
                onDestinationChange(origin)
              }}
              className="absolute top-1/2 right-10 z-10 -translate-y-1/2 ring-1 ring-line"
            >
              <ArrowDownUp className="size-4" />
            </IconButton>
          )}
        </div>

        <Summary nav={nav} origin={origin} destinationName={l(destination.name)} />

        {room && (
          <Notice tone="info" icon={<Info className="mt-0.5 size-4 shrink-0" aria-hidden />}>
            <strong className="block">{room.name ? l(room.name) : format(w.room, { code: room.code })}</strong>
            {format(room.floor === 1 ? w.roomGround : w.roomUpstairs, { building: l(destination.name), floor: room.floor })}
          </Notice>
        )}

        {origin === GPS_ORIGIN && nav.fix && <Calibrate nav={nav} places={places} />}

        {origin === GPS_ORIGIN && !nav.calibrated && nav.status !== 'error' && (
          <Notice tone="warn" icon={<TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}>
            {w.uncalibrated}
          </Notice>
        )}
        <button
          type="button"
          onClick={onEnd}
          className="mt-4 h-11 w-full cursor-pointer rounded-full border border-line text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          {w.close}
        </button>
      </div>
    </aside>
  )
}

function Field({ label, marker, children }: { label: string; marker: ReactNode; children: ReactNode }) {
  return (
    <label className="relative block">
      <span className="mb-1 block text-xs font-semibold text-muted">{label}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute top-1/2 left-4 flex -translate-y-1/2" aria-hidden>
          {marker}
        </span>
        {children}
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </span>
    </label>
  )
}

function Summary({ nav, origin, destinationName }: { nav: NavigationState; origin: string | null; destinationName: string }) {
  const { t } = useLanguage()
  const w = t.wayfinding
  const live = origin === GPS_ORIGIN

  if (nav.status === 'active') {
    return (
      <div className="mt-5" role="status">
        <div className="flex items-end justify-between gap-3 rounded-2xl bg-primary-50 p-4">
          <div>
            <p className="text-xs font-semibold text-muted">{w.remaining}</p>
            <p className="text-3xl leading-none font-bold text-primary tabular-nums">{format(w.meters, { n: nav.remainingM })}</p>
          </div>
          <p className="flex items-center gap-1.5 pb-0.5 text-sm font-semibold text-ink">
            <Footprints className="size-4 text-secondary" aria-hidden />
            {format(w.minutes, { n: nav.etaMin })}
          </p>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">{live ? w.live : w.preview}</p>
        {live && nav.accuracyM > 0 && !nav.lowAccuracy && <p className="mt-1 text-xs text-muted">{format(w.accuracy, { n: nav.accuracyM })}</p>}
        {nav.lowAccuracy && (
          <Notice tone="warn" icon={<TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}>
            {format(w.lowAccuracy, { n: nav.accuracyM })}
          </Notice>
        )}
      </div>
    )
  }
  if (nav.status === 'arrived') {
    return (
      <div className="mt-5" role="status">
        <Notice tone="ok" icon={<CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />}>
          <strong className="block">{w.arrived}</strong>
          {format(w.arrivedBody, { name: destinationName })}
        </Notice>
      </div>
    )
  }
  if (nav.status === 'locating') {
    return (
      <div className="mt-5" role="status">
        <Notice tone="info" icon={<Crosshair className="mt-0.5 size-4 shrink-0 animate-pulse motion-reduce:animate-none" aria-hidden />}>
          {w.locating}
        </Notice>
      </div>
    )
  }

  let message: string | null = null
  let tone: 'info' | 'warn' = 'warn'
  if (nav.status === 'idle') {
    message = w.preview
    tone = 'info'
  } else if (nav.status === 'same') message = w.same
  else if (nav.status === 'outside') message = w.outside
  else if (nav.status === 'weak') message = format(w.weak, { n: nav.accuracyM })
  else if (nav.status === 'noRoute') message = w.noRoute
  else if (nav.status === 'error') message = nav.geoError === 'insecure' ? w.insecure : nav.geoError === 'denied' ? w.denied : nav.geoError === 'unsupported' ? w.unsupported : w.unavailable
  if (!message) return null
  return (
    <div className="mt-5" role="status">
      <Notice tone={tone} icon={tone === 'info' ? <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}>
        {message}
      </Notice>
      <Diagnostics nav={nav} />
    </div>
  )
}

/** One-tap alignment of GPS to the map: "I am standing at …". */
function Calibrate({ nav, places }: { nav: NavigationState; places: Location[] }) {
  const { t, l } = useLanguage()
  const w = t.wayfinding
  return (
    <div className="mt-4 rounded-xl bg-surface p-3 ring-1 ring-line">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink">{w.calibrateTitle}</span>
        <span className="mb-2 block text-xs leading-relaxed text-muted">{w.calibrateBody}</span>
        <span className="relative block">
          <select
            value=""
            onChange={(e) => e.target.value && nav.calibrateAt(e.target.value)}
            className="h-11 w-full cursor-pointer appearance-none rounded-lg bg-white pr-9 pl-3 text-sm font-semibold text-ink ring-1 ring-line"
          >
            <option value="">{w.calibratePick}</option>
            {places.map((x) => (
              <option key={x.id} value={x.id}>
                {l(x.name)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </span>
      </label>
      {nav.calPairs === 1 && <p className="mt-2 text-xs leading-relaxed text-muted">{w.calibrateMore}</p>}
      {nav.anchorSnippet && <CopyAnchors nav={nav} />}
      {nav.calPairs > 0 && (
        <button type="button" onClick={nav.resetOffset} className="mt-2 text-xs font-semibold text-secondary underline-offset-2 hover:underline">
          {w.calibrateReset}
        </button>
      )}
    </div>
  )
}

/** Copies the measured anchors so they can be pasted into navGraph.ts for all users. */
function CopyAnchors({ nav }: { nav: NavigationState }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => void navigator.clipboard?.writeText(nav.anchorSnippet ?? '').then(() => setCopied(true))}
        className="text-xs font-semibold text-secondary underline-offset-2 hover:underline"
      >
        {copied ? t.wayfinding.anchorsCopied : format(t.wayfinding.anchorsCopy, { n: nav.anchorCount })}
      </button>
      {nav.anchorCount < 3 && <p className="mt-1 text-xs text-muted">{t.wayfinding.anchorsNeed}</p>}
    </div>
  )
}

/** What the device reported, so a failed fix can be diagnosed on the spot. */
function Diagnostics({ nav }: { nav: NavigationState }) {
  const { t } = useLanguage()
  if (!nav.fix) return null
  return (
    <p className="mt-2 text-xs leading-relaxed text-muted tabular-nums">
      {format(t.wayfinding.diagnostics, {
        lat: nav.fix.lat.toFixed(6),
        lng: nav.fix.lng.toFixed(6),
        acc: Math.round(nav.fix.accuracy),
        off: nav.offPathM ?? '–',
      })}
    </p>
  )
}

function Notice({ tone, icon, children }: { tone: 'ok' | 'info' | 'warn'; icon: ReactNode; children: ReactNode }) {
  return (
    <p
      className={cn(
        'mt-3 flex items-start gap-2 rounded-xl p-3 text-sm leading-relaxed ring-1 first:mt-0',
        tone === 'ok' && 'bg-green-50 text-green-900 ring-green-200',
        tone === 'info' && 'bg-secondary-50 text-primary ring-primary-100',
        tone === 'warn' && 'bg-amber-50 text-amber-900 ring-amber-200',
      )}
    >
      {icon}
      <span>{children}</span>
    </p>
  )
}
