// ESA/Webb ve ESA/Hubble arşivleri.
// Resmi bir JSON API'leri yok; ama arşiv sayfaları görsel listesini sayfanın içine
// `var images = [...]` olarak gömüyor ve CORS'a izin veriyorlar. Bu listeyi okuyoruz.
// Görseller CC BY 4.0 lisanslı: kaynak (credit) gösterilmesi zorunlu.

import { AppError } from '../lib/errors'
import { parseSkyPosition } from '../lib/sky'
import type { EsaSiteKey, ImageItem, ItemDetails, SearchResult } from '../types'

export const ESA_PAGE_SIZE = 50

interface EsaSite {
  name: string
  site: string
  cdn: string
  defaultCredit: string
}

export const ESA_SITES: Record<EsaSiteKey, EsaSite> = {
  webb: {
    name: 'ESA/Webb',
    site: 'https://esawebb.org',
    cdn: 'https://cdn.esawebb.org',
    defaultCredit: 'ESA/Webb, NASA & CSA',
  },
  hubble: {
    name: 'ESA/Hubble',
    site: 'https://esahubble.org',
    cdn: 'https://cdn.esahubble.org',
    defaultCredit: 'ESA/Hubble & NASA',
  },
}

const field = (block: string, name: string): string | undefined =>
  block.match(new RegExp(`${name}:\\s*'((?:[^'\\\\]|\\\\.)*)'`))?.[1]
const numField = (block: string, name: string): number | undefined =>
  Number(block.match(new RegExp(`${name}:\\s*(\\d+)`))?.[1]) || undefined

// JS dizesindeki kaçışları (\' gibi) ve HTML kodlarını (&amp; gibi) düz metne çevirir.
const decode = (text = ''): string =>
  new DOMParser().parseFromString(text.replace(/\\(.)/g, '$1'), 'text/html').body.textContent ?? ''

/** Gömülü listedeki bir kaydı ortak biçime çevirir; kimliği olmayan bozuk kayıtlar için null. */
function toItem(siteKey: EsaSiteKey, block: string): ImageItem | null {
  const { cdn, site, name, defaultCredit } = ESA_SITES[siteKey]
  const id = field(block, 'id')
  if (!id) return null
  const img = (size: string) => `${cdn}/archives/images/${size}/${id}.jpg`
  return {
    id: `${siteKey}-${id}`,
    esaId: id,
    esaSite: siteKey,
    title: decode(field(block, 'title')) || 'Başlıksız',
    description: '', // Lightbox açılınca detay sayfasından yüklenir.
    credit: defaultCredit,
    thumb: img('thumb300y'),
    card: img('thumb700x'),
    cardSrcSet: `${img('thumb700x')} 700w, ${img('screen')} 1280w`,
    preview: img('screen'),
    original: img('large'), // Bazı görsellerde 100 MB'ı geçebilir, sadece istek üzerine açılır.
    width: numField(block, 'width'),
    height: numField(block, 'height'),
    source: name,
    sourceUrl: `${site}/images/${id}/`,
    license: 'CC BY 4.0',
  }
}

/** ESA arşivinde arama yapar. Sorgu boşsa en yeni görselleri getirir. */
export async function searchEsa(
  siteKey: EsaSiteKey,
  query: string,
  page = 1,
  signal?: AbortSignal,
): Promise<SearchResult> {
  const { site } = ESA_SITES[siteKey]
  const path = page > 1 ? `/images/page/${page}/` : '/images/'
  const params = query ? `?${new URLSearchParams({ search: query })}` : ''
  const res = await fetch(`${site}${path}${params}`, { signal })
  // Son sayfadan sonrası 404 döner; bunu "sonuç kalmadı" olarak yorumluyoruz.
  if (res.status === 404) return { items: [], total: 0, hasMore: false }
  if (!res.ok) throw new AppError('search', { source: ESA_SITES[siteKey].name, status: res.status })

  const { items, total } = parseArchivePage(siteKey, await res.text())
  return { items, total, hasMore: page * ESA_PAGE_SIZE < total }
}

