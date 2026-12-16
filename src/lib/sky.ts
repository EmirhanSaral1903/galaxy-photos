// ESA görsel sayfalarındaki gökyüzü koordinatlarını okur ve gök haritası için hesaplar (saf fonksiyonlar).
//
// Sayfada şöyle bir tablo var:
//   Position (RA):   1 29 23.60                    (saat dakika saniye)
//   Position (Dec):  -73&deg 33' 39.58"            (derece dakika saniye)
//   Field of view:   4.43 x 2.90 arcminutes
//   Orientation:     North is 8.7&deg; right of vertical

import type { SkyPosition } from '../types'

const cell = (html: string, label: string) =>
  html.match(new RegExp(`${label}:\\s*</th>\\s*<td[^>]*>([^<]*)</td>`))?.[1]?.replace(/&deg;?/g, '°').trim()

/** "1 29 23.60" → derece (1 saat = 15°). */
export function parseRa(text: string): number | undefined {
  const m = text.match(/^(\d{1,2})\s+(\d{1,2})\s+(\d+(?:\.\d+)?)$/)
  if (!m) return undefined
  const ra = (Number(m[1]) + Number(m[2]) / 60 + Number(m[3]) / 3600) * 15
  return ra < 360 ? ra : undefined
}

/** "-73° 33' 39.58\"" → derece. Eksi işareti "-0° 12'" gibi sıfır derecede de korunur. */
export function parseDec(text: string): number | undefined {
  const m = text.match(/^([+\-−]?)(\d{1,2})°\s*(\d{1,2})'\s*(\d+(?:\.\d+)?)"?$/)
  if (!m) return undefined
  const value = Number(m[2]) + Number(m[3]) / 60 + Number(m[4]) / 3600
  if (value > 90) return undefined
  return m[1] === '-' || m[1] === '−' ? -value : value
}

/** Sayfadaki koordinat tablosu; yoksa (ör. çizimler, uzay aracı fotoğrafları) undefined. */
export function parseSkyPosition(html: string): SkyPosition | undefined {
  const ra = parseRa(cell(html, 'Position \\(RA\\)') ?? '')
  const dec = parseDec(cell(html, 'Position \\(Dec\\)') ?? '')
  if (ra === undefined || dec === undefined) return undefined

  const fov = cell(html, 'Field of view')?.match(/([\d.]+)\s*x\s*([\d.]+)\s*arcminutes/)
  const orientation = cell(html, 'Orientation')?.match(/North is ([\d.]+)°\s*(left|right) of vertical/)
  return {
    ra,
    dec,
    ...(fov && { width: Number(fov[1]), height: Number(fov[2]) }),
    // Kuzeyin dikeyden saat yönünde (sağa) dönüş açısı.
    ...(orientation && { rotation: Number(orientation[1]) * (orientation[2] === 'left' ? -1 : 1) }),
  }
}

/**
 * Görselin gökyüzünde kapladığı dikdörtgenin dört köşesi ([ra, dec] derece).
 * Küçük alanlar için düzlem yaklaşımı yeterli: RA farkı cos(dec) ile ölçeklenir.
 */
export function footprint(sky: SkyPosition): [number, number][] | undefined {
  if (!sky.width || !sky.height) return undefined
  const w = sky.width / 60 / 2
  const h = sky.height / 60 / 2
  // Görüntünün dikdörtgenini `rotation` kadar döndürüyoruz. (İşaret, Aladin'in AVM etiketlerinden
  // yerleştirdiği gerçek fotoğrafla karşılaştırılarak doğrulandı.)
  const angle = ((sky.rotation ?? 0) * Math.PI) / 180
  const cosDec = Math.max(Math.cos((sky.dec * Math.PI) / 180), 1e-6)
  return [
    [-w, h],
    [w, h],
    [w, -h],
    [-w, -h],
  ].map(([x = 0, y = 0]) => {
    // x: görüntüde sağ (gökyüzünde batı = RA azalır), y: görüntüde yukarı
    const east = -(x * Math.cos(angle) - y * Math.sin(angle))
    const north = x * Math.sin(angle) + y * Math.cos(angle)
    return [(sky.ra + east / cosDec + 360) % 360, sky.dec + north]
  })
}

/** Haritanın ilk açılıştaki görüş alanı (derece): görselin birkaç katı, çevresi de görünsün. */
export const initialFov = (sky: SkyPosition) => Math.min(Math.max(((sky.width ?? 5) / 60) * 4, 0.3), 60)

/** Saniyeyi tek ondalıkla ve iki haneli yazar: 3.6 → "03.6" */
const seconds = (s: number) => s.toFixed(1).padStart(4, '0')

/** 22.3483° → "01h 29m 23.6s" (astronomideki standart yazım) */
export function formatRa(ra: number): string {
  const totalSeconds = (ra / 15) * 3600
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${seconds(s)}s`
}

/** -73.5610 → "−73° 33′ 39.6″" */
export function formatDec(dec: number): string {
  const totalSeconds = Math.abs(dec) * 3600
  const d = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${dec < 0 ? '−' : '+'}${d}° ${String(m).padStart(2, '0')}′ ${seconds(s)}″`
}
