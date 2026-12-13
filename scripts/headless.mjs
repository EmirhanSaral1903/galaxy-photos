// Ekran görüntüsü almak için yüklü Chrome/Edge'i bulur. Yolu CHROME_PATH ile de verilebilir.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)

/**
 * `url` sayfasının width×height ekran görüntüsünü `out` dosyasına (png/jpg) kaydeder.
 * scale < 1 verilirse görüntü o oranda küçültülür (headless pencere ~500 px'ten dar olamıyor).
 */
export function screenshot(url, out, width, height, scale = 1) {
  const browser = candidates.find((p) => existsSync(p))
  if (!browser) throw new Error('Chrome/Edge bulunamadı. CHROME_PATH ile yolunu ver.')
  execFileSync(browser, [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    `--force-device-scale-factor=${scale}`,
    `--window-size=${width},${height}`,
    '--virtual-time-budget=10000', // görsellerin inmesini bekle
    `--screenshot=${out}`,
    url,
  ])
  console.log(`Kaydedildi: ${out}`)
}
