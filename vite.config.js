import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/nouria/',
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,mp3}'],
      },
      manifest: {
        id: '/nouria/',
        name: 'NOURIA',
        short_name: 'NOURIA',
        description: 'Ta foi, ta lumière, ton quotidien.',
        lang: 'fr',
        start_url: '/nouria/',
        scope: '/nouria/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#031f15',
        theme_color: '#0d5639',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
})
