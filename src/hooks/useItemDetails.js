import { useEffect, useState } from 'react'
import { fetchEsaDetails } from '../api/esa'

// Aynı görsel tekrar açılınca yeniden indirmemek için oturum boyunca saklanır.
const cache = new Map()

/**
 * ESA görsellerinin listede açıklaması yok; lightbox açılınca detay sayfasından tamamlar.
 * NASA görselleri zaten tam geldiği için olduğu gibi döner.
 * @returns {{ item: object, loadingDetails: boolean }}
 */
export function useItemDetails(item) {
  const [fetched, setFetched] = useState({}) // { [id]: details | null }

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
        if (err.name !== 'AbortError') setFetched((prev) => ({ ...prev, [item.id]: null }))
      })
    return () => controller.abort()
  }, [item, needsDetails])

  return {
    item: details ? { ...item, ...details } : item,
    loadingDetails: needsDetails && details === undefined,
  }
}
