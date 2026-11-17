import type { Category, CategoryId } from '@/types/location'

/** Display order is the order of this array (used for grouping & filters). */
export const CATEGORIES: Category[] = [
  { id: 'academic', name: { vi: 'Khu giảng đường', en: 'Academic buildings' }, color: '#2E7D5B' },
  { id: 'hall', name: { vi: 'Hội trường', en: 'Auditoriums' }, color: '#2563EB' },
  { id: 'library', name: { vi: 'Thư viện', en: 'Library' }, color: '#0F766E' },
  { id: 'administration', name: { vi: 'Hành chính', en: 'Administration' }, color: '#17365D' },
  { id: 'student', name: { vi: 'Hoạt động sinh viên', en: 'Student life' }, color: '#C2410C' },
  { id: 'housing', name: { vi: 'Ký túc xá', en: 'Dormitory' }, color: '#7C3AED' },
  { id: 'sports', name: { vi: 'Thể thao', en: 'Sports' }, color: '#4D7C0F' },
  { id: 'health', name: { vi: 'Y tế', en: 'Health' }, color: '#DC2626' },
  { id: 'parking', name: { vi: 'Bãi đỗ xe', en: 'Parking' }, color: '#475569' },
  { id: 'entrance', name: { vi: 'Cổng ra vào', en: 'Entrances' }, color: '#0F172A' },
  { id: 'landmark', name: { vi: 'Cảnh quan', en: 'Landscape' }, color: '#15803D' },
]

export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>
