import { Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ImageGallery } from '@/components/gallery/ImageGallery'
import { SectionHeading } from '@/components/home/SectionHeading'
import { CategoryIcon } from '@/components/location/CategoryIcon'
import { MiniMap } from '@/components/map/MiniMap'
import { ButtonLink } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Feedback'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLanguage } from '@/hooks/useLanguage'
import { useCampus } from '@/hooks/useLocations'
import { useMedia } from '@/hooks/useMedia'
import { placeholderPhoto } from '@/utils/placeholder'

export default function AboutPage() {
  const { t, l } = useLanguage()
  const { data, isLoading } = useCampus()
  const { photo } = useMedia()
  useDocumentTitle(t.about.pageTitle)

  const banner = placeholderPhoto({ seed: 'about-banner', title: '', badge: t.placeholder.photo, width: 2400, height: 900, minimal: true })

  return (
    <>
      {/* Page hero */}
      <section className="relative isolate overflow-hidden bg-primary">
        <img src={banner} alt="" aria-hidden className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-950/85 via-primary/75 to-primary/40" />
        <div className="container-page py-20 text-white md:py-28">
          <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-accent-200 uppercase">{t.about.pageTitle}</p>
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{t.about.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{t.about.heroBody}</p>
        </div>
      </section>

      {/* University introduction */}
      <section aria-labelledby="intro-title" className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading id="intro-title" eyebrow={t.meta.universityParent} title={t.about.introTitle} className="mb-6" />
          <div className="space-y-4 text-base leading-relaxed text-muted">
            {t.about.introBody.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        <div>
          <SectionHeading eyebrow={t.nav.map} title={t.about.overviewTitle} className="mb-6" />
          <p className="mb-6 text-base leading-relaxed text-muted">{t.about.overviewBody}</p>
          {data && (
            <Link to="/map" aria-label={t.home.overviewMapCta} className="block overflow-hidden rounded-[var(--radius-panel)] bg-primary-100 shadow-soft ring-1 ring-line">
              <MiniMap locations={data.locations} showLabels label={t.map.mapLabel} className="aspect-[950/1030] max-h-[420px] w-full" />
            </Link>
          )}
        </div>
      </section>

      {/* Facilities */}
      <section aria-labelledby="fac-title" className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <SectionHeading id="fac-title" eyebrow={t.home.facilitiesEyebrow} title={t.about.facilitiesTitle} />
          {isLoading && <Spinner />}
          {data && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.categories
                .map((c) => ({ c, items: data.locations.filter((x) => x.category === c.id) }))
                .filter(({ items }) => items.length > 0)
                .map(({ c, items }) => (
                  <article key={c.id} className="rounded-[var(--radius-card)] bg-white p-5 shadow-soft ring-1 ring-line">
                    <header className="mb-3 flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: c.color }}>
                        <CategoryIcon category={c.id} className="size-5" />
                      </span>
                      <h3 className="font-bold text-primary">{l(c.name)}</h3>
                    </header>
                    <ul className="flex flex-wrap gap-1.5">
                      {items.map((loc) => (
                        <li key={loc.id}>
                          <Link
                            to={`/map?loc=${loc.id}`}
                            className="inline-flex rounded-full bg-surface px-3 py-1.5 text-sm text-ink ring-1 ring-line transition-colors hover:bg-primary-50 hover:text-primary"
                          >
                            {l(loc.shortName ?? loc.name)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery */}
      {data && (
        <section aria-labelledby="about-gallery" className="container-page py-16 md:py-24">
          <SectionHeading id="about-gallery" eyebrow={t.home.galleryEyebrow} title={t.about.galleryTitle} />
          <ImageGallery
            layout="grid"
            className="md:grid-cols-4"
            items={data.locations
              .filter((x) => !x.parentId && x.mapShape.kind !== 'point')
              .slice(0, 8)
              .map((loc) => ({ src: photo(loc.thumbnail, loc, { width: 1400, height: 900 }), alt: l(loc.name) }))}
          />
          <p className="mt-4 text-xs text-muted">{t.common.placeholderNotice}</p>
        </section>
      )}

      {/* Contact */}
      <section aria-labelledby="contact-title" className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <SectionHeading
            id="contact-title"
            eyebrow={t.footer.contact}
            title={t.about.contactTitle}
            action={
              <ButtonLink to="/map" variant="secondary">
                {t.nav.map}
              </ButtonLink>
            }
          />
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ContactItem icon={<MapPin className="size-5" />} label={t.about.address} value={t.about.addressValue} />
            <ContactItem icon={<Phone className="size-5" />} label={t.about.phone} value={t.about.toBeUpdated} muted />
            <ContactItem icon={<Mail className="size-5" />} label={t.about.email} value={t.about.toBeUpdated} muted />
            <ContactItem
              icon={<Globe className="size-5" />}
              label={t.about.website}
              value={
                <a href="https://due.udn.vn" target="_blank" rel="noreferrer" className="text-secondary hover:underline">
                  due.udn.vn
                </a>
              }
            />
          </dl>
        </div>
      </section>
    </>
  )
}

function ContactItem({ icon, label, value, muted }: { icon: ReactNode; label: string; value: ReactNode; muted?: boolean }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-white p-5 shadow-soft ring-1 ring-line">
      <dt className="mb-3 flex items-center gap-2 text-sm font-medium text-muted">
        <span className="grid size-9 place-items-center rounded-full bg-primary-50 text-primary" aria-hidden>
          {icon}
        </span>
        {label}
      </dt>
      <dd className={muted ? 'text-sm text-muted italic' : 'text-base font-semibold text-ink'}>{value}</dd>
    </div>
  )
}
