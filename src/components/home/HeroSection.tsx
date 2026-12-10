import { ArrowRight, Map as MapIcon } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { useLanguage } from '@/hooks/useLanguage'
import { TOUR_START_ID } from '@/services/data/locations'
import { placeholderPhoto } from '@/utils/placeholder'

interface HeroSectionProps {
  /** Full-width campus photo / panorama still. Leave undefined to use the generated placeholder. */
  imageSrc?: string
}

export function HeroSection({ imageSrc }: HeroSectionProps) {
  const { t } = useLanguage()
  const src =
    imageSrc ??
    placeholderPhoto({ seed: 'hero-campus', title: '', badge: t.placeholder.photo, accent: '#17488B', width: 2400, height: 1200, minimal: true })

  return (
    <section className="relative isolate flex min-h-[min(88dvh,820px)] items-end overflow-hidden bg-primary md:items-center">
      <img src={src} alt="" aria-hidden fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
      {/* Dark transparent overlay for legibility */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-primary-950/90 via-primary/70 to-primary/45 md:bg-gradient-to-r md:from-primary-950/85 md:via-primary/65 md:to-primary/10" />

      <div className="container-page pt-28 pb-14 md:py-24">
        <div className="max-w-2xl animate-slide-up space-y-6 text-white">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] uppercase ring-1 ring-white/25 backdrop-blur">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden />
            {t.home.heroEyebrow}
          </p>
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">{t.home.heroTitle}</h1>
          <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{t.home.heroSubtitle}</p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <ButtonLink to={`/tour/${TOUR_START_ID}`} size="lg" iconRight={<ArrowRight className="size-5" aria-hidden />}>
              {t.home.ctaPrimary}
            </ButtonLink>
            <ButtonLink to="/map" size="lg" variant="onDark" icon={<MapIcon className="size-5" aria-hidden />}>
              {t.home.ctaSecondary}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
