import type { MarkerConfig } from '@photo-sphere-viewer/markers-plugin'
import type { Location } from '@/types/location'
import { bearing, shapeCenter } from '@/utils/geometry'

/** Inline Lucide "chevrons-up" icon (markers live outside React). */
const ARROW_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/></svg>'

function escapeHtml(s: string) {
  return s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!)
}

/**
 * Panorama navigation hotspots.
 * Direction = compass bearing between the two locations on the campus map,
 * corrected by the panorama's `northOffset`. Real panoramas therefore only
 * need one calibration value instead of a hand-placed yaw per hotspot.
 */
export function buildHotspotMarkers(current: Location, targets: Location[], label: (target: Location) => string): MarkerConfig[] {
  const from = shapeCenter(current.mapShape)
  const north = current.panoramaAsset?.northOffset ?? 0
  return targets.map((target) => {
    const yaw = bearing(from, shapeCenter(target.mapShape)) + north
    const text = label(target)
    return {
      id: `hotspot-${target.id}`,
      html: `<div class="pano-hotspot" role="button" aria-label="${escapeHtml(text)}">${ARROW_SVG}</div>`,
      position: { yaw: `${yaw}deg`, pitch: '-12deg' },
      size: { width: 56, height: 56 },
      anchor: 'center center',
      tooltip: { content: escapeHtml(text), position: 'top center' },
      data: { targetId: target.id },
    }
  })
}
