import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// Op GitHub Pages draait de app onder /statiegeld-app/; lokaal en elders onder /.
const base = process.env.GITHUB_PAGES ? '/statiegeld-app/' : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Statiegeld',
        short_name: 'Statiegeld',
        description: 'Lever statiegeld in, houd je saldo bij en steun een goed doel.',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        lang: 'nl',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,json}'],
        navigateFallback: `${base}index.html`,
        // Het dashboard is een losse pagina: niet laten afvangen door de app en niet vooraf cachen.
        navigateFallbackDenylist: [/\/dashboard(\/|$)/],
        globIgnores: ['dashboard/**'],
      },
    }),
  ],
})
