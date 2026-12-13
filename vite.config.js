import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // GitHub Pages siteyi /galaxy-photos/ alt yolunda sunar; geliştirmede kök yolu kullanılır.
  // `vite preview` de derlenmiş siteyi sunduğu için aynı alt yolu kullanmalı.
  base: command === 'build' || isPreview ? '/galaxy-photos/' : '/',
  test: {
    // DOMParser gibi tarayıcı API'leri için.
    environment: 'jsdom',
    // Uçtan uca testler (e2e/) Playwright ile ayrı çalışır.
    include: ['src/**/*.test.ts'],
  },
}))
