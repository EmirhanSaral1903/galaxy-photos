// Derin yakınlaştırma için görselin nasıl yükleneceğine karar verir (saf fonksiyon, test edilebilir).
//
// - ESA görselleri: ESA'nın Zoomify döşemeleri. Görselin tamamı yerine sadece ekranda görünen
//   parçalar indirilir; 30.000 piksellik görseller bile akıcı yakınlaşır.
// - NASA görselleri: döşeme yok. Orijinal dosya makul boyuttaysa onu, değilse 1920 px sürümü açarız.

export const MAX_SINGLE_IMAGE_BYTES = 15 * 1024 * 1024

import type { EsaSiteKey, ImageItem } from '../types'

const ESA_CDN: Record<EsaSiteKey, string> = {
  webb: 'https://cdn.esawebb.org',
  hubble: 'https://cdn.esahubble.org',
}

/** OpenSeadragon'un Zoomify döşeme kaynağı tanımı. */
export interface ZoomifyTileSource {
  type: 'zoomifytileservice'
  width: number
  height: number
  tilesUrl: string
}

export type ZoomSource = { kind: 'tiles'; tileSource: ZoomifyTileSource } | { kind: 'image'; url: string }

export function zoomSourceFor(item: ImageItem): ZoomSource | null {
  if (item.isVideo) return null

  if (item.esaSite && item.esaId && item.width && item.height) {
    return {
      kind: 'tiles',
      tileSource: {
        type: 'zoomifytileservice',
        width: item.width,
        height: item.height,
        tilesUrl: `${ESA_CDN[item.esaSite]}/archives/images/zoomable/${item.esaId}/`,
      },
    }
  }

  const original = item.original
  const isRaster = /\.(jpe?g|png|webp)$/i.test(original)
  if (isRaster && item.originalBytes && item.originalBytes <= MAX_SINGLE_IMAGE_BYTES) {
    return { kind: 'image', url: original }
  }
  return item.preview ? { kind: 'image', url: item.preview } : null
}
