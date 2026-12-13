// scripts/og-card.html sayfasının 1200×630 ekran görüntüsünü alıp public/og-image.jpg olarak kaydeder.
// Chrome ya da Edge gerekir; yolu CHROME_PATH ile verilebilir.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)
const browser = candidates.find((p) => existsSync(p))
if (!browser) throw new Error('Chrome/Edge bulunamadı. CHROME_PATH ile yolunu ver.')

const page = pathToFileURL(resolve('scripts/og-card.html')).href
const out = resolve('public/og-image.jpg')
execFileSync(browser, [
  '--headless',
  '--disable-gpu',
  '--hide-scrollbars',
  '--window-size=1200,630',
  '--virtual-time-budget=10000', // arka plan görselinin inmesini bekle
  `--screenshot=${out}`,
  page,
])
console.log(`Kaydedildi: ${out}`)
