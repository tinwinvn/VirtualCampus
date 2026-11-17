/**
 * Static (non-interactive) layers of the campus site plan, traced from
 * map-overview.jpg. Units match Location.mapShape coordinates.
 */
import type { LocalizedText } from '@/types/location'

export const MAP_VIEWBOX = { x: 18, y: 215, width: 950, height: 1030 } as const

export interface StreetLabel {
  x: number
  y: number
  text: LocalizedText
  anchor?: 'start' | 'middle' | 'end'
}

export const MAP_LAYOUT = {
  /** Campus ground (inside the walls). */
  campus: { x: 18, y: 385, w: 950, h: 780 },
  /** Neighbouring plots north of campus. */
  outside: [
    { x: 18, y: 265, w: 514, h: 120 },
    { x: 582, y: 265, w: 194, h: 120 },
    { x: 826, y: 265, w: 142, h: 120 },
  ],
  /** Streets & lanes (dark navy). */
  roads: [
    { x: 18, y: 215, w: 950, h: 50 },
    { x: 532, y: 265, w: 50, h: 120 },
    { x: 776, y: 265, w: 50, h: 120 },
    { x: 18, y: 1205, w: 950, h: 40 },
  ],
  /** Pavement along the southern frontage. */
  pavement: { x: 18, y: 1165, w: 950, h: 40 },
  /** Walkway from Building A to the flagpole. */
  walkways: [{ x: 228, y: 927, w: 112, h: 38 }],
  /** Unlabelled plot east of the football field (shown neutral, not clickable). */
  unlabelled: [{ x: 543, y: 471, w: 55, h: 112 }],
  streetLabels: [
    { x: 557, y: 247, text: { vi: 'Đ. AN THƯỢNG 16', en: 'AN THUONG 16 ST.' }, anchor: 'middle' },
    { x: 801, y: 247, text: { vi: 'K53 TÔN THẤT THIỆP', en: 'K53 TON THAT THIEP' }, anchor: 'middle' },
    { x: 493, y: 1231, text: { vi: '71 NGŨ HÀNH SƠN', en: '71 NGU HANH SON ST.' }, anchor: 'middle' },
  ] satisfies StreetLabel[],
  /** Motorbike route: in from An Thuong 16 → parking (blue), out via K53 (green). */
  routes: {
    entry: 'M557 300 L557 420 L766 420 L766 535 L800 535',
    exit: 'M801 418 L801 300',
  },
} as const
