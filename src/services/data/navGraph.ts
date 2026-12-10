/**
 * Wayfinding data: GPS calibration + the walkable path network.
 * Coordinates share the SVG user space of MAP_VIEWBOX / Location.mapShape.
 *
 * ✎ EDIT HERE when better measurements are available:
 *   1. GEO_ANCHORS – recognisable spots (gate, court, a building corner) with
 *      their lat/lng and map x/y. Spread them across the campus and keep them
 *      off one straight line; more anchors average out errors.
 *   2. NAV_NODES / NAV_EDGES – walkway junctions and the paths between them,
 *      traced from the official map. Every edge is walkable in both directions.
 *   3. NAV_ENTRANCES – the node where each location is entered.
 */
import type { GeoAnchor } from '@/utils/geo'

/**
 * Landmarks matched between OpenStreetMap (© OpenStreetMap contributors, ODbL)
 * and this map. The map is NOT north-up: Ngũ Hành Sơn street (bottom edge)
 * runs north–south, so map-up is roughly east-north-east and map-left is north.
 * The least-squares fit gives ≈ 0.28 m per map unit and lands every anchor
 * within ~5–19 m of its map position (the traced map is not perfectly to scale
 * around Buildings A/C/D). Points measured on site with a phone (see the
 * "copy measured GPS points" button in the directions panel) can replace these.
 */
export const GEO_ANCHORS: readonly GeoAnchor[] = [
  { lat: 16.047549, lng: 108.238958, x: 319, y: 963 }, // main gate on Ngũ Hành Sơn
  { lat: 16.046406, lng: 108.239194, x: 807, y: 969 }, // Building G gate on Ngũ Hành Sơn
  { lat: 16.048001, lng: 108.240202, x: 294, y: 437 }, // basketball court
  { lat: 16.047764, lng: 108.240298, x: 422, y: 437 }, // football pitch
  { lat: 16.047257, lng: 108.240451, x: 600, y: 437 }, // sports hall
  { lat: 16.047501, lng: 108.240640, x: 572, y: 315 }, // An Thượng 16 street at the campus wall
  { lat: 16.048450, lng: 108.239200, x: 120, y: 792 }, // Buildings A + C
  { lat: 16.048406, lng: 108.239987, x: 100, y: 440 }, // Building D
]

/** True once GEO_ANCHORS come from real coordinates; otherwise the UI warns that GPS may be off. */
export const GEO_CALIBRATED = true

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
