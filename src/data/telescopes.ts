// Hazır filtreler. Arşivler İngilizce olduğu için sorgular İngilizce.
// Webb ve Hubble, ESA'nın seçilmiş bilim görselleri arşivinden gelir (boş sorgu = en yeniler).
// Diğerleri NASA kütüphanesinden; sorgular, teleskobun kendi fotoğrafları yerine
// çektiği görüntüleri getirecek şekilde seçildi.
import type { SourceKey } from '../types'

export interface Telescope {
  label: string
  source: SourceKey
  query: string
}

export const TELESCOPES: Telescope[] = [
  { label: 'Hepsi', source: 'nasa', query: 'galaxy nebula' },
  { label: 'James Webb', source: 'webb', query: '' },
  { label: 'Hubble', source: 'hubble', query: '' },
  { label: 'Chandra', source: 'nasa', query: 'chandra x-ray observatory image' },
  { label: 'Spitzer', source: 'nasa', query: 'spitzer nebula' },
  { label: 'Mars', source: 'nasa', query: 'curiosity mars surface' },
]

/** Bir arşivin boş kutuyla seçildiğinde kullandığı varsayılan sorgu. */
export const defaultQuery = (source: SourceKey): string => TELESCOPES.find((t) => t.source === source)?.query ?? ''
