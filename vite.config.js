import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages siteyi /galaxy-photos/ alt yolunda sunar; geliştirmede kök yolu kullanılır.
  base: command === 'build' ? '/galaxy-photos/' : '/',
}))
