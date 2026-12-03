/**
 * Shared information model.
 * The campus map and the virtual tour both read the *same* Location records.
 */

export type Language = 'vi' | 'en'

/** Text available in every supported interface language. */
export type LocalizedText = Record<Language, string>

export type CategoryId =
  | 'academic'
  | 'hall'
  | 'library'
  | 'administration'
  | 'student'
  | 'housing'
  | 'sports'
  | 'health'
  | 'parking'
  | 'entrance'
  | 'landmark'

export interface Category {
  id: CategoryId
  name: LocalizedText
  /** Fill colour of the category on the campus map (white text must stay ≥ 4.5:1). */
  color: string
}

/**
 * Geometry on the campus map. Coordinates are in the SVG user space of
 * `MAP_VIEWBOX` (traced from map-overview.jpg, 1 unit ≈ 1 source pixel).
 */
export type MapShape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number }
  | { kind: 'polygon'; points: ReadonlyArray<readonly [number, number]> }
  | { kind: 'point'; x: number; y: number }

export interface MapLabel {
  /** Override label anchor (defaults to the shape centre). */
  x?: number
  y?: number
  rotate?: number
  fontSize?: number
}

export interface MediaImage {
  /** URL of the image, or `placeholder:<seed>` to render a generated placeholder. */
  src: string
  caption?: LocalizedText
}

export interface PanoramaAsset {
  /** Equirectangular 2:1 image URL, or `placeholder:<seed>` for a generated demo sphere. */
  src: string
  /**
   * Yaw (degrees) inside the panorama image that faces campus-map "north" (map up).
   * Hotspot directions are derived from map geometry + this offset.
   */
  northOffset?: number
}

export interface Room {
  code: string
  floor: number
  /** Set for rooms with a special function; ordinary rooms are shown by code. */
  name?: LocalizedText
  images: MediaImage[]
}

export interface Location {
  id: string
  name: LocalizedText
  /** Short label printed on the map (falls back to `name`). */
  shortName?: LocalizedText
  category: CategoryId
  description: LocalizedText
  buildingOrArea?: LocalizedText
  /** Parent location id when this location sits inside another (e.g. a hall inside a building). */
  parentId?: string
  mapShape: MapShape
  mapLabel?: MapLabel
  thumbnail: string
  images: MediaImage[]
  /** Only set when a real panoramic asset exists. `null` = regular-photo location. */
  panoramaAsset: PanoramaAsset | null
  /** IDs of locations reachable from here in the virtual tour. */
  tourConnections: string[]
  floors?: LocalizedText
  facilities?: LocalizedText[]
  /** Indoor rooms. Directions lead to the building entrance, then name the floor. */
  rooms?: Room[]
  featured?: boolean
  /** True when the name/function could not be confirmed from the source map. */
  needsVerification?: boolean
}
