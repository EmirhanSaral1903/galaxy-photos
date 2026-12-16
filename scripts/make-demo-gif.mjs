// README'deki demo GIF'ini (docs/demo.gif) üretir: siteyi Playwright ile gezer, kareleri GIF'e çevirir.
// Gerçek arşivlerle çalışır, bu yüzden internet gerekir. Önce üretim derlemesini başlat:
//   npm run build && npx vite preview --port 4175
//   npm run demo-gif            (Edge ile: PW_CHANNEL=msedge npm run demo-gif)
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import gifenc from 'gifenc'
import { PNG } from 'pngjs'

const { GIFEncoder, quantize, applyPalette } = gifenc
const URL = process.env.DEMO_URL ?? 'http://localhost:4175/galaxy-photos/'
const WIDTH = 800
const HEIGHT = 500
const STEP_MS = 120 // animasyon sırasında kare aralığı

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined })
// Service worker kapalı: "çevrimdışı da açılabilir" bildirimi karelere girmesin.
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, locale: 'tr-TR', serviceWorkers: 'block' })
const page = await context.newPage()

/** @type {{ rgba: Buffer, delay: number }[]} */
const frames = []
async function frame(delay) {
  const rgba = PNG.sync.read(await page.screenshot()).data
  const last = frames.at(-1)
  // Aynı görüntü üst üste geliyorsa yeni kare eklemek yerine öncekinin süresini uzat (dosya küçülür).
  if (last && last.rgba.equals(rgba)) last.delay += delay
  else frames.push({ rgba, delay })
}
const imagesLoaded = (selector) =>
  page.waitForFunction(
    // Sadece ekranda görünenler (alttakiler tembel yükleniyor, henüz istenmemiş olabilir).
    (sel) =>
      [...document.querySelectorAll(sel)]
        .filter((img) => {
          const r = img.getBoundingClientRect()
          return r.bottom > 0 && r.top < window.innerHeight && r.width > 0
        })
        .every((img) => img.complete && img.naturalWidth > 0),
    selector,
    { timeout: 30_000 },
  )

// 1. Ana sayfa
await page.goto(URL)
await page.waitForSelector('.card img')
await imagesLoaded('.hero__bg')
await frame(1800)

// 2. Galeriye kaydır
for (let y = 0; y <= 520; y += 65) {
  await page.evaluate((top) => window.scrollTo({ top }), y)
  await frame(STEP_MS)
}
await imagesLoaded('.card img')
await frame(1200)

// 3. James Webb filtresi
await page.getByRole('tab', { name: 'James Webb' }).click()
await page.waitForFunction(() => document.querySelector('.card__title')?.textContent?.length, null, { timeout: 60_000 })
await imagesLoaded('.card img')
await frame(1400)

// 4. Lightbox
await page.locator('.card__open').first().click()
await imagesLoaded('.lightbox img')
await page.getByRole('button', { name: /Gökyüzünde nerede/ }).waitFor({ timeout: 30_000 })
await frame(2000)

// 5. Gök haritası: fotoğraf gökyüzündeki yerine oturur
await page.getByRole('button', { name: /Gökyüzünde nerede/ }).click()
await page.getByRole('button', { name: 'Fotoğrafı gizle' }).waitFor({ timeout: 60_000 })
await page.waitForTimeout(3000) // DSS döşemeleri insin
await frame(2600)
await page.keyboard.press('Escape')
await page.keyboard.press('Escape')

// 6. Webb vs Hubble kaydırıcısı
await page.getByRole('tab', { name: /Webb vs Hubble/ }).click()
await page.locator('.compare').scrollIntoViewIfNeeded()
await page.evaluate(() => window.scrollBy({ top: 60 }))
await imagesLoaded('.compare__img')
await page.waitForTimeout(500)
await frame(1000)
const slide = (value) =>
  page.locator('.compare__range').evaluate((el, v) => {
    // React'in onChange'i için değeri yerel setter ile yazıp input olayı gönderiyoruz.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, value)
for (const v of [50, 40, 30, 20, 12, 20, 35, 50, 65, 78, 88, 78, 65, 50]) {
  await slide(v)
  await frame(STEP_MS)
}
await frame(800)

// 7. İngilizce arayüz
await page.getByRole('group', { name: 'Dil' }).getByRole('button', { name: 'EN' }).click()
await page.evaluate(() => window.scrollTo({ top: 0 }))
await page.waitForTimeout(300)
await frame(2200)

await browser.close()

const gif = GIFEncoder()
for (const { rgba, delay } of frames) {
  const palette = quantize(rgba, 256)
  gif.writeFrame(applyPalette(rgba, palette), WIDTH, HEIGHT, { palette, delay })
}
gif.finish()
writeFileSync('docs/demo.gif', gif.bytes())
console.log(`docs/demo.gif: ${frames.length} kare, ${(gif.bytes().length / 1024 / 1024).toFixed(1)} MB`)
