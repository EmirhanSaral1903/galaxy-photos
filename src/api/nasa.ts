// NASA API'leri ile konuşan tek yer. Bileşenler sadece normalize edilmiş veriyi görür.
import type { ImageItem, SearchResult } from '../types'

/** images-api.nasa.gov yanıtındaki bir sürüm (küçük, orta, büyük, orijinal…). */
interface NasaLink {
  href: string
  rel?: string
  width?: number
  height?: number
  size?: number
}

interface NasaSearchItem {
  data?: Array<{
    nasa_id?: string
    title?: string
    description?: string
    date_created?: string
    secondary_creator?: string
    photographer?: string
    center?: string
  }>
  links?: NasaLink[]
}

interface NasaSearchResponse {
  collection: {
    items: NasaSearchItem[]
    metadata?: { total_hits?: number }
    links?: Array<{ rel: string; href: string }>
  }
}

interface ApodResponse {
  date: string
  title: string
  explanation: string
  media_type: 'image' | 'video' | string
  url: string
  hdurl?: string
  thumbnail_url?: string
  copyright?: string
}

const API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY'
const IMAGES_API = 'https://images-api.nasa.gov'
const APOD_API = 'https://api.nasa.gov/planetary/apod'

export const PAGE_SIZE = 30
// APOD bu sürede yanıt vermezse hero yedek görsele geçer (yedek paralel indirildiği için hazırdır).
const APOD_TIMEOUT_MS = 4000

// Bazı NASA bağlantıları http ile geliyor; karışık içerik uyarısı almamak için https'e çeviriyoruz.
const toHttps = (url: string): string => url.replace(/^http:\/\//, 'https://')

// Açıklamalarda HTML etiketleri ve &quot; gibi kodlar olabiliyor; düz metne çeviriyoruz.
// DOMParser betik çalıştırmaz, bu yüzden güvenle kullanılabilir.
const stripHtml = (text = ''): string =>
  (new DOMParser().parseFromString(text, 'text/html').body.textContent ?? '').trim()

/**
 * images-api.nasa.gov araması sonucundaki tek bir öğeyi ortak biçime çevirir.
 * Kimliği ya da hiç görseli olmayan bozuk kayıtlar için null döner.
 */
function normalizeSearchItem(item: NasaSearchItem): ImageItem | null {
  const data = item.data?.[0] ?? {}
  const links = item.links ?? []
  const byName = (suffix: string) => links.find((l) => l.href.includes(`~${suffix}.`))?.href

  const thumb = byName('thumb') ?? links[0]?.href
  if (!data.nasa_id || !thumb) return null
  const medium = byName('medium') ?? byName('small') ?? thumb
  const large = byName('large') ?? medium
  const original = links.find((l) => l.rel === 'canonical')?.href ?? byName('orig') ?? large
  const small = byName('small')
  const mediumOnly = byName('medium')
  const canonical = links.find((l) => l.rel === 'canonical')
  // Orijinalin boyutu bazen yazılmıyor; o zaman en azından oranı bilmek için başka bir sürümün boyutunu al.
  const sized = canonical?.width && canonical?.height ? canonical : links.find((l) => l.width && l.height)

  return {
    id: data.nasa_id,
    title: data.title ?? 'Başlıksız',
    description: stripHtml(data.description),
    date: data.date_created?.slice(0, 10),
    credit: data.secondary_creator || data.photographer || data.center || 'NASA',
    thumb: toHttps(thumb),
    preview: toHttps(large),
    card: toHttps(medium),
    // NASA'nın küçük sürümü ~640, orta sürümü ~1280 piksel; tarayıcı ekrana uygun olanı seçer.
    cardSrcSet: small && mediumOnly ? `${toHttps(small)} 640w, ${toHttps(mediumOnly)} 1280w` : undefined,
    original: toHttps(original),
    width: sized?.width,
    height: sized?.height,
    originalBytes: canonical?.size,
    source: 'NASA Image Library',
    sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(data.nasa_id)}`,
  }
}

/** NASA görsel kütüphanesinde arama yapar. */
export async function searchImages(query: string, page = 1, signal?: AbortSignal): Promise<SearchResult> {
  const params = new URLSearchParams({
    q: query,
    media_type: 'image',
    page: String(page),
    page_size: String(PAGE_SIZE),
  })
  const res = await fetch(`${IMAGES_API}/search?${params}`, { signal })
  if (!res.ok) throw new Error(`Arama başarısız oldu (HTTP ${res.status})`)

  const { collection } = (await res.json()) as NasaSearchResponse
  const items = collection.items.map(normalizeSearchItem).filter((i): i is ImageItem => i !== null)
  const hasMore = collection.links?.some((l) => l.rel === 'next') ?? false
  return { items, total: collection.metadata?.total_hits ?? items.length, hasMore }
}

/** Tek bir NASA görselini kimliğiyle getirir (paylaşılan bağlantılar için). */
export async function fetchNasaItem(nasaId: string, signal?: AbortSignal): Promise<ImageItem> {
  const params = new URLSearchParams({ nasa_id: nasaId, media_type: 'image' })
  const res = await fetch(`${IMAGES_API}/search?${params}`, { signal })
  if (!res.ok) throw new Error(`Görsel alınamadı (HTTP ${res.status})`)
  const { collection } = (await res.json()) as NasaSearchResponse
  const item = collection.items[0] && normalizeSearchItem(collection.items[0])
  if (!item) throw new Error('Görsel bulunamadı')
  return item
}

/**
 * Günün astronomi fotoğrafını (APOD) getirir. Video günlerinde küçük resmi kullanır.
 * @param date YYYY-MM-DD; verilmezse bugünün fotoğrafı.
 */
export async function fetchApod(signal?: AbortSignal, date?: string): Promise<ImageItem> {
  const params = new URLSearchParams({ api_key: API_KEY, thumbs: 'true' })
  if (date) params.set('date', date)
  // APOD servisi bazen hiç yanıt vermeden asılı kalıyor; kısa bir süre sonra vazgeçiyoruz.
  // Kullanıcının özellikle seçtiği bir tarih için biraz daha sabırlı davranıyoruz.
  const timeout = AbortSignal.timeout(date ? APOD_TIMEOUT_MS * 3 : APOD_TIMEOUT_MS)
  const res = await fetch(`${APOD_API}?${params}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (res.status === 429) {
    throw new Error('NASA APOD istek sınırı doldu (ücretsiz DEMO_KEY saatlik sınırı). Biraz sonra tekrar dene.')
  }
  if (res.status === 400 || res.status === 404) throw new Error('Bu tarih için APOD fotoğrafı bulunamadı.')
  if (!res.ok) throw new Error(`APOD alınamadı (HTTP ${res.status})`)

  const d = (await res.json()) as ApodResponse
  const isVideo = d.media_type === 'video'
  const image = (isVideo ? d.thumbnail_url : d.url) ?? d.url

  return {
    id: `apod-${d.date}`,
    title: d.title,
    description: d.explanation,
    date: d.date,
    credit: d.copyright?.trim() || 'NASA',
    thumb: image,
    card: image,
    preview: image,
    original: isVideo ? d.url : d.hdurl || d.url,
    isVideo,
    source: 'Astronomy Picture of the Day',
    sourceUrl: `https://apod.nasa.gov/apod/ap${d.date.replaceAll('-', '').slice(2)}.html`,
  }
}
