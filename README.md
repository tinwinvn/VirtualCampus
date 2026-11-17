# Virtual Campus Tour – Trường Đại học Kinh tế (DUE)

A responsive, bilingual (VI / EN) online campus tour built with **React 19 + TypeScript + Tailwind CSS v4 + Vite**.

- **Home**: hero, how the tour works, featured locations, campus overview, facilities by category, gallery
- **Virtual Tour** (`/tour/:id`): 360° viewer (Photo Sphere Viewer) with navigation hotspots, a photo viewer for non-360° locations, location list, info panel, mini map, fullscreen
- **Campus Map** (`/map?loc=&cat=`): SVG site plan traced from `map-overview.jpg`, with pan, zoom, pinch, keyboard control, search, category filter and a detail drawer (bottom sheet on mobile)
- **About** (`/about`): introduction, campus overview, facilities, gallery, contact

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint     # oxlint
```

## Project structure

```text
src/
├── assets/                 static assets (put the official logo here)
├── components/
│   ├── ui/                 Button, IconButton, Badge, SmartImage, Spinner/EmptyState
│   ├── map/                CampusMapSvg (drawing), CampusMap (interactive), MiniMap, MapSearch, CategoryFilter
│   ├── panorama/           PanoramaViewer, hotspots (marker builder)
│   ├── tour/               PhotoViewer, LocationSelector, LocationInfoPanel, ViewerControls
│   ├── location/           LocationDetailDrawer, LocationCard, CategoryIcon
│   ├── gallery/            ImageGallery (+ lightbox)
│   └── home/               HeroSection, SectionHeading
├── layout/                 Header, Footer, Logo, MainLayout / ImmersiveLayout
├── pages/                  HomePage, TourPage, MapPage, AboutPage, NotFoundPage
├── hooks/                  useLocations/useCampus (React Query), useLanguage, useMedia, usePanZoom, …
├── context/                LanguageContext (vi/en, persisted)
├── services/
│   ├── locationService.ts  API layer (currently resolves local data)
│   ├── queryClient.ts
│   └── data/               locations.ts, categories.ts, mapLayout.ts  ← EDIT CONTENT HERE
├── i18n/                   vi.ts (source of truth), en.ts (type-checked against vi)
├── types/                  Location model
└── utils/                  placeholder generator, geometry, search, cn
```

Data flows `components → hooks (React Query) → services → data`. To switch to a real API or CMS, change only `services/locationService.ts`.

## Updating content

**Every piece of content is sample data.** Building names and positions come from the official campus map. Descriptions only state what that map shows.

| What | Where |
|---|---|
| Location names, descriptions, floors, facilities | `src/services/data/locations.ts` |
| Tour connections (hotspots) | `TOUR_EDGES` in the same file |
| Categories and map colours | `src/services/data/categories.ts` |
| Streets, routes, map background | `src/services/data/mapLayout.ts` |
| Interface text (VI/EN) | `src/i18n/vi.ts`, `src/i18n/en.ts` |
| Brand colours, radius, shadows | `@theme` block in `src/index.css` |

### Replacing placeholder media

Any value starting with `placeholder:` is drawn at runtime as a labelled illustration ("ẢNH MINH HỌA" / "PLACEHOLDER"). To use real files, put them in `public/media/…` and replace the value:

```ts
images: [{ src: '/media/khu-a/01.jpg', caption: { vi: 'Sảnh Khu A', en: 'Building A lobby' } }],
thumbnail: '/media/khu-a/thumb.jpg',
panoramaAsset: { src: '/media/khu-a/pano.jpg', northOffset: 0 },  // or null if no 360° image
```

- Set `panoramaAsset` **only** when a real equirectangular 2:1 360° image exists. Use `null` for photo-only locations, which then automatically get the regular photo viewer and the "Ảnh" badge.
- `northOffset` is the yaw, in degrees, inside the panorama that faces map-up (north). Hotspot directions are calculated from map geometry, so this one number per panorama is the only calibration needed.
- Recommended panorama size is 6000×3000 or 8192×4096 JPEG, around 80% quality.
- Pass `imageSrc` to `<HeroSection>` to replace the hero background.

### Items to verify

- `nha-thi-dau`: the name and function of the arched building east of the football field are not legible on the source map, so it is flagged `needsVerification`.
- Contact phone and email on the About page show "Đang cập nhật".
- The sample introduction paragraph in `i18n/*.ts` (`about.introBody`).
# VirtualCampus
