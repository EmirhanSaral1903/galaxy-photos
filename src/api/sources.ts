import { fetchApod, fetchNasaItem, searchImages } from './nasa'
import { fetchEsaItem, searchEsa } from './esa'
import type { ImageItem, SearchResult, SourceKey } from '../types'

type SearchFn = (query: string, page: number, signal?: AbortSignal) => Promise<SearchResult>

// Arama yapılabilen görsel kaynakları. Hepsi aynı { items, total, hasMore } biçimini döndürür.
export const SOURCES: Record<SourceKey, { label: string; search: SearchFn }> = {
  nasa: { label: 'NASA', search: searchImages },
  webb: { label: 'ESA/Webb', search: (q, page, signal) => searchEsa('webb', q, page, signal) },
  hubble: { label: 'ESA/Hubble', search: (q, page, signal) => searchEsa('hubble', q, page, signal) },
}

// Arama sonuçları kısa süre bellekte tutulur: filtreler arasında gidip gelmek, geri tuşu ve
// aynı aramayı tekrarlamak ağa gitmeden anında açılır. (ESA/Hubble bazen 20+ sn sürebiliyor.)
const CACHE_TTL_MS = 10 * 60 * 1000
const CACHE_MAX = 60
const searchCache = new Map<string, { at: number; result: SearchResult }>()

export async function searchSource(
  source: SourceKey,
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchResult> {
  const key = `${source}|${query}|${page}`
  const hit = searchCache.get(key)
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.result

  const result = await SOURCES[source].search(query, page, signal)
  searchCache.delete(key) // Yeniden ekleyince en sona geçer (en yeni).
  searchCache.set(key, { at: Date.now(), result })
  // En eski kaydı at (Map ekleme sırasını korur).
  if (searchCache.size > CACHE_MAX) {
    const oldest = searchCache.keys().next().value
    if (oldest !== undefined) searchCache.delete(oldest)
  }
  return result
}

/** Testler için önbelleği temizler. */
export const clearSearchCache = () => searchCache.clear()

/**
 * Görsel kimliğinden tek bir görseli getirir. Kimlik biçimleri:
 *   webb-<esaId>, hubble-<esaId>, apod-YYYY-MM-DD, diğerleri NASA kimliği.
 */
export function fetchItemById(id: string, signal?: AbortSignal): Promise<ImageItem> {
  const [prefix, ...rest] = id.split('-')
  const tail = rest.join('-')
  if ((prefix === 'webb' || prefix === 'hubble') && tail) return fetchEsaItem(prefix, tail, signal)
  if (prefix === 'apod' && tail) return fetchApod(signal, tail)
  return fetchNasaItem(id, signal)
}
