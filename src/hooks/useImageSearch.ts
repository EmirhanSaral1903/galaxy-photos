import { useCallback, useEffect, useRef, useState } from 'react'
import { searchSource } from '../api/sources'
import { isAbortError, toErrorInfo, type ErrorInfo } from '../lib/errors'
import type { ImageItem, SourceKey } from '../types'

// Bu süreden uzun süren isteklerde kullanıcıya "arşiv yavaş" bilgisi gösterilir.
export const SLOW_AFTER_MS = 5000

/**
 * Seçili kaynakta (NASA, ESA/Webb, ESA/Hubble) sayfa sayfa sonuç biriktirir.
 * Kaynak ya da sorgu değişince listeyi sıfırlar ve devam eden eski isteği iptal eder.
 */
export function useImageSearch(source: SourceKey, query: string) {
  // Sonuçların hangi aramaya ait olduğunu tek bir anahtarla izliyoruz.
  const key = `${source}:${query}`
  const [items, setItems] = useState<ImageItem[]>([])
  // Sonuçların hangi sorguya ait olduğu; sorgu değişince eski sonuçları hemen gizlemek için.
  const [itemsQuery, setItemsQuery] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [slow, setSlow] = useState(false)
  // Hata, hangi sayfa yüklenirken oluştuysa "Tekrar dene" o sayfayı yeniden ister.
  const [error, setError] = useState<{ info: ErrorInfo; page: number } | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const load = useCallback(async (src: SourceKey, q: string, pageToLoad: number) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setSlow(false)
    setError(null)
    const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    try {
      const result = await searchSource(src, q, pageToLoad, controller.signal)
      setItems((prev) => {
        if (pageToLoad === 1) return result.items
        // Aynı görsel farklı sayfalarda tekrar gelebiliyor; çiftleri ayıkla.
        const seen = new Set(prev.map((i) => i.id))
        return [...prev, ...result.items.filter((i) => !seen.has(i.id))]
      })
      setItemsQuery(`${src}:${q}`)
      setTotal(result.total)
      setHasMore(result.hasMore)
      setPage(pageToLoad)
    } catch (err) {
      if (!isAbortError(err)) setError({ info: toErrorInfo(err), page: pageToLoad })
    } finally {
      clearTimeout(slowTimer)
      if (controllerRef.current === controller) {
        setLoading(false)
        setSlow(false)
      }
    }
  }, [])

  useEffect(() => {
    load(source, query, 1)
    return () => controllerRef.current?.abort()
  }, [source, query, load])

  const loadMore = useCallback(() => {
    // Hata varken sonsuz kaydırma isteği tekrar tekrar göndermesin; kullanıcı "Tekrar dene"ye basar.
    if (!loading && !error && hasMore) load(source, query, page + 1)
  }, [loading, error, hasMore, load, source, query, page])

  const retry = useCallback(() => {
    load(source, query, error?.page ?? 1)
  }, [load, source, query, error])

  const isCurrent = itemsQuery === key
  return {
    items: isCurrent ? items : [],
    total: isCurrent ? total : 0,
    hasMore: isCurrent && hasMore,
    loading,
    slow,
    error: error?.info ?? null,
    retry,
    loadMore,
  }
}
