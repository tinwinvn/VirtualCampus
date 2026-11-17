import type { LocalizedText, Location } from '@/types/location'

/** Lower-case and strip Vietnamese diacritics so "thu vien" matches "Thư viện". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .trim()
}

export function matchesQuery(location: Location, query: string, l: (t: LocalizedText | undefined) => string): boolean {
  const q = normalize(query)
  if (!q) return true
  const haystack = [location.name.vi, location.name.en, location.shortName?.vi, location.shortName?.en, l(location.buildingOrArea), location.id]
    .filter(Boolean)
    .map((s) => normalize(s as string))
    .join(' | ')
  return q.split(/\s+/).every((part) => haystack.includes(part))
}
