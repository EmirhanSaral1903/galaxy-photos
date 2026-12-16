// Dış servislerin sahte yanıtları. Her test, gerçek ağa çıkmadan aynı sonuçları görür.

// 1×1 piksellik PNG: tüm görsel isteklerine bununla yanıt verilir (hızlı ve çevrimdışı).
const PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

/** NASA görsel kütüphanesi arama sonucu: `count` adet görsel. */
export function nasaSearch(prefix, count = 30, { hasNext = true, total = 300 } = {}) {
  const items = Array.from({ length: count }, (_, i) => {
    const id = `${prefix}${i + 1}`
    const base = `https://images-assets.nasa.gov/image/${id}/${id}`
    return {
      data: [{ nasa_id: id, title: `${prefix} görsel ${i + 1}`, description: `Açıklama ${i + 1}.`, date_created: '2020-01-01T00:00:00Z', center: 'JPL' }],
      links: [
        { href: `${base}~small.jpg`, width: 640, height: 400 },
        { href: `${base}~medium.jpg`, width: 1280, height: 800 },
        { href: `${base}~large.jpg`, width: 1920, height: 1200 },
        { href: `${base}~orig.jpg`, rel: 'canonical', width: 4000, height: 2500, size: 2_000_000 },
      ],
    }
  })
  return {
    collection: {
      items,
      metadata: { total_hits: total },
      links: hasNext ? [{ rel: 'next', href: 'https://images-api.nasa.gov/search?page=2' }] : [],
    },
  }
}

/** ESA arşiv sayfası (gömülü `var images = [...]` listesiyle). */
export function esaArchivePage(ids, total = ids.length) {
  const blocks = ids
    .map((id) => `{ id: '${id}', title: 'ESA ${id}', width: 3000, height: 2000, src: '', url: '/images/${id}/', potw: '' }`)
    .join(',\n')
  return `<html><body><p>Showing 1 to ${ids.length} of ${total}</p><script>var images = [${blocks}];</script></body></html>`
}

/** ESA detay sayfası. */
export function esaDetailPage(id, title = `ESA ${id}`) {
  return `<html><body><h1 class="my-3">${title}</h1><script>x()</script>
<p><p>This is the description of ${id}.</p><p>Second paragraph.</p></p>
<strong>Credit:</strong> <div class="credit"><p>ESA/Webb, NASA &amp; CSA, Test Credit</p></div>
<table><tr><th>Release date:</th><td>23 October 2024, 17:00</td></tr>
<tr><th>Size:</th><td>3000 x 2000 px</td></tr></table>
<table><tr><th scope="row" class="title">Position (RA):</th><td>1 29 23.60</td></tr><tr><th scope="row" class="title">Position (Dec):</th><td>-73&deg 33' 39.58"</td></tr>
<tr><th scope="row" class="title">Field of view:</th><td>4.43 x 2.90 arcminutes</td></tr><tr><th scope="row" class="title">Orientation:</th><td>North is 8.7&deg; right of vertical</td></tr></table></body></html>`
}

/**
 * Sayfadaki tüm dış istekleri yakalar. `overrides` ile belirli bir testte davranış değiştirilebilir.
 * Service worker'ın yaptığı istekleri de yakalamak için sayfa yerine tarayıcı bağlamı (context) verilir.
 * @param {import('@playwright/test').Page | import('@playwright/test').BrowserContext} page
 */
export async function mockApis(page, overrides = {}) {
  // Aşağıda taklit edilmeyen her dış istek (ör. gök haritasının döşemeleri) engellenir; testler internete çıkmaz.
  // Playwright'ta sonra eklenen kural önce denenir, bu yüzden bu genel kural en başta.
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  )

  // Görseller (NASA, ESA, YouTube küçük resimleri…)
  await page.route(/(images-assets\.nasa\.gov|cdn\.esawebb\.org|cdn\.esahubble\.org)\//, (route) =>
    route.fulfill({ contentType: 'image/png', body: PIXEL_PNG }),
  )

  // NASA görsel arama: sorgudaki ilk kelime, sonuçların adında görünür (testlerde ayırt etmek için).
  await page.route('https://images-api.nasa.gov/search?**', (route) => {
    const url = new URL(route.request().url())
    if (overrides.nasaSearch) return overrides.nasaSearch(route, url)
    const nasaId = url.searchParams.get('nasa_id')
    if (nasaId) return route.fulfill({ json: nasaSearch(nasaId, 1, { hasNext: false, total: 1 }) })
    const word = (url.searchParams.get('q') ?? 'x').split(' ')[0]
    const page = Number(url.searchParams.get('page') ?? 1)
    return route.fulfill({ json: nasaSearch(`${word}-p${page}-`, 30, { hasNext: page < 3, total: 90 }) })
  })

  // ESA arşiv ve detay sayfaları
  await page.route(/https:\/\/(esawebb|esahubble)\.org\/images\/.*/, (route) => {
    const url = new URL(route.request().url())
    const detail = url.pathname.match(/^\/images\/([^/]+)\/$/)
    if (detail && detail[1] !== 'page') {
      return route.fulfill({ contentType: 'text/html', body: esaDetailPage(detail[1]) })
    }
    const site = url.hostname.startsWith('esawebb') ? 'weic' : 'heic'
    const pageNo = Number(url.pathname.match(/\/page\/(\d+)\//)?.[1] ?? 1)
    const ids = Array.from({ length: 50 }, (_, i) => `${site}${pageNo}${String(i).padStart(2, '0')}a`)
    return route.fulfill({ contentType: 'text/html', body: esaArchivePage(ids, 120) })
  })

  // APOD: varsayılan olarak servis çalışmıyor (gerçekte de sık sık öyle); testler gerekirse değiştirir.
  await page.route('https://api.nasa.gov/planetary/apod?**', (route) => {
    if (overrides.apod) return overrides.apod(route, new URL(route.request().url()))
    return route.fulfill({ status: 503, body: '' })
  })

  // MyMemory çeviri: metnin başına [TR] ekleyerek "çevirir".
  await page.route('https://api.mymemory.translated.net/**', (route) => {
    const q = new URL(route.request().url()).searchParams.get('q')
    return route.fulfill({ json: { responseStatus: 200, responseData: { translatedText: `[TR] ${q}` } } })
  })
}
