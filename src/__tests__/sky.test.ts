import { describe, expect, it } from 'vitest'
import { parseDetails } from '../api/esa'
import { footprint, formatDec, formatRa, initialFov, parseDec, parseRa, parseSkyPosition } from '../lib/sky'
import detailPage from './fixtures/esaDetailPage.html?raw'

describe('koordinat ayrıştırma', () => {
  it('sağ açıklığı saatten dereceye çevirir', () => {
    expect(parseRa('1 29 23.60')).toBeCloseTo(22.3483, 4)
    expect(parseRa('13 29 52.34')).toBeCloseTo(202.468, 3)
    expect(parseRa('24 00 00')).toBeUndefined()
    expect(parseRa('')).toBeUndefined()
  })

  it('dik açıklığı işaretiyle okur (sıfır derecede eksi de korunur)', () => {
    expect(parseDec(`-73° 33' 39.58"`)).toBeCloseTo(-73.5610, 4)
    expect(parseDec(`47° 12' 47.43"`)).toBeCloseTo(47.2132, 4)
    expect(parseDec(`-0° 30' 00"`)).toBeCloseTo(-0.5, 6)
    expect(parseDec('abc')).toBeUndefined()
  })

  it('detay sayfasındaki tabloyu okur', () => {
    const sky = parseSkyPosition(detailPage)
    expect(sky).toMatchObject({ width: 4.43, height: 2.9, rotation: 8.7 })
    expect(sky?.ra).toBeCloseTo(22.3483, 4)
    expect(sky?.dec).toBeCloseTo(-73.561, 3)
    expect(parseDetails(detailPage, '').sky).toEqual(sky)
  })

  it('"left of vertical" açısı eksi olur; tablo yoksa konum yok', () => {
    const html = (dec: string, orientation: string) =>
      `<tr><th>Position (RA):</th><td>10 23 58.60</td></tr><tr><th>Position (Dec):</th><td>${dec}</td></tr>` +
      `<tr><th>Orientation:</th><td>${orientation}</td></tr>`
    expect(parseSkyPosition(html(`-57&deg 44' 40.62"`, 'North is 218.6&deg; left of vertical'))?.rotation).toBe(-218.6)
    expect(parseSkyPosition('<p>Artist’s impression</p>')).toBeUndefined()
  })
})

describe('gök haritası hesapları', () => {
  it('dönük olmayan görselin köşeleri merkezin çevresinde, alan boyutunda', () => {
    const corners = footprint({ ra: 180, dec: 0, width: 6, height: 3 })!
    // Sol üst köşe: doğu (RA büyük) ve kuzey.
    expect(corners[0]![0]).toBeCloseTo(180.05, 6)
    expect(corners[0]![1]).toBeCloseTo(0.025, 6)
    expect(corners[2]![0]).toBeCloseTo(179.95, 6)
    expect(corners[2]![1]).toBeCloseTo(-0.025, 6)
  })

  it('90° dönük görselde uzun kenar kuzey-güney yönüne geçer', () => {
    const corners = footprint({ ra: 180, dec: 0, width: 6, height: 3, rotation: 90 })!
    const decs = corners.map(([, dec]) => dec)
    const ras = corners.map(([ra]) => ra)
    expect(Math.max(...decs) - Math.min(...decs)).toBeCloseTo(0.1, 6)
    expect(Math.max(...ras) - Math.min(...ras)).toBeCloseTo(0.05, 6)
  })

  it('yüksek dik açıklıkta RA farkı genişler; RA 0° çevresinde sarılır', () => {
    const corners = footprint({ ra: 0.01, dec: 60, width: 6, height: 6 })!
    expect(corners[0]![0]).toBeCloseTo(0.11, 6) // 0.05 / cos(60°) = 0.1
    expect(corners[1]![0]).toBeCloseTo(359.91, 6)
    expect(footprint({ ra: 1, dec: 1 })).toBeUndefined()
  })

  it('ilk görüş alanı görselin dört katı, makul sınırlar içinde', () => {
    expect(initialFov({ ra: 0, dec: 0, width: 4.43, height: 2.9 })).toBe(0.3)
    expect(initialFov({ ra: 0, dec: 0, width: 30 })).toBe(2)
    expect(initialFov({ ra: 0, dec: 0, width: 6000 })).toBe(60)
  })

  it('koordinatları okunur biçimde yazar', () => {
    expect(formatRa(22.3483)).toBe('01h 29m 23.6s')
    expect(formatDec(-73.561)).toBe('−73° 33′ 39.6″')
    expect(formatDec(5.0001)).toBe('+5° 00′ 00.4″')
  })
})
