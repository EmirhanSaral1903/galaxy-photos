// Hazır filtreler. Arşivler İngilizce olduğu için sorgular İngilizce.
// Webb ve Hubble, ESA'nın seçilmiş bilim görselleri arşivinden gelir (boş sorgu = en yeniler).
// Diğerleri NASA kütüphanesinden; sorgular, teleskobun kendi fotoğrafları yerine
// çektiği görüntüleri getirecek şekilde seçildi.
import type { Localized } from '../i18n/lang'
import type { SourceKey } from '../types'

export interface Telescope {
  /** Filtre düğmesinin adı; özel isimler iki dilde aynı. */
  label: Localized
  source: SourceKey
  query: string
}

export const TELESCOPES: Telescope[] = [
  { label: { tr: 'Hepsi', en: 'All' }, source: 'nasa', query: 'galaxy nebula' },
  { label: { tr: 'James Webb', en: 'James Webb' }, source: 'webb', query: '' },
  { label: { tr: 'Hubble', en: 'Hubble' }, source: 'hubble', query: '' },
  { label: { tr: 'Chandra', en: 'Chandra' }, source: 'nasa', query: 'chandra x-ray observatory image' },
  { label: { tr: 'Spitzer', en: 'Spitzer' }, source: 'nasa', query: 'spitzer nebula' },
  { label: { tr: 'Mars', en: 'Mars' }, source: 'nasa', query: 'curiosity mars surface' },
]

/** Bir arşivin boş kutuyla seçildiğinde kullandığı varsayılan sorgu. */
export const defaultQuery = (source: SourceKey): string => TELESCOPES.find((t) => t.source === source)?.query ?? ''
