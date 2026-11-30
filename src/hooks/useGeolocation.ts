import { useEffect, useState } from 'react'

export type GeoError = 'unsupported' | 'insecure' | 'denied' | 'unavailable'

export interface GeoFix {
  lat: number
  lng: number
  /** Horizontal accuracy in metres. */
  accuracy: number
}

const SUPPORTED = typeof navigator !== 'undefined' && 'geolocation' in navigator
/** Browsers only expose GPS on HTTPS or localhost. */
const SECURE = typeof window === 'undefined' || window.isSecureContext

/**
 * Continuous device position while `enabled`. Stops watching when disabled/unmounted.
 *
 * Indoors (e.g. upper floors) satellite GPS often times out, but Wi-Fi/cell
 * positioning still works. So we start with high accuracy and, if that times
 * out or fails (other than a permission refusal), also watch with the
 * low-accuracy network provider. Timeouts are not treated as fatal.
 */
export function useGeolocation(enabled: boolean) {
  const [fix, setFix] = useState<GeoFix | null>(null)
  const [error, setError] = useState<GeoError | null>(null)

  useEffect(() => {
    if (!enabled || !SUPPORTED || !SECURE) return
    const watchIds: number[] = []
    let fallbackStarted = false

    const onFix = (p: GeolocationPosition) => {
      setError(null)
      const next = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }
      // Never replace a better fix with a worse one from the other provider within a few seconds.
      setFix((prev) => (prev && next.accuracy > prev.accuracy * 1.5 && Date.now() - lastGood < 8000 ? prev : next))
      lastGood = Date.now()
    }
    let lastGood = 0

    const watch = (highAccuracy: boolean) =>
      navigator.geolocation.watchPosition(
        (p) => {
          if (highAccuracy || p.coords.accuracy > 0) onFix(p)
        },
        (e) => {
          if (e.code === e.PERMISSION_DENIED) return setError('denied')
          if (!fallbackStarted) {
            fallbackStarted = true
            watchIds.push(watch(false))
          }
          // Only report a failure if nothing has produced a fix yet.
          if (Date.now() - lastGood > 20000) setError('unavailable')
        },
        { enableHighAccuracy: highAccuracy, maximumAge: highAccuracy ? 2000 : 10000, timeout: highAccuracy ? 10000 : 30000 },
      )

    watchIds.push(watch(true))
    return () => {
      watchIds.forEach((id) => navigator.geolocation.clearWatch(id))
      setFix(null)
      setError(null)
    }
  }, [enabled])

  return { fix: enabled ? fix : null, error: enabled ? (!SUPPORTED ? 'unsupported' : !SECURE ? 'insecure' : error) : null }
}
