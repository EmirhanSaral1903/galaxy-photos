// Derin yakınlaştırma için görselin nasıl yükleneceğine karar verir (saf fonksiyon, test edilebilir).
//
// - ESA görselleri: ESA'nın Zoomify döşemeleri. Görselin tamamı yerine sadece ekranda görünen
//   parçalar indirilir; 30.000 piksellik görseller bile akıcı yakınlaşır.
// - NASA görselleri: döşeme yok. Orijinal dosya makul boyuttaysa onu, değilse 1920 px sürümü açarız.

export const MAX_SINGLE_IMAGE_BYTES = 15 * 1024 * 1024

const ESA_CDN = {
  webb: 'https://cdn.esawebb.org',
  hubble: 'https://cdn.esahubble.org',
}

/**
 * @returns {{ kind: 'tiles', tileSource: object } | { kind: 'image', url: string } | null}
 */
export function zoomSourceFor(item) {
  if (item.isVideo) return null

  if (item.esaSite && item.width && item.height) {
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
  const isRaster = /\.(jpe?g|png|webp)$/i.test(original ?? '')
  if (isRaster && item.originalBytes && item.originalBytes <= MAX_SINGLE_IMAGE_BYTES) {
    return { kind: 'image', url: original }
  }
  return item.preview ? { kind: 'image', url: item.preview } : null
}
