import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
})
