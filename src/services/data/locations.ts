/**
 * Campus location records — SAMPLE / PROTOTYPE DATA.
 *
 * ✔ Names and positions are traced from the official campus map (map-overview-new.jpg).
 * ✎ Descriptions only state what the map itself shows; replace them with verified copy.
 * ✎ Every media reference using `placeholder:` renders a generated, clearly-labelled
 *   placeholder. Replace it with a real URL, e.g. `/media/khu-a/01.jpg`.
 * ✎ `panoramaAsset` must only be set when a real 360° equirectangular image exists.
 *   The placeholder spheres below exist only so the 360° viewer can be demonstrated.
 * ✎ `TOUR_EDGES` are sample walking connections based on map adjacency.
 */
import type { LocalizedText, Location, MediaImage, Room } from '@/types/location'

type LocationSeed = Omit<Location, 'thumbnail' | 'images' | 'tourConnections'> & {
  /** Number of placeholder photos to generate (ignored when `images` is provided). */
  photoCount?: number
  images?: MediaImage[]
  thumbnail?: string
}

const t = (vi: string, en: string): LocalizedText => ({ vi, en })

/** Placeholder sphere (demo only). Swap for `{ src: '/media/<id>/pano.jpg', northOffset: 0 }`. */
const demoPano = (id: string) => ({ src: `placeholder:pano:${id}`, northOffset: 0 })

/** Real room photos by room code, e.g. A203: ['/media/rooms/A203.jpg']. Others show a placeholder. */
const ROOM_PHOTOS: Record<string, string[]> = {}

const room = (code: string, floor: number, name?: LocalizedText): Room => ({
  code,
  floor,
  name,
  images: (ROOM_PHOTOS[code] ?? [`placeholder:photo:room:${code}`]).map((src) => ({ src })),
})

/** ASSUMED numbering <building><floor><nn>, e.g. A203 — confirm against the door signs. */
const numberedRooms = (building: string, perFloor: number, firstOnGround = 1): Room[] =>
  [1, 2, 3, 4].flatMap((floor) =>
    Array.from({ length: perFloor }, (_, i) => room(`${building}${floor}${String(i + (floor === 1 ? firstOnGround : 1)).padStart(2, '0')}`, floor)),
  )

