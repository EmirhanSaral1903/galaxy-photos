// ESA/Webb ve ESA/Hubble arşivleri.
// Resmi bir JSON API'leri yok; ama arşiv sayfaları görsel listesini sayfanın içine
// `var images = [...]` olarak gömüyor ve CORS'a izin veriyorlar. Bu listeyi okuyoruz.
// Görseller CC BY 4.0 lisanslı: kaynak (credit) gösterilmesi zorunlu.

export const ESA_PAGE_SIZE = 50

export const ESA_SITES = {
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

const field = (block, name) => block.match(new RegExp(`${name}:\\s*'((?:[^'\\\\]|\\\\.)*)'`))?.[1]
const numField = (block, name) => Number(block.match(new RegExp(`${name}:\\s*(\\d+)`))?.[1]) || undefined

// JS dizesindeki kaçışları (\' gibi) ve HTML kodlarını (&amp; gibi) düz metne çevirir.
const decode = (text = '') =>
  new DOMParser().parseFromString(text.replace(/\\(.)/g, '$1'), 'text/html').body.textContent

function toItem(siteKey, block) {
  const { cdn, site, name, defaultCredit } = ESA_SITES[siteKey]
  const id = field(block, 'id')
  const img = (size) => `${cdn}/archives/images/${size}/${id}.jpg`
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
export async function searchEsa(siteKey, query, page = 1, signal) {
  const { site } = ESA_SITES[siteKey]
  const path = page > 1 ? `/images/page/${page}/` : '/images/'
  const params = query ? `?${new URLSearchParams({ search: query })}` : ''
  const res = await fetch(`${site}${path}${params}`, { signal })
  // Son sayfadan sonrası 404 döner; bunu "sonuç kalmadı" olarak yorumluyoruz.
  if (res.status === 404) return { items: [], total: 0, hasMore: false }
  if (!res.ok) throw new Error(`${ESA_SITES[siteKey].name} araması başarısız oldu (HTTP ${res.status})`)

  const { items, total } = parseArchivePage(siteKey, await res.text())
  return { items, total, hasMore: page * ESA_PAGE_SIZE < total }
}

/** Arşiv sayfasının HTML'inden gömülü görsel listesini ve toplam sonuç sayısını çıkarır. */
export function parseArchivePage(siteKey, html) {
  const list = html.match(/var images = \[([\s\S]*?)\];/)?.[1] ?? ''
  const items = (list.match(/\{[\s\S]*?\}/g) ?? [])
    .map((block) => toItem(siteKey, block))
    .filter((i) => i.esaId)
  const total = Number(html.match(/Showing \d+ to \d+ of (\d+)/)?.[1]) || items.length
  return { items, total }
}

/** Detay sayfasından açıklama, tarih ve tam kaynak bilgisini çeker. */
export async function fetchEsaDetails(item, signal) {
  const res = await fetch(item.sourceUrl, { signal })
  if (!res.ok) throw new Error(`Detaylar alınamadı (HTTP ${res.status})`)
  return parseDetails(await res.text(), item.credit)
}

/** Tek bir ESA görselini kimliğiyle, detaylarıyla birlikte getirir (paylaşılan bağlantılar için). */
export async function fetchEsaItem(siteKey, esaId, signal) {
  const { site } = ESA_SITES[siteKey]
  const res = await fetch(`${site}/images/${encodeURIComponent(esaId)}/`, { signal })
  if (!res.ok) throw new Error(res.status === 404 ? 'Görsel bulunamadı' : `Görsel alınamadı (HTTP ${res.status})`)
  const html = await res.text()

  // Liste sayfasındaki biçimi taklit edip aynı dönüştürücüyü kullanıyoruz.
  const title = html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1]?.trim() ?? ''
  const size = html.match(/Size:\s*<\/th>\s*<td[^>]*>\s*(\d+) x (\d+)/)
  const block = `id: '${esaId}', title: '${title.replace(/'/g, "\\'")}', width: ${size?.[1] ?? 0}, height: ${size?.[2] ?? 0}`
  const item = toItem(siteKey, block)
  return { ...item, ...parseDetails(html, item.credit) }
}

/** Detay sayfasının HTML'inden açıklama, kaynak ve yayın tarihini çıkarır. */
export function parseDetails(html, fallbackCredit) {
  // Açıklama, görsel bloğunun betiğinden sonra başlayıp "Credit:" etiketine kadar sürüyor.
  const descHtml = html.match(/<\/script>\s*((?:(?!<\/script>)[\s\S])*?)<strong>Credit:<\/strong>/)?.[1]
  const creditHtml = html.match(/<div class="credit">([\s\S]*?)<\/div>/)?.[1]
  const dateText = html.match(/Release date:\s*<\/th>\s*<td[^>]*>\s*([^<]+?)\s*</)?.[1]

  const toText = (h) => {
    const doc = new DOMParser().parseFromString(h, 'text/html')
    // Paragraflar arasında boş satır kalsın.
    return [...doc.querySelectorAll('p')]
      .map((p) => p.textContent.trim())
      .filter(Boolean)
      .join('\n\n') || doc.body.textContent.trim()
  }

  return {
    description: descHtml ? toText(descHtml) : '',
    credit: creditHtml ? toText(creditHtml) : fallbackCredit,
    date: dateText ? parseEnglishDate(dateText) : undefined,
  }
}

// "23 October 2024, 17:00" → "2024-10-23"
function parseEnglishDate(text) {
  const d = new Date(`${text.split(',')[0]} UTC`)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10)
}
