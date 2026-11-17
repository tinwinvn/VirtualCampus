import { useCallback, useEffect, useState, type RefObject } from 'react'

/** Fullscreen API wrapper for a specific element (keeps our own overlays visible). */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const supported = typeof document !== 'undefined' && !!document.fullscreenEnabled

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === ref.current && !!ref.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [ref])

  const toggle = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await ref.current?.requestFullscreen()
    } catch {
      /* user agent refused — ignore */
    }
  }, [ref])

  return { isFullscreen, toggle, supported }
}
