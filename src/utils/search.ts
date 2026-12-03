import type { LocalizedText, Location, Room } from '@/types/location'

/** Lower-case and strip Vietnamese diacritics so "thu vien" matches "Thư viện". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .trim()
}

/** The room a query names, by full code ("a203", "phòng A203") or by its special name. */
export function findRoom(location: Location, query: string): Room | undefined {
  const q = normalize(query)
  const parts = q.split(/\s+/)
  return location.rooms?.find(
    (r) => parts.includes(normalize(r.code)) || (q.length >= 4 && [r.name?.vi, r.name?.en].some((n) => n && normalize(n).includes(q))),
  )
}

export function matchesQuery(location: Location, query: string, l: (t: LocalizedText | undefined) => string): boolean {
  const q = normalize(query)
  if (!q) return true
  const haystack = [location.name.vi, location.name.en, location.shortName?.vi, location.shortName?.en, l(location.buildingOrArea), location.id, ...(location.rooms ?? []).flatMap((r) => [`phòng ${r.code}`, `room ${r.code}`, r.name?.vi, r.name?.en])]
    .filter(Boolean)
    .map((s) => normalize(s as string))
    .join(' | ')
  return q.split(/\s+/).every((part) => haystack.includes(part))
}
