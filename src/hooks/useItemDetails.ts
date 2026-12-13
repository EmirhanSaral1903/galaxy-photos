import { useEffect, useState } from 'react'
import { fetchEsaDetails } from '../api/esa'
import { isAbortError } from '../lib/errors'
import type { ImageItem, ItemDetails } from '../types'

// Aynı görsel tekrar açılınca yeniden indirmemek için oturum boyunca saklanır.
const cache = new Map<string, ItemDetails>()

/**
 * ESA görsellerinin listede açıklaması yok; lightbox açılınca detay sayfasından tamamlar.
 * NASA görselleri zaten tam geldiği için olduğu gibi döner.
 */
export function useItemDetails(item: ImageItem): { item: ImageItem; loadingDetails: boolean } {
  // Görsel kimliği → detaylar; null = getirilemedi.
  const [fetched, setFetched] = useState<Record<string, ItemDetails | null>>({})

  const needsDetails = Boolean(item.esaSite)
  const details = cache.get(item.id) ?? fetched[item.id]

  useEffect(() => {
    if (!needsDetails || cache.has(item.id)) return
    const controller = new AbortController()
    fetchEsaDetails(item, controller.signal)
      .then((d) => {
        cache.set(item.id, d)
        setFetched((prev) => ({ ...prev, [item.id]: d }))
      })
      .catch((err) => {
        // Detay gelmezse başlık ve görselle yetiniriz; "yükleniyor" durumundan çıkmak için null yaz.
        if (!isAbortError(err)) setFetched((prev) => ({ ...prev, [item.id]: null }))
      })
    return () => controller.abort()
  }, [item, needsDetails])

  return {
    item: details ? { ...item, ...details } : item,
    loadingDetails: needsDetails && details === undefined,
  }
}
