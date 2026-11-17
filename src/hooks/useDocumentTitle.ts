import { useEffect } from 'react'
import { useLanguage } from './useLanguage'

export function useDocumentTitle(title: string) {
  const { t } = useLanguage()
  useEffect(() => {
    document.title = `${title} | ${t.meta.universityName}`
  }, [title, t])
}
