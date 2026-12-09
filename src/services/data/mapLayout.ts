/**
 * Static (non-interactive) layers of the campus site plan, traced from
 * map-overview-new.jpg. Units match Location.mapShape coordinates.
 */
import type { LocalizedText } from '@/types/location'

export const MAP_VIEWBOX = { x: 18, y: 215, width: 950, height: 805 } as const

export interface StreetLabel {
  x: number
  y: number
  text: LocalizedText
  anchor?: 'start' | 'middle' | 'end'
}

export const MAP_LAYOUT = {
  /** Campus ground (inside the walls). */
  campus: { x: 18, y: 336, w: 950, h: 647 },
  /** Neighbouring plots north of campus. */
  outside: [
    { x: 18, y: 252, w: 536, h: 84 },
    { x: 589, y: 252, w: 101, h: 84 },
    { x: 726, y: 252, w: 242, h: 84 },
  ],
  /** Streets & lanes (dark navy). */
  roads: [
    { x: 18, y: 215, w: 950, h: 37 },
    { x: 554, y: 252, w: 35, h: 84 },
    { x: 690, y: 252, w: 36, h: 84 },
    { x: 18, y: 983, w: 950, h: 37 },
  ],
  /** Pavement along the southern frontage. */
  pavement: { x: 18, y: 953, w: 950, h: 30 },
  /** Walkway from Building A to the flagpole. */
  walkways: [{ x: 204, y: 787, w: 64, h: 31 }],
  streetLabels: [
    { x: 567, y: 233, text: { vi: 'Đ. AN THƯỢNG 16', en: 'AN THUONG 16 ST.' }, anchor: 'middle' },
    { x: 708, y: 233, text: { vi: 'K53 TÔN THẤT THIỆP', en: 'K53 TON THAT THIEP' }, anchor: 'middle' },
    { x: 459, y: 1001, text: { vi: '71 NGŨ HÀNH SƠN', en: '71 NGU HANH SON ST.' }, anchor: 'middle' },
  ] satisfies StreetLabel[],
  /** Motorbike routes: in from the Building G gate (orange), out via the two north exits (green). */
  routes: {
    entry: [
      'M807 983 L807 754 L873 754 L873 557',
      'M807 840 L771 840',
    ],
    exit: [
      'M846 500 L708 500 L708 341',
      'M708 367 L572 367 L572 341',
    ],
  },
} as const
