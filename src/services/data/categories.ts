import type { Category, CategoryId } from '@/types/location'

/**
 * Display order is the order of this array (used for grouping & filters).
 * Academic, auditorium, student-life and landscape colours come from the DUE logo
 * (blue, navy, orange, green); every colour keeps white labels at ≥ 4.5:1.
 */
export const CATEGORIES: Category[] = [
  { id: 'academic', name: { vi: 'Khu giảng đường', en: 'Academic buildings' }, color: '#005FA6' },
  { id: 'hall', name: { vi: 'Hội trường', en: 'Auditoriums' }, color: '#17488B' },
  { id: 'library', name: { vi: 'Thư viện', en: 'Library' }, color: '#0F766E' },
  { id: 'administration', name: { vi: 'Hành chính', en: 'Administration' }, color: '#3B4A6B' },
  { id: 'student', name: { vi: 'Hoạt động sinh viên', en: 'Student life' }, color: '#C8470F' },
  { id: 'housing', name: { vi: 'Ký túc xá', en: 'Dormitory' }, color: '#7C3AED' },
  { id: 'sports', name: { vi: 'Thể thao', en: 'Sports' }, color: '#4D7C0F' },
  { id: 'health', name: { vi: 'Y tế', en: 'Health' }, color: '#DC2626' },
  { id: 'parking', name: { vi: 'Bãi đỗ xe', en: 'Parking' }, color: '#475569' },
  { id: 'entrance', name: { vi: 'Cổng ra vào', en: 'Entrances' }, color: '#0F172A' },
  { id: 'landmark', name: { vi: 'Cảnh quan', en: 'Landscape' }, color: '#007A3D' },
]

export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>