/** Arşiv sayfasının HTML'inden gömülü görsel listesini ve toplam sonuç sayısını çıkarır. */
export function parseArchivePage(siteKey: EsaSiteKey, html: string): { items: ImageItem[]; total: number } {
  const list = html.match(/var images = \[([\s\S]*?)\];/)?.[1] ?? ''
  const items = (list.match(/\{[\s\S]*?\}/g) ?? [])
    .map((block) => toItem(siteKey, block))
    .filter((i): i is ImageItem => i !== null)
  const total = Number(html.match(/Showing \d+ to \d+ of (\d+)/)?.[1]) || items.length
  return { items, total }
}

/** Detay sayfasından açıklama, tarih ve tam kaynak bilgisini çeker. */
export async function fetchEsaDetails(item: ImageItem, signal?: AbortSignal): Promise<ItemDetails> {
  const res = await fetch(item.sourceUrl, { signal })
  if (!res.ok) throw new AppError('details', { status: res.status })
  return parseDetails(await res.text(), item.credit)
}

/** Tek bir ESA görselini kimliğiyle, detaylarıyla birlikte getirir (paylaşılan bağlantılar için). */
export async function fetchEsaItem(siteKey: EsaSiteKey, esaId: string, signal?: AbortSignal): Promise<ImageItem> {
  const { site } = ESA_SITES[siteKey]
  const res = await fetch(`${site}/images/${encodeURIComponent(esaId)}/`, { signal })
  if (!res.ok) throw new AppError(res.status === 404 ? 'notFound' : 'fetchItem', { status: res.status })
  const html = await res.text()

  // Liste sayfasındaki biçimi taklit edip aynı dönüştürücüyü kullanıyoruz.
  const title = html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1]?.trim() ?? ''
  const size = html.match(/Size:\s*<\/th>\s*<td[^>]*>\s*(\d+) x (\d+)/)
  const block = `id: '${esaId}', title: '${title.replace(/'/g, "\\'")}', width: ${size?.[1] ?? 0}, height: ${size?.[2] ?? 0}`
  const item = toItem(siteKey, block)
  if (!item) throw new AppError('notFound')
  return { ...item, ...parseDetails(html, item.credit) }
}

/** Detay sayfasının HTML'inden açıklama, kaynak ve yayın tarihini çıkarır. */
export function parseDetails(html: string, fallbackCredit: string): ItemDetails {
  // Açıklama, görsel bloğunun betiğinden sonra başlayıp "Credit:" etiketine kadar sürüyor.
  const descHtml = html.match(/<\/script>\s*((?:(?!<\/script>)[\s\S])*?)<strong>Credit:<\/strong>/)?.[1]
  const creditHtml = html.match(/<div class="credit">([\s\S]*?)<\/div>/)?.[1]
  const dateText = html.match(/Release date:\s*<\/th>\s*<td[^>]*>\s*([^<]+?)\s*</)?.[1]

  const toText = (h: string): string => {
    const doc = new DOMParser().parseFromString(h, 'text/html')
    // Paragraflar arasında boş satır kalsın.
    return (
      [...doc.querySelectorAll('p')]
        .map((p) => (p.textContent ?? '').trim())
        .filter(Boolean)
        .join('\n\n') || (doc.body.textContent ?? '').trim()
    )
  }

  return {
    description: descHtml ? toText(descHtml) : '',
    credit: creditHtml ? toText(creditHtml) : fallbackCredit,
    date: dateText ? parseEnglishDate(dateText) : undefined,
    sky: parseSkyPosition(html),
  }
}

// "23 October 2024, 17:00" → "2024-10-23"
function parseEnglishDate(text: string): string | undefined {
  const d = new Date(`${text.split(',')[0]} UTC`)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10)
}
