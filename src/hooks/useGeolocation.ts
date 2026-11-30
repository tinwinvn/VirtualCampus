import { useEffect, useState } from 'react'

export type GeoError = 'unsupported' | 'denied' | 'unavailable'

export interface GeoFix {
  lat: number
  lng: number
  /** Horizontal accuracy in metres. */
  accuracy: number
}

const SUPPORTED = typeof navigator !== 'undefined' && 'geolocation' in navigator

/** Continuous device position while `enabled`. Stops watching when disabled/unmounted. */
export function useGeolocation(enabled: boolean) {
  const [fix, setFix] = useState<GeoFix | null>(null)
  const [error, setError] = useState<GeoError | null>(null)

  useEffect(() => {
    if (!enabled) return
    if (!SUPPORTED) return
    const id = navigator.geolocation.watchPosition(
      (p) => {
        setError(null)
        setFix({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy })
      },
      (e) => setError(e.code === e.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 },
    )
    return () => {
      navigator.geolocation.clearWatch(id)
      setFix(null)
      setError(null)
    }
  }, [enabled])

  return { fix: enabled ? fix : null, error: enabled ? (SUPPORTED ? error : 'unsupported') : null }
}
