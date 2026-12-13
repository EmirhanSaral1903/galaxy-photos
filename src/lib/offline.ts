import type { ImageItem } from '../types'

/** Bir görselin galeride, lightbox'ta ve hero'da kullanılabilecek tüm adresleri. */
export function imageUrls(item: ImageItem): string[] {
  const fromSrcSet = (srcSet?: string) => srcSet?.split(',').map((entry) => entry.trim().split(/\s+/)[0] ?? '') ?? []
  const urls = [item.thumb, item.card, item.preview, ...fromSrcSet(item.cardSrcSet), ...fromSrcSet(item.heroSrcSet)]
  return [...new Set(urls.filter(Boolean))]
}

/**
 * Favoriye eklenen görseli, internet kesildiğinde de açılabilsin diye hemen indirir.
 * İstekler service worker'dan geçer ve görsel önbelleğine yazılır (bkz. vite.config.js).
 * Service worker yoksa (ilk ziyaret, geliştirme ortamı) hiçbir şey yapmaz.
 */
export function saveForOffline(item: ImageItem): void {
  if (item.isVideo || !navigator.serviceWorker?.controller) return
  for (const url of imageUrls(item)) {
    // no-cors: NASA'nın görsel sunucusu CORS izni vermiyor; <img> ile aynı şekilde istiyoruz.
    fetch(url, { mode: 'no-cors' }).catch(() => {})
  }
}
