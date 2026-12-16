import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const DAY = 24 * 60 * 60

/** Uygulama yüklü (PWA) olarak çalışınca önbellek kuralları. Ayrıntılar: README "Çevrimdışı kullanım". */
const pwa = VitePWA({
  // Yeni sürüm hazır olunca kullanıcıya sorulur (src/components/UpdatePrompt.tsx); sayfa kendiliğinden yenilenmez.
  registerType: 'prompt',
  includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
  manifest: {
    name: 'Uzay Galerisi · NASA, Webb ve Hubble',
    short_name: 'Uzay Galerisi',
    description: 'NASA, James Webb ve Hubble fotoğraflarını ara, karşılaştır ve derinlemesine yakınlaştır.',
    lang: 'tr',
    theme_color: '#07080f',
    background_color: '#07080f',
    display: 'standalone',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    // Uygulama kabuğu (HTML, JS, CSS, ikonlar) kurulumda indirilir; çevrimdışı da açılır.
    // Derin yakınlaştırma (OpenSeadragon, ~350 KB) ve gök haritası (Aladin Lite, ~2,6 MB)
    // internetsiz zaten çalışamayacağı için dışarıda; açıldıklarında ağdan indirilirler.
    globPatterns: ['**/*.{js,css,html,svg,png}'],
    globIgnores: ['**/openseadragon-*.js', '**/aladin-*.js'],
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        // Bakılan görseller: önce önbellek. Yakınlaştırma döşemeleri (zoomable/) binlerce parça
        // olduğu için önbelleğe alınmaz. Görseller <img> ile (CORS'suz) yüklendiği için yanıtlar
        // "opak" gelir (durum kodu 0); bunları da saklayabilmek için 0'ı kabul ediyoruz.
        // Not: bu fonksiyon service worker'a metin olarak kopyalanır; dışarıdaki değişkenleri kullanamaz.
        urlPattern: ({ url }) =>
          /^(images-assets\.nasa\.gov|cdn\.esawebb\.org|cdn\.esahubble\.org|apod\.nasa\.gov|img\.youtube\.com)$/.test(url.hostname) &&
          !url.pathname.includes('/zoomable/'),
        handler: 'CacheFirst',
        options: {
          cacheName: 'gorseller',
          // Opak yanıtlar tarayıcı kotasında büyük yer kaplar; sınırı düşük tutuyoruz.
          expiration: { maxEntries: 200, maxAgeSeconds: 30 * DAY, purgeOnQuotaError: true },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      {
        // Arama ve APOD yanıtları: önce ağ; bağlantı yoksa son alınan sonuç gösterilir.
        urlPattern: /^https:\/\/(images-api\.nasa\.gov|api\.nasa\.gov|esawebb\.org\/images|esahubble\.org\/images)\//,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'aramalar',
          expiration: { maxEntries: 60, maxAgeSeconds: 3 * DAY },
          cacheableResponse: { statuses: [200] },
        },
      },
    ],
  },
})

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), pwa],
  // GitHub Pages siteyi /galaxy-photos/ alt yolunda sunar; geliştirmede kök yolu kullanılır.
  // `vite preview` de derlenmiş siteyi sunduğu için aynı alt yolu kullanmalı.
  base: command === 'build' || isPreview ? '/galaxy-photos/' : '/',
  build: {
    // Aladin Lite (gök haritası) WebAssembly'yi içinde taşıdığı için ~2,6 MB; sadece "Gökyüzünde nerede?"
    // açılınca indirilir, ana sayfanın yüklenmesini etkilemez. Uyarı eşiği bu yüzden yüksek.
    chunkSizeWarningLimit: 2700,
  },
  test: {
    // DOMParser gibi tarayıcı API'leri için.
    environment: 'jsdom',
    // Uçtan uca testler (e2e/) Playwright ile ayrı çalışır.
    include: ['src/**/*.test.ts'],
  },
}))
