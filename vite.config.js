import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Winter in Japan',
        short_name: 'Japan Trip',
        background_color: '#fbfaf7',
        theme_color: '#fffefa',
        display: 'standalone',
        icons: [192, 512].map((size) => ({
          src: 'icon-' + size + '.png',
          sizes: size + 'x' + size,
          type: 'image/png',
        })),
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,webp,svg,png,woff2,webmanifest}'],
        navigateFallbackDenylist: [/^\/(?:signin|signout|callback)/],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 900 },
})
