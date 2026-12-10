import { Map as MapIcon, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { IconButton } from '@/components/ui/IconButton'
import { LANGUAGES } from '@/i18n'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useLanguage()
  return (
    <div role="radiogroup" aria-label={t.nav.language} className={cn('flex rounded-full bg-surface p-1 ring-1 ring-line', className)}>
      {LANGUAGES.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={lang === option.id}
          aria-label={option.name}
          title={option.name}
          onClick={() => setLang(option.id)}
          className={cn(
            'h-8 min-w-10 rounded-full px-2.5 text-xs font-bold transition-colors duration-200',
            lang === option.id ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** Global header. `compact` = slimmer bar for immersive pages (tour, map). */
export function Header({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  // Menu remembers the page it was opened on, so any navigation closes it.
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const menuOpen = menuFor === pathname

  const links = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/tour', label: t.nav.tour, end: false },
    { to: '/map', label: t.nav.map, end: false },
    { to: '/about', label: t.nav.about, end: false },
  ]

  return (
    <header className={cn('relative z-50 border-b border-line bg-white/95 backdrop-blur', !compact && 'sticky top-0')}>
      <div className="brand-band" aria-hidden />
      <a href="#main" className="sr-only rounded-full bg-primary px-4 py-2 text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50">
        {t.nav.skipToContent}
      </a>
      <div className={cn('mx-auto flex items-center gap-4 px-4 sm:px-6', compact ? 'h-14 max-w-none' : 'h-16 max-w-7xl lg:px-8')}>
        <Logo compact={compact} />

        <nav aria-label={t.nav.mainNav} className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'relative flex h-10 items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-200 lg:px-4',
                      isActive ? 'bg-primary-50 text-primary' : 'text-muted hover:bg-surface hover:text-ink',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <LanguageSwitcher className="ml-auto hidden md:ml-0 md:flex" />

        {/* Mobile: map shortcut is always one tap away */}
        <div className="ml-auto flex items-center gap-1 md:hidden">
          {pathname !== '/map' && (
            <NavLink to="/map" aria-label={t.nav.map} title={t.nav.map} className="grid size-11 place-items-center rounded-full text-primary hover:bg-surface">
              <MapIcon className="size-5" aria-hidden />
            </NavLink>
          )}
          <IconButton
            label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            tone="plain"
            onClick={() => setMenuFor(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </IconButton>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full animate-fade-in border-b border-line bg-white shadow-panel md:hidden">
          <nav aria-label={t.nav.mainNav} className="px-4 py-3">
            <ul className="flex flex-col">
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn('flex h-12 items-center rounded-xl px-3 text-base font-medium', isActive ? 'bg-primary-50 text-primary' : 'text-ink hover:bg-surface')
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-line px-3 pt-3">
              <span className="text-sm text-muted">{t.nav.language}</span>
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
