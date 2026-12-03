/**
 * Campus location records — SAMPLE / PROTOTYPE DATA.
 *
 * ✔ Names and positions are traced from the official campus map (map-overview.jpg).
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
      'Cổng chính của trường nằm trên đường Ngũ Hành Sơn, phía nam khuôn viên. Đây là điểm bắt đầu gợi ý cho chuyến tham quan.',
      'The main gate opens onto Ngu Hanh Son Street on the south side of campus — the suggested starting point of the tour.',
    ),
    buildingOrArea: t('Mặt tiền đường Ngũ Hành Sơn', 'Ngu Hanh Son Street frontage'),
    mapShape: { kind: 'point', x: 338, y: 1178 },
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
    mapShape: { kind: 'point', x: 641, y: 1180 },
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
    mapShape: { kind: 'point', x: 358, y: 944 },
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
        [262, 812],
        [434, 812],
        [440, 892],
        [402, 892],
      ],
    },
    mapLabel: { x: 372, y: 858, fontSize: 13 },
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
    mapShape: { kind: 'rect', x: 94, y: 697, w: 132, h: 441, r: 2 },
    mapLabel: { y: 950, fontSize: 22 },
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
    mapShape: { kind: 'rect', x: 94, y: 750, w: 123, h: 52 },
    mapLabel: { fontSize: 13 },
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
    mapShape: { kind: 'rect', x: 94, y: 1085, w: 123, h: 53 },
    mapLabel: { fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'khu-c',
    name: t('Khu C', 'Building C'),
    category: 'academic',
    description: t('Dãy nhà ngoài cùng phía tây, nằm song song với Khu A.', 'The westernmost building, running parallel to Building A.'),
    floors: t('4 tầng', '4 floors'),
    rooms: numberedRooms('C', 8),
    mapShape: { kind: 'rect', x: 25, y: 697, w: 60, h: 441, r: 2 },
    mapLabel: { rotate: -90, fontSize: 20 },
    panoramaAsset: null,
  },
  {
    id: 'phong-y-te',
    name: t('Phòng Y tế', 'Medical room'),
    shortName: t('Y tế', 'Medical'),
    category: 'health',
    description: t('Phòng Y tế nằm phía bắc Khu C.', 'The medical room, located just north of Building C.'),
    mapShape: { kind: 'rect', x: 25, y: 619, w: 60, h: 61, r: 2 },
    mapLabel: { fontSize: 12 },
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
        [108, 470],
        [160, 470],
        [160, 560],
        [25, 560],
        [25, 515],
        [108, 515],
      ],
    },
    mapLabel: { x: 92, y: 538, fontSize: 20 },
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
    mapShape: { kind: 'rect', x: 240, y: 627, w: 323, h: 79, r: 2 },
    mapLabel: { x: 315, fontSize: 22 },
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
    mapShape: { kind: 'rect', x: 400, y: 630, w: 156, h: 57 },
    mapLabel: { fontSize: 14 },
    panoramaAsset: null,
  },

  // ── Sports & north side ──────────────────────────────────────────
  {
    id: 'san-bong-ro',
    name: t('Sân bóng rổ', 'Basketball court'),
    shortName: t('Bóng rổ', 'Basketball'),
    category: 'sports',
    description: t('Sân bóng rổ ngoài trời phía bắc khuôn viên.', 'Outdoor basketball court on the north side of campus.'),
    mapShape: { kind: 'rect', x: 298, y: 471, w: 70, h: 112, r: 2 },
    mapLabel: { rotate: -90, fontSize: 13 },
    panoramaAsset: null,
  },
  {
    id: 'san-bong-da',
    name: t('Sân bóng đá', 'Football field'),
    category: 'sports',
    description: t('Sân bóng đá cỏ nhân tạo cạnh sân bóng rổ.', 'Football pitch next to the basketball court.'),
    mapShape: { kind: 'rect', x: 375, y: 471, w: 158, h: 112, r: 2 },
    mapLabel: { fontSize: 15 },
    panoramaAsset: demoPano('san-bong-da'),
  },
  {
    id: 'nha-thi-dau',
    name: t('Nhà thi đấu', 'Sports hall'),
    category: 'sports',
    description: t(
      'Công trình mái vòm phía đông sân bóng đá, gần lối vào Đ. An Thượng 16. Tên và chức năng cần được Nhà trường xác nhận.',
      'Arched-roof building east of the football field, near the An Thuong 16 entrance. Name and function to be confirmed by the university.',
    ),
    mapShape: { kind: 'rect', x: 605, y: 478, w: 143, h: 102, r: 6 },
    mapLabel: { fontSize: 14 },
    panoramaAsset: null,
    needsVerification: true,
  },
  {
    id: 'cong-an-thuong',
    name: t('Cổng Đ. An Thượng 16', 'An Thuong 16 St. gate'),
    shortName: t('Cổng An Thượng', 'An Thuong gate'),
    category: 'entrance',
    description: t(
      'Lối vào phía bắc từ đường An Thượng 16. Theo sơ đồ, xe máy đi vào từ lối này đến bãi để xe máy.',
      'Northern entrance from An Thuong 16 Street. According to the map, motorbikes enter here and continue to the motorbike parking.',
    ),
    mapShape: { kind: 'point', x: 557, y: 318 },
    panoramaAsset: null,
  },
  {
    id: 'bai-xe-may',
    name: t('Bãi để xe máy', 'Motorbike parking'),
    shortName: t('Bãi xe', 'Parking'),
    category: 'parking',
    description: t(
      'Bãi để xe máy ở góc đông bắc, cạnh Ký túc xá. Xe vào từ Đ. An Thượng 16 và ra qua K53 Tôn Thất Thiệp.',
      'Motorbike parking in the north-east corner beside the dormitory. Enter from An Thuong 16 St., exit via K53 Ton That Thiep.',
    ),
    mapShape: { kind: 'rect', x: 822, y: 467, w: 88, h: 116, r: 2 },
    mapLabel: { fontSize: 13 },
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
        [822, 413],
        [958, 413],
        [958, 583],
        [918, 583],
        [918, 460],
        [822, 460],
      ],
    },
    mapLabel: { x: 890, y: 437, fontSize: 13 },
    panoramaAsset: null,
  },
  {
    id: 'cong-k53',
    name: t('Lối ra K53 Tôn Thất Thiệp', 'K53 Ton That Thiep exit'),
    shortName: t('Lối ra K53', 'K53 exit'),
    category: 'entrance',
    description: t('Lối ra phía bắc dẫn ra kiệt K53 Tôn Thất Thiệp.', 'Northern exit leading to the K53 Ton That Thiep alley.'),
    mapShape: { kind: 'point', x: 801, y: 318 },
    panoramaAsset: null,
  },

  // ── East side ────────────────────────────────────────────────────
  {
    id: 'thu-vien',
    name: t('Thư viện', 'Library'),
    category: 'library',
    description: t('Thư viện nằm phía bắc Khu Hiệu bộ.', 'The library, just north of the Rectorate Building.'),
    mapShape: { kind: 'rect', x: 718, y: 621, w: 84, h: 49, r: 2 },
    mapLabel: { fontSize: 13 },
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
        [620, 685],
        [765, 685],
        [765, 785],
        [718, 785],
        [718, 752],
        [620, 752],
      ],
    },
    mapLabel: { x: 692, y: 720, fontSize: 15 },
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
        [600, 785],
        [765, 785],
        [765, 920],
        [620, 920],
        [600, 900],
      ],
    },
    mapLabel: { fontSize: 20 },
    panoramaAsset: demoPano('khu-h'),
    featured: true,
  },
  {
    id: 'khu-f',
    name: t('Khu F', 'Building F'),
    category: 'academic',
    description: t('Tòa nhà phía đông Khu H, phía trên DUE Digital Hub.', 'Building east of Building H, above the DUE Digital Hub.'),
    mapShape: { kind: 'rect', x: 787, y: 795, w: 95, h: 65, r: 2 },
    mapLabel: { fontSize: 17 },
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
    mapShape: { kind: 'rect', x: 787, y: 860, w: 95, h: 65 },
    mapLabel: { fontSize: 12 },
    panoramaAsset: null,
  },
  {
    id: 'khu-g',
    name: t('Khu G', 'Building G'),
    category: 'academic',
    description: t('Tòa nhà lớn ở góc đông nam khuôn viên.', 'Large building in the south-east corner of campus.'),
    mapShape: { kind: 'rect', x: 787, y: 945, w: 159, h: 193, r: 2 },
    mapLabel: { fontSize: 22 },
    panoramaAsset: demoPano('khu-g'),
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
