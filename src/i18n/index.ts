import type { Language } from '@/types/location'
import { en } from './en'
import { vi, type Dictionary } from './vi'

export type { Dictionary }

export const DICTIONARIES: Record<Language, Dictionary> = { vi, en }

export const LANGUAGES: { id: Language; label: string; name: string }[] = [
  { id: 'vi', label: 'VI', name: 'Tiếng Việt' },
  { id: 'en', label: 'EN', name: 'English' },
]

/** Replace `{key}` tokens: format('Ảnh {n}', { n: 2 }) → 'Ảnh 2'. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
}
