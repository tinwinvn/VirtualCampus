import { QueryClientProvider } from '@tanstack/react-query'
import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { LanguageProvider } from '@/context/LanguageContext'
import { ImmersiveLayout, MainLayout } from '@/layout/Layouts'
import { queryClient } from '@/services/queryClient'

// Route-level code splitting keeps the landing page light.
const HomePage = lazy(() => import('@/pages/HomePage'))
const TourPage = lazy(() => import('@/pages/TourPage'))
const MapPage = lazy(() => import('@/pages/MapPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <ImmersiveLayout />,
    children: [
      { path: '/tour', element: <TourPage /> },
      { path: '/tour/:locationId', element: <TourPage /> },
      { path: '/map', element: <MapPage /> },
    ],
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>
  )
}
