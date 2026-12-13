// NASA API'leri ile konuşan tek yer. Bileşenler sadece normalize edilmiş veriyi görür.

const API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY'
const IMAGES_API = 'https://images-api.nasa.gov'
const APOD_API = 'https://api.nasa.gov/planetary/apod'

export const PAGE_SIZE = 30
// APOD bu sürede yanıt vermezse hero yedek görsele geçer (yedek paralel indirildiği için hazırdır).
const APOD_TIMEOUT_MS = 4000

// Bazı NASA bağlantıları http ile geliyor; karışık içerik uyarısı almamak için https'e çeviriyoruz.
const toHttps = (url) => url?.replace(/^http:\/\//, 'https://')

// Açıklamalarda HTML etiketleri ve &quot; gibi kodlar olabiliyor; düz metne çeviriyoruz.
// DOMParser betik çalıştırmaz, bu yüzden güvenle kullanılabilir.
const stripHtml = (text = '') =>
  new DOMParser().parseFromString(text, 'text/html').body.textContent.trim()

/** images-api.nasa.gov araması sonucundaki tek bir öğeyi ortak biçime çevirir. */
function normalizeSearchItem(item) {
  const data = item.data?.[0] ?? {}
  const links = item.links ?? []
  const byName = (suffix) => links.find((l) => l.href.includes(`~${suffix}.`))?.href

  const thumb = byName('thumb') ?? links[0]?.href
  const medium = byName('medium') ?? byName('small') ?? thumb
  const large = byName('large') ?? medium
  const original = links.find((l) => l.rel === 'canonical')?.href ?? byName('orig') ?? large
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
    cardSrcSet: byName('small') && byName('medium')
      ? `${toHttps(byName('small'))} 640w, ${toHttps(byName('medium'))} 1280w`
      : undefined,
    original: toHttps(original),
    width: sized?.width,
    height: sized?.height,
    originalBytes: canonical?.size,
    source: 'NASA Image Library',
    sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(data.nasa_id)}`,
  }
}

/**
 * NASA görsel kütüphanesinde arama yapar.
 * @returns {Promise<{items: object[], total: number, hasMore: boolean}>}
 */
export async function searchImages(query, page = 1, signal) {
  const params = new URLSearchParams({
    q: query,
    media_type: 'image',
    page: String(page),
    page_size: String(PAGE_SIZE),
  })
  const res = await fetch(`${IMAGES_API}/search?${params}`, { signal })
  if (!res.ok) throw new Error(`Arama başarısız oldu (HTTP ${res.status})`)

  const { collection } = await res.json()
  const items = collection.items.map(normalizeSearchItem).filter((i) => i.id && i.thumb)
  const hasMore = collection.links?.some((l) => l.rel === 'next') ?? false
  return { items, total: collection.metadata?.total_hits ?? items.length, hasMore }
}

/** Tek bir NASA görselini kimliğiyle getirir (paylaşılan bağlantılar için). */
export async function fetchNasaItem(nasaId, signal) {
  const params = new URLSearchParams({ nasa_id: nasaId, media_type: 'image' })
  const res = await fetch(`${IMAGES_API}/search?${params}`, { signal })
  if (!res.ok) throw new Error(`Görsel alınamadı (HTTP ${res.status})`)
  const { collection } = await res.json()
  const item = collection.items[0]
  if (!item) throw new Error('Görsel bulunamadı')
  return normalizeSearchItem(item)
}

/**
 * Günün astronomi fotoğrafını (APOD) getirir. Video günlerinde küçük resmi kullanır.
 * @param {string} [date] YYYY-MM-DD; verilmezse bugünün fotoğrafı.
 */
export async function fetchApod(signal, date) {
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

  const d = await res.json()
  const isVideo = d.media_type === 'video'
  const image = isVideo ? d.thumbnail_url : d.url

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
