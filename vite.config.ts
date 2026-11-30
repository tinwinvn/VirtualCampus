import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `npm run dev:phone` serves over HTTPS on the LAN: phones only allow GPS on secure origins.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'https' ? [basicSsl()] : [])],
  // Pre-bundle PSV together with three so dev uses a single three.js instance.
  optimizeDeps: {
    include: ['three', '@photo-sphere-viewer/core', '@photo-sphere-viewer/markers-plugin'],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // The lazy 'panorama' chunk (three.js) is ~800 kB by nature and only loads on 360° scenes.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Keep the heavy 3D/panorama stack in its own chunk so pages that
        // don't need it (Home, Map, About) stay light.
        manualChunks(id: string) {
          if (id.includes('node_modules/three') || id.includes('@photo-sphere-viewer')) return 'panorama'
          return undefined
        },
      },
    },
  },
}))
