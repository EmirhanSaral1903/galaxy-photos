import { describe, expect, it } from 'vitest'
import { MAX_SINGLE_IMAGE_BYTES, zoomSourceFor } from '../lib/zoomSource'

describe('zoomSourceFor', () => {
  it('ESA görselleri için Zoomify döşemelerini kullanır', () => {
    const src = zoomSourceFor({ esaSite: 'hubble', esaId: 'heic2007a', width: 40000, height: 20000 })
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
    const item = { original: 'https://x/orig.jpg', originalBytes: 4_000_000, preview: 'https://x/large.jpg' }
    expect(zoomSourceFor(item)).toEqual({ kind: 'image', url: 'https://x/orig.jpg' })
  })

  it('orijinal çok büyükse, boyutu bilinmiyorsa ya da resim değilse (ör. .tif) büyük sürüme düşer', () => {
    const preview = 'https://x/large.jpg'
    expect(zoomSourceFor({ original: 'https://x/o.jpg', originalBytes: MAX_SINGLE_IMAGE_BYTES + 1, preview }).url).toBe(preview)
    expect(zoomSourceFor({ original: 'https://x/o.jpg', preview }).url).toBe(preview)
    expect(zoomSourceFor({ original: 'https://x/o.tif', originalBytes: 100, preview }).url).toBe(preview)
  })

  it('videolarda yakınlaştırma sunmaz', () => {
    expect(zoomSourceFor({ isVideo: true, preview: 'p' })).toBeNull()
  })
})
