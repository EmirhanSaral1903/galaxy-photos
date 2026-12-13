// public/icon.svg'den PWA ve iOS için PNG ikonlar üretir (Android/iOS SVG ikon kabul etmiyor).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { screenshot } from './headless.mjs'

// SVG sayfaya gömülür (data: sayfası yerel dosyaları yükleyemez) ve tam boy gösterilir.
const svg = readFileSync(resolve('public/icon.svg'), 'utf8')
const sizes = { 'icon-192.png': 192, 'icon-512.png': 512, 'apple-touch-icon.png': 180 }

for (const [name, size] of Object.entries(sizes)) {
  const html = `<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`
  // 512 px'lik pencerede çizip ölçek faktörüyle istenen boyuta küçültüyoruz.
  screenshot(`data:text/html,${encodeURIComponent(html)}`, resolve('public', name), 512, 512, size / 512)
}
