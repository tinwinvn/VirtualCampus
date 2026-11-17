import { ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Feedback'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLanguage } from '@/hooks/useLanguage'

export default function NotFoundPage() {
  const { t } = useLanguage()
  useDocumentTitle(t.notFound.title)
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <EmptyState
        icon="location"
        title={t.notFound.title}
        body={t.notFound.body}
        action={
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <ButtonLink to="/">{t.notFound.home}</ButtonLink>
            <ButtonLink to="/map" variant="outline">
              {t.nav.map}
            </ButtonLink>
          </div>
        }
      />
    </div>
  )
}
