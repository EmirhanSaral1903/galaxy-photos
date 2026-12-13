import { describe, expect, it } from 'vitest'
import { MAX_SINGLE_IMAGE_BYTES, zoomSourceFor, type ZoomSource } from '../lib/zoomSource'
import type { ImageItem } from '../types'

// Testte sadece ilgili alanları yazmak için gerisi boş bir görsel.
const item = (fields: Partial<ImageItem>): ImageItem => ({
  id: 'x',
  title: '',
  description: '',
  credit: '',
  thumb: '',
  card: '',
  preview: '',
  original: '',
  source: '',
  sourceUrl: '',
  ...fields,
})
const urlOf = (src: ZoomSource | null) => (src?.kind === 'image' ? src.url : null)

describe('zoomSourceFor', () => {
  it('ESA görselleri için Zoomify döşemelerini kullanır', () => {
    const src = zoomSourceFor(item({ esaSite: 'hubble', esaId: 'heic2007a', width: 40000, height: 20000 }))
    expect(src).toEqual({
      kind: 'tiles',
      tileSource: {
        type: 'zoomifytileservice',
        width: 40000,
        height: 20000,
        tilesUrl: 'https://cdn.esahubble.org/archives/images/zoomable/heic2007a/',
      },
    })
  })

  it('NASA orijinali makul boyuttaysa onu açar', () => {
    const nasa = item({ original: 'https://x/orig.jpg', originalBytes: 4_000_000, preview: 'https://x/large.jpg' })
    expect(zoomSourceFor(nasa)).toEqual({ kind: 'image', url: 'https://x/orig.jpg' })
  })

  it('orijinal çok büyükse, boyutu bilinmiyorsa ya da resim değilse (ör. .tif) büyük sürüme düşer', () => {
    const preview = 'https://x/large.jpg'
    expect(urlOf(zoomSourceFor(item({ original: 'https://x/o.jpg', originalBytes: MAX_SINGLE_IMAGE_BYTES + 1, preview })))).toBe(preview)
    expect(urlOf(zoomSourceFor(item({ original: 'https://x/o.jpg', preview })))).toBe(preview)
    expect(urlOf(zoomSourceFor(item({ original: 'https://x/o.tif', originalBytes: 100, preview })))).toBe(preview)
  })

  it('videolarda yakınlaştırma sunmaz', () => {
    expect(zoomSourceFor(item({ isVideo: true, preview: 'p' }))).toBeNull()
  })
})
