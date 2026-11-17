/**
 * Location API.
 *
 * Today this resolves bundled sample data. To connect a real backend / CMS,
 * replace the bodies with HTTP calls (e.g. `fetch('/api/locations')`) — hooks
 * and components consume only these functions, so nothing else has to change.
 */
import type { Category, Location } from '@/types/location'
import { CATEGORIES } from './data/categories'
import { LOCATIONS } from './data/locations'

export class LocationNotFoundError extends Error {
  readonly id: string
  constructor(id: string) {
    super(`Location "${id}" not found`)
    this.name = 'LocationNotFoundError'
    this.id = id
  }
}

export const locationService = {
  async getLocations(): Promise<Location[]> {
    return LOCATIONS
  },

  async getLocation(id: string): Promise<Location> {
    const location = LOCATIONS.find((l) => l.id === id)
    if (!location) throw new LocationNotFoundError(id)
    return location
  },

  async getCategories(): Promise<Category[]> {
    return CATEGORIES
  },
}
