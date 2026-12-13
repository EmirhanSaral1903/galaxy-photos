import { defineConfig, devices } from '@playwright/test'

// Uçtan uca testler üretim derlemesi üzerinde (vite preview) çalışır.
// Tüm dış servisler e2e/mocks.js'te taklit edilir: testler internete ve NASA kotasına bağlı değildir.
const PORT = 4174

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/galaxy-photos/`,
    trace: 'retain-on-failure',
    locale: 'tr-TR',
    // Service worker istekleri page.route ile yakalanamaz; sahte API'ler çalışsın diye kapalı.
    // PWA davranışı e2e/pwa.spec.js'te ayrıca (açık) test edilir.
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'masaüstü',
      // Yerelde kurulu Edge'i kullanmak için: PW_CHANNEL=msedge npm run e2e
      use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL || undefined },
    },
    {
      name: 'mobil',
      use: { ...devices['Pixel 7'], channel: process.env.PW_CHANNEL || undefined },
    },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/galaxy-photos/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
