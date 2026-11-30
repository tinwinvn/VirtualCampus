/**
 * Wayfinding data: GPS calibration + the walkable path network.
 * Coordinates share the SVG user space of MAP_VIEWBOX / Location.mapShape.
 *
 * ✎ EDIT HERE once real measurements are available:
 *   1. GEO_ANCHORS – stand on 3+ recognisable spots (gate, flagpole, a building
 *      corner), read lat/lng from a phone, and pair each with its map x/y.
 *      Spread them across the campus and keep them off one straight line.
 *   2. NAV_NODES / NAV_EDGES – walkway junctions and the paths between them,
 *      traced from the official map. Every edge is walkable in both directions.
 *   3. NAV_ENTRANCES – the node where each location is entered.
 */
import type { GeoAnchor } from '@/utils/geo'

/**
 * PLACEHOLDER. Assumes map-up = north and ≈ 0.3 m per map unit, anchored near
 * 71 Ngũ Hành Sơn, Đà Nẵng. Replace with measured values, then set
 * GEO_CALIBRATED to true.
 */
export const GEO_ANCHORS: readonly GeoAnchor[] = [
  { lat: 16.0486, lng: 108.2437, x: 338, y: 1150 }, // main gate (south)
  { lat: 16.0486, lng: 108.244928, x: 776, y: 1150 }, // south-east corner path
  { lat: 16.050842, lng: 108.244998, x: 801, y: 318 }, // K53 gate (north)
]

/** False while GEO_ANCHORS are placeholders; the UI warns that GPS may be off. */
export const GEO_CALIBRATED = false

export const NAV_NODES: Readonly<Record<string, readonly [number, number]>> = {
  // North gates and the lane between them
  gateAn: [557, 318],
  gateK53: [801, 318],
  nLaneW: [557, 420],
  nLaneM: [766, 420],
  nLaneE: [801, 420],
  nLaneS: [766, 535],
  nWest: [233, 420],
  // Main east–west path (y = 600), between the sports fields and Building E
  r92: [92, 650],
  r140: [140, 600],
  r233: [233, 600],
  r333: [333, 600],
  r454: [454, 600],
  r580: [580, 600],
  r676: [676, 600],
  r766: [766, 600],
  r810: [810, 600],
  r866: [866, 600],
  r938: [938, 600],
  d140: [140, 570],
  c89: [89, 690],
  // West spine (x = 233), between Building A and Building E
  w716: [233, 716],
  w776: [233, 776],
  w880: [233, 880],
  w946: [233, 946],
  w1111: [233, 1111],
  // Path along the south of Building E (y = 716)
  e300: [300, 716],
  e350: [350, 716],
  e478: [478, 716],
  // Welcome garden and flagpole
  gard760: [350, 760],
  gard800: [350, 800],
  gardE760: [450, 760],
  flag: [358, 944],
  f450: [450, 950],
  // Centre spine (x = 580)
  s716: [580, 716],
  s850: [580, 850],
  s950: [580, 950],
  // East spine (x = 776), between Building H and Building F/G
  e810_675: [810, 675],
  e776_675: [776, 675],
  e776_828: [776, 828],
  e776_892: [776, 892],
  e776_1040: [776, 1040],
  // Southern frontage (y = 1150)
  b233: [233, 1150],
  b338: [338, 1150],
  b580: [580, 1150],
  b641: [641, 1150],
  b776: [776, 1150],
}

export const NAV_EDGES: ReadonlyArray<readonly [string, string]> = [
  // North lane
  ['gateAn', 'nLaneW'],
  ['nLaneW', 'nLaneM'],
  ['nLaneM', 'nLaneE'],
  ['nLaneE', 'gateK53'],
  ['nLaneM', 'nLaneS'],
  ['nLaneS', 'r766'],
  ['nLaneW', 'nWest'],
  ['nWest', 'r233'],
  // Main east–west path
  ['r92', 'r140'],
  ['r140', 'r233'],
  ['r233', 'r333'],
  ['r333', 'r454'],
  ['r454', 'r580'],
  ['r580', 'r676'],
  ['r676', 'r766'],
  ['r766', 'r810'],
  ['r810', 'r866'],
  ['r866', 'r938'],
  ['d140', 'r140'],
  ['c89', 'r92'],
  // West spine
  ['r233', 'w716'],
  ['w716', 'w776'],
  ['w776', 'w880'],
  ['w880', 'w946'],
  ['w946', 'w1111'],
  ['w1111', 'b233'],
  // South of Building E
  ['w716', 'e300'],
  ['e300', 'e350'],
  ['e350', 'e478'],
  ['e478', 's716'],
  ['r580', 's716'],
  // Garden and flagpole
  ['e350', 'gard760'],
  ['gard760', 'gard800'],
  ['gard760', 'gardE760'],
  ['gardE760', 'f450'],
  ['w946', 'flag'],
  ['flag', 'f450'],
  ['f450', 's950'],
  ['flag', 'b338'],
  // Centre spine
  ['s716', 's850'],
  ['s850', 's950'],
  ['s950', 'b580'],
  // East spine
  ['r810', 'e810_675'],
  ['e810_675', 'e776_675'],
  ['e776_675', 'e776_828'],
  ['e776_828', 'e776_892'],
  ['e776_892', 'e776_1040'],
  ['e776_1040', 'b776'],
  // Southern frontage
  ['b233', 'b338'],
  ['b338', 'b580'],
  ['b580', 'b641'],
  ['b641', 'b776'],
]

/** Location id → node where it is entered. */
export const NAV_ENTRANCES: Readonly<Record<string, string>> = {
  'cong-chinh': 'b338',
  'bien-ten-truong': 'b641',
  'khu-vuc-cot-co': 'flag',
  'vuon-welcome': 'gard800',
  'khu-a': 'w880',
  'hoi-truong-a': 'w776',
  'van-phong-doan': 'w1111',
  'khu-c': 'c89',
  'phong-y-te': 'r92',
  'khu-d': 'd140',
  'khu-e': 'e300',
  'hoi-truong-e': 'e478',
  'san-bong-ro': 'r333',
  'san-bong-da': 'r454',
  'nha-thi-dau': 'r676',
  'cong-an-thuong': 'gateAn',
  'bai-xe-may': 'r866',
  'ky-tuc-xa': 'r938',
  'cong-k53': 'gateK53',
  'thu-vien': 'r766',
  'khu-hieu-bo': 's716',
  'khu-h': 's850',
  'khu-f': 'e776_828',
  'due-digital-hub': 'e776_892',
  'khu-g': 'e776_1040',
}
