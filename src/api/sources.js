import { searchImages } from './nasa'
import { searchEsa } from './esa'

// Arama yapılabilen görsel kaynakları. Hepsi aynı { items, total, hasMore } biçimini döndürür.
export const SOURCES = {
  nasa: { label: 'NASA', search: searchImages },
  webb: { label: 'ESA/Webb', search: (q, page, signal) => searchEsa('webb', q, page, signal) },
  hubble: { label: 'ESA/Hubble', search: (q, page, signal) => searchEsa('hubble', q, page, signal) },
}

export const searchSource = (source, query, page, signal) => SOURCES[source].search(query, page, signal)
