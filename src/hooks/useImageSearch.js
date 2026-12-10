import { useCallback, useEffect, useRef, useState } from 'react'
import { searchImages } from '../api/nasa'

/**
 * Bir arama sorgusu için sayfa sayfa sonuç biriktirir.
 * Sorgu değişince listeyi sıfırlar ve devam eden eski isteği iptal eder.
 */
export function useImageSearch(query) {
  const [items, setItems] = useState([])
  // Sonuçların hangi sorguya ait olduğu; sorgu değişince eski sonuçları hemen gizlemek için.
  const [itemsQuery, setItemsQuery] = useState(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const controllerRef = useRef(null)

  const load = useCallback(async (q, pageToLoad) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setError(null)
    try {
      const result = await searchImages(q, pageToLoad, controller.signal)
      setItems((prev) => {
        if (pageToLoad === 1) return result.items
        // Aynı görsel farklı sayfalarda tekrar gelebiliyor; çiftleri ayıkla.
        const seen = new Set(prev.map((i) => i.id))
        return [...prev, ...result.items.filter((i) => !seen.has(i.id))]
      })
      setItemsQuery(q)
      setTotal(result.total)
      setHasMore(result.hasMore)
      setPage(pageToLoad)
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    } finally {
      if (controllerRef.current === controller) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!query) return
    load(query, 1)
    return () => controllerRef.current?.abort()
  }, [query, load])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) load(query, page + 1)
  }, [loading, hasMore, load, query, page])

  const isCurrent = itemsQuery === query
  return {
    items: isCurrent ? items : [],
    total: isCurrent ? total : 0,
    hasMore: isCurrent && hasMore,
    loading,
    error,
    loadMore,
  }
}
