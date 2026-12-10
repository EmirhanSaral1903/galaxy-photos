import { fetchApod, fetchNasaItem, searchImages } from './nasa'
import { fetchEsaItem, searchEsa } from './esa'

// Arama yapılabilen görsel kaynakları. Hepsi aynı { items, total, hasMore } biçimini döndürür.
export const SOURCES = {
  nasa: { label: 'NASA', search: searchImages },
  webb: { label: 'ESA/Webb', search: (q, page, signal) => searchEsa('webb', q, page, signal) },
  hubble: { label: 'ESA/Hubble', search: (q, page, signal) => searchEsa('hubble', q, page, signal) },
}

export const searchSource = (source, query, page, signal) => SOURCES[source].search(query, page, signal)

/**
 * Görsel kimliğinden tek bir görseli getirir. Kimlik biçimleri:
 *   webb-<esaId>, hubble-<esaId>, apod-YYYY-MM-DD, diğerleri NASA kimliği.
 */
export function fetchItemById(id, signal) {
  const [prefix, ...rest] = id.split('-')
  const tail = rest.join('-')
  if ((prefix === 'webb' || prefix === 'hubble') && tail) return fetchEsaItem(prefix, tail, signal)
  if (prefix === 'apod' && tail) return fetchApod(signal, tail)
  return fetchNasaItem(id, signal)
}
