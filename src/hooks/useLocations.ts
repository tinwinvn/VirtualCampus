import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { locationService } from '@/services/locationService'
import type { Category, CategoryId, Location } from '@/types/location'

export const locationKeys = {
  all: ['locations'] as const,
  categories: ['categories'] as const,
}

/** All campus locations (shared cache for map, tour, home & about). */
export function useLocations() {
  return useQuery({ queryKey: locationKeys.all, queryFn: locationService.getLocations })
}

export function useCategories() {
  return useQuery({ queryKey: locationKeys.categories, queryFn: locationService.getCategories })
}

export interface CampusIndex {
  locations: Location[]
  byId: Map<string, Location>
  categories: Category[]
  categoryById: Map<CategoryId, Category>
}

/**
 * Convenience hook: locations + categories with lookup maps.
 * Derived from the list query so a single fetch feeds every page.
 */
export function useCampus() {
  const locationsQuery = useLocations()
  const categoriesQuery = useCategories()

  const data = useMemo<CampusIndex | undefined>(() => {
    if (!locationsQuery.data || !categoriesQuery.data) return undefined
    return {
      locations: locationsQuery.data,
      byId: new Map(locationsQuery.data.map((l) => [l.id, l])),
      categories: categoriesQuery.data,
      categoryById: new Map(categoriesQuery.data.map((c) => [c.id, c])),
    }
  }, [locationsQuery.data, categoriesQuery.data])

  return {
    data,
    isLoading: locationsQuery.isLoading || categoriesQuery.isLoading,
    isError: locationsQuery.isError || categoriesQuery.isError,
    refetch: () => {
      void locationsQuery.refetch()
      void categoriesQuery.refetch()
    },
  }
}
