import { Globe, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { useLanguage } from '@/hooks/useLanguage'
import { Logo } from './Logo'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-primary text-white">
      <div className="brand-band" aria-hidden />
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo onDark />
          <p className="max-w-sm text-sm leading-relaxed text-white/75">{t.footer.tagline}</p>
        </div>
        <nav aria-label={t.footer.explore}>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white/90 uppercase">{t.footer.explore}</h2>
          <ul className="space-y-2.5 text-sm">
            {[
              { to: '/tour', label: t.nav.tour },
              { to: '/map', label: t.nav.map },
              { to: '/about', label: t.nav.about },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-white/75 transition-colors hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white/90 uppercase">{t.footer.contact}</h2>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t.about.addressValue}
            </li>
            <li className="flex gap-2.5">
              <Globe className="mt-0.5 size-4 shrink-0" aria-hidden />
              <a href="https://due.udn.vn" target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                due.udn.vn
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-xs text-white/60">
          © {YEAR} {t.footer.rights}
        </p>
      </div>
    </footer>
  )
}
