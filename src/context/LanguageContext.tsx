import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DICTIONARIES, type Dictionary } from '@/i18n'
import type { Language, LocalizedText } from '@/types/location'

const STORAGE_KEY = 'vc-lang'

export interface LanguageContextValue {
  lang: Language
  setLang: (lang: Language) => void
  /** UI dictionary for the active language. */
  t: Dictionary
  /** Pick the active language from a LocalizedText record. */
  l: (text: LocalizedText | undefined) => string
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

function readStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'vi' || stored === 'en') return stored
  } catch {
    /* storage unavailable (private mode) — fall through */
  }
  return 'vi'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readStoredLanguage)

  const setLang = useCallback((next: Language) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: DICTIONARIES[lang],
      l: (text) => (text ? text[lang] || text.vi : ''),
    }),
    [lang, setLang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
