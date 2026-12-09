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
  { lat: 16.048600, lng: 108.243700, x: 319, y: 963 }, // main gate (south)
  { lat: 16.048600, lng: 108.245068, x: 807, y: 963 }, // Building G gate (south-east)
  { lat: 16.050346, lng: 108.244791, x: 708, y: 315 }, // K53 gate (north)
]

/** False while GEO_ANCHORS are placeholders; the UI warns that GPS may be off. */
export const GEO_CALIBRATED = false

export const NAV_NODES: Readonly<Record<string, readonly [number, number]>> = {
  gateAn: [572, 315],
  gateK53: [708, 315],
  nAn: [572, 367],
  nK53: [708, 367],
  r195: [39, 508],
  r300: [98, 508],
  r485: [203, 508],
  r646: [294, 508],
  r872: [422, 508],
  r1085: [543, 508],
  r1190: [602, 508],
  r1230: [625, 508],
  r1340: [687, 508],
  r1377: [708, 508],
  r1580: [823, 508],
  ktx: [823, 392],
  y1003: [39, 549],
  y1113: [39, 611],
  y1430: [39, 790],
  w1058: [203, 580],
  w1150: [203, 632],
  w1286: [203, 709],
  w1450: [203, 802],
  w1650: [203, 915],
  b485: [203, 949],
  e650: [296, 632],
  e944: [463, 632],
  e1085: [543, 632],
  gard: [277, 632],
  gardN: [277, 694],
  flag: [313, 802],
  s1074: [543, 589],
  s1230: [543, 677],
  s1360: [543, 751],
  s1450: [543, 802],
  b1085: [543, 949],
  e1340_1202: [687, 661],
  e1340_1282: [687, 707],
  e1340: [687, 751],
  m1360: [807, 751],
  m1518: [807, 840],
  b1552: [807, 949],
  gateG: [807, 969],
  gYard: [777, 840],
  gDoor: [834, 840],
  p1360: [873, 751],
  p1030: [873, 564],
  p1580: [823, 564],
  b690: [319, 949],
  b1300: [664, 949],
}

export const NAV_EDGES: ReadonlyArray<readonly [string, string]> = [
  ['gateAn', 'nAn'],
  ['nAn', 'nK53'],
  ['nK53', 'gateK53'],
  ['nK53', 'r1377'],
  ['r195', 'r300'],
  ['r300', 'r485'],
  ['r485', 'r646'],
  ['r646', 'r872'],
  ['r872', 'r1085'],
  ['r1085', 'r1190'],
  ['r1190', 'r1230'],
  ['r1230', 'r1340'],
  ['r1340', 'r1377'],
  ['r1377', 'r1580'],
  ['r1580', 'ktx'],
  ['r195', 'y1003'],
  ['y1003', 'y1113'],
  ['y1113', 'y1430'],
  ['r485', 'w1058'],
  ['w1058', 'w1150'],
  ['w1150', 'w1286'],
  ['w1286', 'w1450'],
  ['w1450', 'w1650'],
  ['w1650', 'b485'],
  ['w1150', 'gard'],
  ['gard', 'e650'],
  ['e650', 'e944'],
  ['e944', 'e1085'],
  ['gard', 'gardN'],
  ['w1450', 'flag'],
  ['flag', 's1450'],
  ['r1085', 's1074'],
  ['s1074', 'e1085'],
  ['e1085', 's1230'],
  ['s1230', 's1360'],
  ['s1360', 's1450'],
  ['s1450', 'b1085'],
  ['r1340', 'e1340_1202'],
  ['e1340_1202', 'e1340_1282'],
  ['e1340_1282', 'e1340'],
  ['e1340', 's1360'],
  ['e1340', 'm1360'],
  ['m1360', 'm1518'],
  ['m1518', 'b1552'],
  ['b1552', 'gateG'],
  ['gYard', 'm1518'],
  ['m1518', 'gDoor'],
  ['m1360', 'p1360'],
  ['p1360', 'p1030'],
  ['p1030', 'p1580'],
  ['p1580', 'r1580'],
  ['b485', 'b690'],
  ['b690', 'b1085'],
  ['b1085', 'b1300'],
  ['b1300', 'b1552'],
]

/** Location id → node where it is entered. */
export const NAV_ENTRANCES: Readonly<Record<string, string>> = {
  'cong-chinh': 'b690',
  'bien-ten-truong': 'b1300',
  'khu-vuc-cot-co': 'flag',
  'vuon-welcome': 'gardN',
  'khu-a': 'w1450',
  'hoi-truong-a': 'w1286',
  'van-phong-doan': 'w1650',
  'khu-c': 'y1430',
  'phong-y-te': 'y1003',
  flic: 'y1113',
  'sanh-a': 'w1058',
  'khu-d': 'r300',
  'khu-e': 'e650',
  'hoi-truong-e': 'e944',
  'san-bong-ro': 'r646',
  'san-bong-da': 'r872',
  'nha-thi-dau': 'r1190',
  'cong-an-thuong': 'gateAn',
  'bai-xe-may': 'r1580',
  'ky-tuc-xa': 'ktx',
  'cong-k53': 'gateK53',
  'thu-vien': 'r1230',
  'khu-hieu-bo': 's1074',
  'khu-h': 's1230',
  'khu-f': 'e1340_1202',
  'due-digital-hub': 'e1340_1282',
  'khu-g': 'gDoor',
  'bai-xe-khu-g': 'gYard',
  'cong-khu-g': 'gateG',
}
