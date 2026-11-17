import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { Spinner } from '@/components/ui/Feedback'
import { Footer } from './Footer'
import { Header } from './Header'

function PageFallback() {
  return (
    <div className="grid min-h-[50vh] flex-1 place-items-center">
      <Spinner />
    </div>
  )
}

/** Content pages: full header, scrolling body, footer. */
export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}

/** Immersive pages (tour, map): compact header + viewport-filling stage, no footer. */
export function ImmersiveLayout() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header compact />
      <main id="main" className="relative min-h-0 flex-1">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