const SEEDS: LocationSeed[] = [
  // ── Entrance & front campus ──────────────────────────────────────
  {
    id: 'cong-chinh',
    name: t('Cổng chính – 71 Ngũ Hành Sơn', 'Main gate – 71 Ngu Hanh Son'),
    shortName: t('Cổng chính', 'Main gate'),
    category: 'entrance',
    description: t(
      'Cổng chính của trường nằm trên đường Ngũ Hành Sơn, phía nam khuôn viên. Đây là điểm bắt đầu gợi ý cho chuyến tham quan. Theo sơ đồ, không di chuyển xe máy vào cổng chính.',
      'The main gate opens onto Ngu Hanh Son Street on the south side of campus — the suggested starting point of the tour. According to the map, motorbikes must not use the main gate.',
    ),
    buildingOrArea: t('Mặt tiền đường Ngũ Hành Sơn', 'Ngu Hanh Son Street frontage'),
    mapShape: { kind: 'point', x: 319, y: 963 },
    panoramaAsset: demoPano('cong-chinh'),
    featured: true,
  },
  {
    id: 'bien-ten-truong',
    name: t('Biển tên trường', 'University name sign'),
    category: 'landmark',
    description: t(
      'Biển tên Trường Đại học Kinh tế đặt dọc mặt tiền đường Ngũ Hành Sơn.',
      'The University of Economics name sign along the Ngu Hanh Son Street frontage.',
    ),
    mapShape: { kind: 'point', x: 664, y: 960 },
    panoramaAsset: null,
    photoCount: 2,
  },
  {
    id: 'khu-vuc-cot-co',
    name: t('Khu vực cột cờ', 'Flagpole area'),
    category: 'landmark',
    description: t(
      'Khu vực cột cờ nằm trên lối đi nối từ Khu A ra sân trước.',
      'The flagpole stands on the walkway leading from Building A to the front yard.',
    ),
    mapShape: { kind: 'point', x: 285, y: 801 },
    panoramaAsset: demoPano('khu-vuc-cot-co'),
  },
  {
    id: 'vuon-welcome',
    name: t('Vườn “Welcome to DUE”', '“Welcome to DUE” garden'),
    shortName: t('Welcome to DUE', 'Welcome to DUE'),
    category: 'landmark',
    description: t(
      'Khu cây xanh với dòng chữ “Welcome to DUE” ở trung tâm sân trường, giữa Khu A, Khu E và Khu H.',
      'A landscaped garden bearing the words “Welcome to DUE” in the central courtyard between Buildings A, E and H.',
    ),
    mapShape: {
      kind: 'polygon',
      points: [
        [214, 708],
        [339, 708],
        [339, 764],
        [311, 764],
        [214, 724],
      ],
    },
    mapLabel: { x: 282, y: 726, fontSize: 13 },
    panoramaAsset: demoPano('vuon-welcome'),
    featured: true,
  },

  // ── West wing ────────────────────────────────────────────────────
  {
    id: 'khu-a',
    name: t('Khu A', 'Building A'),
    category: 'academic',
    description: t(
      'Dãy nhà phía tây khuôn viên, hướng ra sân trường. Theo sơ đồ, Hội trường A nằm ở tầng 4 và Văn phòng Đoàn ở tầng 1.',
      'The west-wing building facing the central courtyard. According to the campus map, Hall A is on the 4th floor and the Youth Union Office on the 1st floor.',
    ),
    mapShape: { kind: 'rect', x: 98, y: 649, w: 92, h: 286, r: 2 },
    mapLabel: { y: 805, fontSize: 22 },
    floors: t('4 tầng', '4 floors'),
    rooms: numberedRooms('A', 8),
    facilities: [t('Hội trường A (tầng 4)', 'Hall A (4th floor)'), t('Văn phòng Đoàn (tầng 1)', 'Youth Union Office (1st floor)')],
    panoramaAsset: demoPano('khu-a'),
    featured: true,
  },
  {
    id: 'hoi-truong-a',
    name: t('Hội trường A', 'Hall A'),
    category: 'hall',
    parentId: 'khu-a',
    description: t('Hội trường nằm tại tầng 4, Khu A.', 'Auditorium on the 4th floor of Building A.'),
    buildingOrArea: t('Khu A', 'Building A'),
    floors: t('Tầng 4', '4th floor'),
    mapShape: { kind: 'rect', x: 98, y: 686, w: 86, h: 46 },
    mapLabel: { fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'van-phong-doan',
    name: t('Văn phòng Đoàn', 'Youth Union Office'),
    category: 'student',
    parentId: 'khu-a',
    description: t('Văn phòng Đoàn trường đặt tại tầng 1, Khu A.', 'The Youth Union Office on the 1st floor of Building A.'),
    buildingOrArea: t('Khu A', 'Building A'),
    floors: t('Tầng 1', '1st floor'),
    mapShape: { kind: 'rect', x: 98, y: 893, w: 86, h: 42 },
    mapLabel: { fontSize: 12 },
    shortName: t('VP Đoàn', 'Youth Union'),
    panoramaAsset: null,
  },
  {
    id: 'khu-c',
    name: t('Khu C', 'Building C'),
    category: 'academic',
    description: t('Dãy nhà ngoài cùng phía tây, nằm song song với Khu A.', 'The westernmost building, running parallel to Building A.'),
    floors: t('4 tầng', '4 floors'),
    rooms: numberedRooms('C', 8),
    mapShape: { kind: 'rect', x: 51, y: 649, w: 42, h: 286, r: 2 },
    mapLabel: { rotate: -90, fontSize: 18 },
    panoramaAsset: null,
  },
  {
    id: 'phong-y-te',
    name: t('Phòng Y tế', 'Medical room'),
    shortName: t('Y tế', 'Medical'),
    category: 'health',
    description: t('Phòng Y tế nằm phía bắc FLIC, cạnh Sảnh A.', 'The medical room, north of FLIC and beside Lobby A.'),
    mapShape: { kind: 'rect', x: 50, y: 518, w: 43, h: 61, r: 2 },
    mapLabel: { fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'flic',
    name: t('FLIC', 'FLIC'),
    category: 'student',
    description: t('FLIC nằm giữa Phòng Y tế và Khu C, cạnh Sảnh A.', 'FLIC, between the medical room and Building C, beside Lobby A.'),
    mapShape: { kind: 'rect', x: 50, y: 581, w: 43, h: 61, r: 2 },
    mapLabel: { fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'sanh-a',
    name: t('Sảnh A', 'Lobby A'),
    category: 'academic',
    description: t('Sảnh A nằm phía bắc Khu A.', 'Lobby A, just north of Building A.'),
    mapShape: { kind: 'rect', x: 98, y: 518, w: 92, h: 124, r: 2 },
    mapLabel: { fontSize: 15 },
    panoramaAsset: null,
  },
  {
    id: 'khu-d',
    name: t('Khu D', 'Building D'),
    category: 'academic',
    description: t('Tòa nhà ở góc tây bắc khuôn viên, cạnh sân bóng rổ.', 'Building in the north-west corner of campus, beside the basketball court.'),
    mapShape: {
      kind: 'polygon',
      points: [
        [108, 377],
        [144, 377],
        [144, 501],
        [51, 501],
        [51, 468],
        [108, 468],
      ],
    },
    mapLabel: { x: 97, y: 485, fontSize: 18 },
    panoramaAsset: null,
  },
  {
    id: 'khu-e',
    name: t('Khu E', 'Building E'),
    category: 'academic',
    description: t(
      'Tòa nhà nằm giữa khu thể thao và sân trường, có Hội trường E ở phía đông.',
      'Building between the sports grounds and the central courtyard, with Hall E at its east end.',
    ),
    mapShape: { kind: 'rect', x: 249, y: 561, w: 273, h: 56, r: 2 },
    mapLabel: { x: 331, fontSize: 22 },
    floors: t('4 tầng', '4 floors'),
    // E101 is the meeting room, so the five ordinary ground-floor rooms start at E102.
    rooms: [room('E101', 1, t('Phòng họp E101', 'Meeting room E101')), ...numberedRooms('E', 5, 2)],
    facilities: [t('Hội trường E (tầng 1)', 'Hall E (1st floor)'), t('Phòng họp E101 (tầng 1)', 'Meeting room E101 (1st floor)')],
    panoramaAsset: demoPano('khu-e'),
    featured: true,
  },
  {
    id: 'hoi-truong-e',
    name: t('Hội trường E', 'Hall E'),
    category: 'hall',
    parentId: 'khu-e',
    description: t('Hội trường nằm tại tầng 1, Khu E.', 'Auditorium on the 1st floor of Building E.'),
    buildingOrArea: t('Khu E', 'Building E'),
    floors: t('Tầng 1', '1st floor'),
    mapShape: { kind: 'rect', x: 407, y: 561, w: 111, h: 43 },
    mapLabel: { fontSize: 13 },
    panoramaAsset: null,
  },

  // ── Sports & north side ──────────────────────────────────────────
  {
    id: 'san-bong-ro',
    name: t('Sân bóng rổ', 'Basketball court'),
    shortName: t('Bóng rổ', 'Basketball'),
    category: 'sports',
    description: t('Sân bóng rổ ngoài trời phía bắc khuôn viên.', 'Outdoor basketball court on the north side of campus.'),
    mapShape: { kind: 'rect', x: 257, y: 377, w: 74, h: 120, r: 2 },
    mapLabel: { rotate: -90, fontSize: 13 },
    panoramaAsset: null,
  },
  {
    id: 'san-bong-da',
    name: t('Sân bóng đá', 'Football field'),
    category: 'sports',
    description: t('Sân bóng đá cỏ nhân tạo cạnh sân bóng rổ.', 'Football pitch next to the basketball court.'),
    mapShape: { kind: 'rect', x: 338, y: 377, w: 168, h: 120, r: 2 },
    mapLabel: { fontSize: 15 },
    panoramaAsset: demoPano('san-bong-da'),
  },
  {
    id: 'nha-thi-dau',
    name: t('Nhà thi đấu đa năng', 'Multi-purpose sports hall'),
    category: 'sports',
    description: t('Nhà thi đấu đa năng nằm phía đông sân bóng đá, phía bắc Thư viện.', 'The multi-purpose sports hall, east of the football field and north of the Library.'),
    mapShape: {
      kind: 'polygon',
      points: [
        [567, 377],
        [616, 377],
        [630, 403],
        [637, 437],
        [630, 472],
        [618, 497],
        [567, 497],
      ],
    },
    mapLabel: { rotate: -90, fontSize: 14 },
    shortName: t('Nhà thi đấu', 'Sports hall'),
    panoramaAsset: null,
  },
  {
    id: 'cong-an-thuong',
    name: t('Lối ra Đ. An Thượng 16', 'An Thuong 16 St. exit'),
    shortName: t('Lối ra An Thượng', 'An Thuong exit'),
    category: 'entrance',
    description: t(
      'Lối ra xe máy phía bắc dẫn ra đường An Thượng 16.',
      'Northern motorbike exit onto An Thuong 16 Street.',
    ),
    mapShape: { kind: 'point', x: 572, y: 315 },
    panoramaAsset: null,
  },
  {
    id: 'bai-xe-may',
    name: t('Bãi để xe máy (KTX)', 'Dormitory motorbike parking'),
    shortName: t('Xe KTX', 'Dorm P'),
    category: 'parking',
    description: t(
      'Bãi để xe máy cạnh Ký túc xá, ở góc đông bắc khuôn viên. Xe vào từ Cổng Khu G và ra qua Đ. An Thượng 16 hoặc K53 Tôn Thất Thiệp.',
      'Motorbike parking beside the dormitory in the north-east corner. Enter from the Building G gate; exit via An Thuong 16 St. or K53 Ton That Thiep.',
    ),
    mapShape: { kind: 'rect', x: 846, y: 412, w: 61, h: 140, r: 2 },
    mapLabel: { fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'ky-tuc-xa',
    name: t('Ký túc xá', 'Dormitory'),
    category: 'housing',
    description: t('Ký túc xá sinh viên ở góc đông bắc khuôn viên.', 'Student dormitory in the north-east corner of campus.'),
    mapShape: {
      kind: 'polygon',
      points: [
        [846, 375],
        [941, 375],
        [941, 552],
        [913, 552],
        [913, 407],
        [846, 407],
      ],
    },
    mapLabel: { x: 893, y: 391, fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'cong-k53',
    name: t('Lối ra K53 Tôn Thất Thiệp', 'K53 Ton That Thiep exit'),
    shortName: t('Lối ra K53', 'K53 exit'),
    category: 'entrance',
    description: t('Lối ra phía bắc dẫn ra kiệt K53 Tôn Thất Thiệp.', 'Northern exit leading to the K53 Ton That Thiep alley.'),
    mapShape: { kind: 'point', x: 708, y: 315 },
    panoramaAsset: null,
  },

  // ── East side ────────────────────────────────────────────────────
  {
    id: 'thu-vien',
    name: t('Thư viện', 'Library'),
    category: 'library',
    description: t('Thư viện nằm phía bắc Khu Hiệu bộ.', 'The library, just north of the Rectorate Building.'),
    mapShape: { kind: 'rect', x: 567, y: 519, w: 110, h: 33, r: 2 },
    mapLabel: { fontSize: 14 },
    panoramaAsset: demoPano('thu-vien'),
    featured: true,
  },
  {
    id: 'khu-hieu-bo',
    name: t('Khu Hiệu bộ', 'Rectorate Building'),
    category: 'administration',
    description: t('Khu Hiệu bộ nằm giữa Thư viện và Khu H.', 'The Rectorate Building, between the Library and Building H.'),
    mapShape: {
      kind: 'polygon',
      points: [
        [567, 561],
        [677, 561],
        [677, 632],
        [645, 632],
        [645, 617],
        [567, 617],
      ],
    },
    mapLabel: { x: 622, y: 589, fontSize: 14 },
    panoramaAsset: null,
  },
  {
    id: 'khu-h',
    name: t('Khu H – Tòa nhà hành chính', 'Building H – Administration Building'),
    shortName: t('Khu H', 'Building H'),
    category: 'administration',
    description: t('Tòa nhà hành chính của trường, nằm phía đông sân trường.', 'The university administration building on the east side of the courtyard.'),
    mapShape: {
      kind: 'polygon',
      points: [
        [567, 632],
        [677, 632],
        [677, 726],
        [572, 726],
        [567, 722],
      ],
    },
    mapLabel: { fontSize: 18 },
    panoramaAsset: demoPano('khu-h'),
    featured: true,
  },
  {
    id: 'khu-f',
    name: t('Khu F', 'Building F'),
    category: 'academic',
    description: t('Tòa nhà phía đông Khu H, phía trên DUE Digital Hub.', 'Building east of Building H, above the DUE Digital Hub.'),
    mapShape: { kind: 'rect', x: 698, y: 638, w: 66, h: 46, r: 2 },
    mapLabel: { fontSize: 14 },
    facilities: [t('DUE Digital Hub', 'DUE Digital Hub')],
    panoramaAsset: null,
  },
  {
    id: 'due-digital-hub',
    name: t('DUE Digital Hub', 'DUE Digital Hub'),
    shortName: t('Digital Hub', 'Digital Hub'),
    category: 'student',
    parentId: 'khu-f',
    description: t('DUE Digital Hub nằm tại Khu F.', 'The DUE Digital Hub, located in Building F.'),
    buildingOrArea: t('Khu F', 'Building F'),
    mapShape: { kind: 'rect', x: 698, y: 684, w: 66, h: 45 },
    mapLabel: { fontSize: 11 },
    panoramaAsset: null,
  },
  {
    id: 'khu-g',
    name: t('Khu G', 'Building G'),
    category: 'academic',
    description: t('Tòa nhà ở góc đông nam khuôn viên, phía đông bãi để xe sân Khu G.', 'Building in the south-east corner of campus, east of the Building G yard parking.'),
    mapShape: { kind: 'rect', x: 846, y: 773, w: 91, h: 135, r: 2 },
    mapLabel: { fontSize: 18 },
    panoramaAsset: demoPano('khu-g'),
  },
  {
    id: 'bai-xe-khu-g',
    name: t('Bãi để xe (sân Khu G)', 'Parking (Building G yard)'),
    shortName: t('Bãi xe sân Khu G', 'Building G parking'),
    category: 'parking',
    description: t('Bãi để xe tại sân Khu G, đi vào từ Cổng Khu G.', 'Parking in the Building G yard, reached from the Building G gate.'),
    mapShape: { kind: 'rect', x: 567, y: 772, w: 198, h: 136, r: 2 },
    mapLabel: { fontSize: 15 },
    panoramaAsset: null,
  },
  {
    id: 'cong-khu-g',
    name: t('Cổng Khu G', 'Building G gate'),
    category: 'entrance',
    description: t(
      'Lối vào dành cho xe máy từ đường Ngũ Hành Sơn, dẫn đến bãi để xe sân Khu G và bãi để xe máy Ký túc xá.',
      'Motorbike entrance from Ngu Hanh Son Street, leading to the Building G yard parking and the dormitory motorbike parking.',
    ),
    mapShape: { kind: 'point', x: 807, y: 969 },
    panoramaAsset: null,
  },
]

/**
 * Sample walking connections (undirected) used for tour hotspots.
 * Based on adjacency on the campus map — verify on site before publishing.
 */
const TOUR_EDGES: ReadonlyArray<readonly [string, string]> = [
  ['cong-chinh', 'khu-vuc-cot-co'],
  ['cong-chinh', 'bien-ten-truong'],
  ['cong-chinh', 'khu-a'],
  ['bien-ten-truong', 'khu-g'],
  ['bien-ten-truong', 'khu-h'],
  ['khu-vuc-cot-co', 'khu-a'],
  ['khu-vuc-cot-co', 'vuon-welcome'],
  ['vuon-welcome', 'khu-a'],
  ['vuon-welcome', 'khu-e'],
  ['vuon-welcome', 'khu-h'],
  ['vuon-welcome', 'khu-hieu-bo'],
  ['khu-a', 'hoi-truong-a'],
  ['khu-a', 'van-phong-doan'],
  ['khu-a', 'khu-c'],
  ['khu-a', 'khu-e'],
  ['khu-c', 'phong-y-te'],
  ['phong-y-te', 'khu-d'],
  ['phong-y-te', 'khu-e'],
  ['phong-y-te', 'flic'],
  ['flic', 'khu-c'],
  ['flic', 'sanh-a'],
  ['sanh-a', 'khu-a'],
  ['sanh-a', 'khu-e'],
  ['khu-d', 'san-bong-ro'],
  ['khu-e', 'hoi-truong-e'],
  ['khu-e', 'san-bong-ro'],
  ['khu-e', 'san-bong-da'],
  ['san-bong-ro', 'san-bong-da'],
  ['san-bong-da', 'nha-thi-dau'],
  ['nha-thi-dau', 'cong-an-thuong'],
  ['nha-thi-dau', 'thu-vien'],
  ['cong-an-thuong', 'bai-xe-may'],
  ['bai-xe-may', 'ky-tuc-xa'],
  ['bai-xe-may', 'cong-k53'],
  ['bai-xe-may', 'thu-vien'],
  ['ky-tuc-xa', 'cong-k53'],
  ['thu-vien', 'khu-hieu-bo'],
  ['thu-vien', 'khu-f'],
  ['khu-hieu-bo', 'khu-h'],
  ['khu-h', 'khu-f'],
  ['khu-h', 'khu-g'],
  ['khu-f', 'due-digital-hub'],
  ['due-digital-hub', 'khu-g'],
  ['khu-g', 'bai-xe-khu-g'],
  ['bai-xe-khu-g', 'cong-khu-g'],
  ['cong-khu-g', 'bai-xe-may'],
]

function buildConnections(): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const [a, b] of TOUR_EDGES) {
    map.set(a, [...(map.get(a) ?? []), b])
    map.set(b, [...(map.get(b) ?? []), a])
  }
  return map
}

function placeholderImages(id: string, count: number): MediaImage[] {
  return Array.from({ length: count }, (_, i) => ({ src: `placeholder:photo:${id}:${i + 1}` }))
}

const connections = buildConnections()

/** Array order = suggested walking order (used for previous / next in the tour). */
export const LOCATIONS: Location[] = SEEDS.map(({ photoCount = 3, images, thumbnail, ...seed }) => {
  const gallery = images ?? placeholderImages(seed.id, photoCount)
  return {
    ...seed,
    images: gallery,
    thumbnail: thumbnail ?? gallery[0]?.src ?? `placeholder:photo:${seed.id}:1`,
    tourConnections: connections.get(seed.id) ?? [],
  }
})

/** Where "Start the tour" lands. */
export const TOUR_START_ID = 'cong-chinh'
