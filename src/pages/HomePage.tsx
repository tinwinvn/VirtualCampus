import { ArrowRight, Compass, Footprints, Map as MapIcon, Rotate3d } from 'lucide-react'
import { Link } from 'react-router'
import { ImageGallery } from '@/components/gallery/ImageGallery'
import { HeroSection } from '@/components/home/HeroSection'
import { SectionHeading } from '@/components/home/SectionHeading'
import { CategoryIcon } from '@/components/location/CategoryIcon'
import { LocationCard } from '@/components/location/LocationCard'
import { MiniMap } from '@/components/map/MiniMap'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { format } from '@/i18n'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLanguage } from '@/hooks/useLanguage'
import { useCampus } from '@/hooks/useLocations'
import { useMedia } from '@/hooks/useMedia'
import { TOUR_START_ID } from '@/services/data/locations'

const STEP_ICONS = [Compass, Rotate3d, Footprints]

export default function HomePage() {
  const { t, l } = useLanguage()
  const { data, isLoading, isError, refetch } = useCampus()
  const { photo } = useMedia()
  useDocumentTitle(t.nav.home)

  const featured = data?.locations.filter((x) => x.featured) ?? []
  const stats = data
    ? [
        { value: data.locations.length, label: t.home.statLocations },
        { value: data.locations.filter((x) => x.panoramaAsset).length, label: t.home.statPanoramas },
        { value: data.locations.filter((x) => x.category === 'academic').length, label: t.home.statAcademic },
        { value: data.locations.filter((x) => x.category === 'entrance').length, label: t.home.statEntrances },
      ]
    : []

  const galleryItems = featured.slice(0, 6).map((loc, i) => ({
    src: photo(loc.images[1]?.src ?? loc.thumbnail, loc, { width: 1400, height: 900 }),
    alt: l(loc.name),
    key: i,
  }))

  return (
    <>
      <HeroSection />

      {/* Introduction to the virtual tour */}
      <section aria-labelledby="how-title" className="container-page py-16 md:py-24">
        <SectionHeading id="how-title" eyebrow={t.home.howEyebrow} title={t.home.howTitle} />
        <ol className="grid gap-5 md:grid-cols-3">
          {t.home.howSteps.map((step, i) => {
            const Icon = STEP_ICONS[i] ?? Compass
            return (
              <li key={step.title} className="relative rounded-[var(--radius-card)] bg-surface p-6">
                <span className="absolute top-6 right-6 text-5xl font-extrabold text-primary/8" aria-hidden>
                  {i + 1}
                </span>
                <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-white text-secondary shadow-soft">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mb-2 text-lg font-bold text-primary">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            )
          })}
        </ol>
      </section>

      {isLoading && (
        <div className="grid place-items-center py-24">
          <Spinner label={t.common.loading} />
        </div>
      )}
      {isError && (
        <EmptyState title={t.common.errorTitle} body={t.common.errorBody} action={<button onClick={refetch} className="font-semibold text-secondary">{t.common.retry}</button>} />
      )}

      {data && (
        <>
          {/* Featured locations */}
          <section aria-labelledby="featured-title" className="bg-surface py-16 md:py-24">
            <div className="container-page">
              <SectionHeading
                id="featured-title"
                eyebrow={t.home.featuredEyebrow}
                title={t.home.featuredTitle}
                action={
                  <Link to="/map" className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline">
                    {t.home.featuredAll}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                }
              />
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((loc) => (
                  <li key={loc.id} className="flex">
                    <LocationCard location={loc} className="flex-1" />
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Campus overview */}
          <section aria-labelledby="overview-title" className="container-page grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading id="overview-title" eyebrow={t.home.overviewEyebrow} title={t.home.overviewTitle} className="mb-5 md:mb-6" />
              <p className="mb-8 max-w-prose text-base leading-relaxed text-muted">{t.home.overviewBody}</p>
              <dl className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-surface p-4">
                    <dd className="text-3xl font-extrabold text-primary">{s.value}</dd>
                    <dt className="mt-1 text-xs font-medium text-muted">{s.label}</dt>
                  </div>
                ))}
              </dl>
              <ButtonLink to="/map" variant="secondary" icon={<MapIcon className="size-5" aria-hidden />}>
                {t.home.overviewMapCta}
              </ButtonLink>
            </div>
            <Link
              to="/map"
              aria-label={t.home.overviewMapCta}
              className="group relative block overflow-hidden rounded-[var(--radius-panel)] bg-primary-100 shadow-panel ring-1 ring-line"
            >
              <MiniMap locations={data.locations} showLabels label={t.map.mapLabel} className="aspect-[950/1030] w-full transition-transform duration-700 group-hover:scale-[1.02]" />
              <span className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary shadow-panel">
                <MapIcon className="size-4" aria-hidden />
                {t.nav.map}
              </span>
            </Link>
          </section>

          {/* Buildings & facilities by category */}
          <section aria-labelledby="facilities-title" className="bg-primary py-16 text-white md:py-24">
            <div className="container-page">
              <div className="mb-10 space-y-2">
                <p className="text-xs font-semibold tracking-[0.14em] text-accent-200 uppercase">{t.home.facilitiesEyebrow}</p>
                <h2 id="facilities-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {t.home.facilitiesTitle}
                </h2>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {data.categories
                  .map((c) => ({ c, n: data.locations.filter((x) => x.category === c.id).length }))
                  .filter(({ n }) => n > 0)
                  .map(({ c, n }) => (
                    <li key={c.id}>
                      <Link
                        to={`/map?cat=${c.id}`}
                        className="flex h-full items-center gap-3 rounded-2xl bg-white/8 p-4 ring-1 ring-white/10 transition-colors duration-200 hover:bg-white/15"
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl text-white ring-1 ring-white/20" style={{ background: c.color }}>
                          <CategoryIcon category={c.id} className="size-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{l(c.name)}</span>
                          <span className="block text-xs text-white/70">{format(t.home.facilitiesCount, { n })}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </section>

          {/* Gallery */}
          <section aria-labelledby="gallery-title" className="container-page py-16 md:py-24">
            <SectionHeading id="gallery-title" eyebrow={t.home.galleryEyebrow} title={t.home.galleryTitle} />
            <ImageGallery items={galleryItems} layout="mosaic" />
            <p className="mt-4 text-xs text-muted">{t.common.placeholderNotice}</p>
          </section>

          {/* Closing CTA */}
          <section className="container-page pb-16 md:pb-24">
            <div className="flex flex-col items-start gap-6 rounded-[var(--radius-panel)] bg-gradient-to-br from-secondary to-primary p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
              <div className="max-w-xl space-y-2">
                <h2 className="text-2xl font-bold sm:text-3xl">{t.home.closingTitle}</h2>
                <p className="text-white/85">{t.home.closingBody}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink to={`/tour/${TOUR_START_ID}`} variant="light" size="lg">
                  {t.home.ctaPrimary}
                </ButtonLink>
                <ButtonLink to="/map" variant="onDark" size="lg">
                  {t.home.ctaSecondary}
                </ButtonLink>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  )
}
