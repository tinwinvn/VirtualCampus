import { useCallback } from 'react'
import { CATEGORY_BY_ID } from '@/services/data/categories'
import type { Location } from '@/types/location'
import { isPlaceholder, placeholderPanorama, placeholderPhoto } from '@/utils/placeholder'
import { useLanguage } from './useLanguage'

export interface PhotoOptions {
  width?: number
  height?: number
  minimal?: boolean
  /** Override the caption printed on the placeholder. */
  title?: string
}

/**
 * Resolves media references of a Location into displayable URLs.
 * Real URLs pass through; `placeholder:` references become generated,
 * clearly-labelled placeholder images in the active language.
 */
export function useMedia() {
  const { t, l } = useLanguage()

  const photo = useCallback(
    (src: string, location?: Location, opts: PhotoOptions = {}) => {
      if (!isPlaceholder(src)) return src
      return placeholderPhoto({
        seed: src,
        title: opts.title ?? (location ? l(location.name) : ''),
        badge: t.placeholder.photo,
        note: t.placeholder.replace,
        accent: location ? CATEGORY_BY_ID[location.category].color : undefined,
        width: opts.width ?? 1600,
        height: opts.height ?? 1000,
        minimal: opts.minimal,
      })
    },
    [t, l],
  )

  const panorama = useCallback(
    (location: Location) => {
      const asset = location.panoramaAsset
      if (!asset) return null
      if (!isPlaceholder(asset.src)) return asset.src
      return placeholderPanorama({
        seed: asset.src,
        title: l(location.name),
        badge: t.placeholder.panorama,
        note: t.placeholder.replace,
        accent: CATEGORY_BY_ID[location.category].color,
        compass: t.placeholder,
        northOffset: asset.northOffset ?? 0,
      })
    },
    [t, l],
  )

  return { photo, panorama }
}
