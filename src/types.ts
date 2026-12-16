// Uygulama genelinde paylaşılan veri tipleri.

/** Görselleri arayabildiğimiz arşivler. */
export type SourceKey = 'nasa' | 'webb' | 'hubble'

/** ESA'nın iki arşivi (aynı altyapıyı kullanıyorlar). */
export type EsaSiteKey = 'webb' | 'hubble'

/**
 * Tüm kaynaklardan (NASA, ESA, APOD) gelen görsellerin ortak biçimi.
 * Bileşenler sadece bu tipi görür; her API kendi yanıtını buna çevirir.
 */
export interface ImageItem {
  /** Uygulama içi benzersiz kimlik: NASA kimliği, "webb-<id>", "hubble-<id>" ya da "apod-YYYY-MM-DD". */
  id: string
  title: string
  description: string
  /** YYYY-MM-DD */
  date?: string
  credit: string
  /** En küçük önizleme (lightbox açılırken anında gösterilir). */
  thumb: string
  /** Galeri kartı görseli. */
  card: string
  cardSrcSet?: string
  /** Lightbox'ta gösterilen büyük görsel. */
  preview: string
  /** Hero için duyarlı boyutlar. */
  heroSrcSet?: string
  /** En büyük / orijinal dosya (ya da video adresi). */
  original: string
  originalBytes?: number
  width?: number
  height?: number
  isVideo?: boolean
  /** Kaynağın görünen adı, örn. "ESA/Webb". */
  source: string
  sourceUrl: string
  license?: string
  /** Sadece ESA görsellerinde. */
  esaSite?: EsaSiteKey
  esaId?: string
  /** Gökyüzündeki yeri (ESA detay sayfasından; çizimlerde ve NASA görsellerinde yok). */
  sky?: SkyPosition
}

/** Bir görselin gökyüzündeki konumu. */
export interface SkyPosition {
  /** Sağ açıklık, derece (0–360) */
  ra: number
  /** Dik açıklık, derece (−90…+90) */
  dec: number
  /** Görüş alanı, yay dakikası */
  width?: number
  height?: number
  /** Görüntüde kuzeyin dikeyden saat yönünde dönüş açısı, derece */
  rotation?: number
}

export interface SearchResult {
  items: ImageItem[]
  total: number
  hasMore: boolean
}

/** Lightbox açılınca ESA detay sayfasından tamamlanan alanlar. */
export interface ItemDetails {
  description: string
  credit: string
  date?: string
  sky?: SkyPosition
}

export type View = 'search' | 'favorites' | 'compare'

/** Adres çubuğunda tutulan sayfa durumu. */
export interface UrlState {
  source: SourceKey
  query: string
  view: View
  /** Açık görselin kimliği. */
  image: string | null
  /** Karşılaştırma çifti kimliği. */
  pair: string | null
  /** APOD tarihi (YYYY-MM-DD). */
  date: string | null
}
