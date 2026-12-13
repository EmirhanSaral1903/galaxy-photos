import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchEsaItem, parseArchivePage, parseDetails, searchEsa } from '../api/esa'
import archivePage from './fixtures/esaArchivePage.html?raw'
import detailPage from './fixtures/esaDetailPage.html?raw'

const fixtures = { 'esaArchivePage.html': archivePage, 'esaDetailPage.html': detailPage }
const fixture = (name: keyof typeof fixtures) => fixtures[name]

afterEach(() => vi.unstubAllGlobals())

describe('parseArchivePage', () => {
  const { items, total } = parseArchivePage('webb', fixture('esaArchivePage.html'))

  it('gömülü listedeki geçerli görselleri okur, kimliksiz kayıtları atlar', () => {
    expect(items.map((i) => i.esaId)).toEqual(['weic2425a', 'potm2503a'])
  })

  it('toplam sonuç sayısını sayfa metninden okur', () => {
    expect(total).toBe(339)
  })

  it('kaçışlı tırnakları ve HTML kodlarını çözer', () => {
    expect(items[1]?.title).toBe("Webb's view of a spiral & its lens")
  })

  it('görsel adreslerini, boyutları, kaynak ve lisans bilgisini doldurur', () => {
    expect(items[0]).toMatchObject({
      id: 'webb-weic2425a',
      width: 8588,
      height: 5617,
      card: 'https://cdn.esawebb.org/archives/images/thumb700x/weic2425a.jpg',
      preview: 'https://cdn.esawebb.org/archives/images/screen/weic2425a.jpg',
      sourceUrl: 'https://esawebb.org/images/weic2425a/',
      license: 'CC BY 4.0',
    })
  })

  it('liste bulunamazsa boş sonuç döner', () => {
    expect(parseArchivePage('hubble', '<html></html>')).toEqual({ items: [], total: 0 })
  })
})

describe('parseDetails', () => {
  const details = parseDetails(fixture('esaDetailPage.html'), 'varsayılan')

  it('açıklamayı paragrafları koruyarak düz metne çevirir', () => {
    expect(details.description).toBe('First paragraph about the cluster.\n\nSecond paragraph.')
  })

  it('kaynak bilgisini ve yayın tarihini okur', () => {
    expect(details.credit).toBe('ESA/Webb, NASA & CSA, P. Zeidler')
    expect(details.date).toBe('2024-10-23')
  })

  it('kaynak bulunamazsa varsayılanı kullanır', () => {
    expect(parseDetails('<html></html>', 'ESA/Webb').credit).toBe('ESA/Webb')
  })
})

describe('searchEsa', () => {
  it('sayfa ve arama parametrelerini doğru adrese çevirir, kalan sayfa olup olmadığını hesaplar', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(fixture('esaArchivePage.html')))
    vi.stubGlobal('fetch', fetchMock)

    const result = await searchEsa('hubble', 'crab nebula', 2)

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://esahubble.org/images/page/2/?search=crab+nebula')
    expect(result.hasMore).toBe(true) // 2 × 50 < 339
  })

  it('son sayfadan sonrası 404 dönünce "sonuç kalmadı" sayar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })))
    expect(await searchEsa('webb', '', 9)).toEqual({ items: [], total: 0, hasMore: false })
  })

  it('sunucu hatasında anlaşılır bir hata fırlatır', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
    await expect(searchEsa('webb', '')).rejects.toMatchObject({ info: { code: 'search', source: 'ESA/Webb', status: 503 } })
  })
})

describe('fetchEsaItem', () => {
  it('paylaşılan bağlantı için detay sayfasından tam görsel oluşturur', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(fixture('esaDetailPage.html'))))
    const item = await fetchEsaItem('webb', 'weic2425a')
    expect(item).toMatchObject({
      id: 'webb-weic2425a',
      title: 'NGC 602 (NIRCam and MIRI image)',
      width: 8588,
      height: 5617,
      date: '2024-10-23',
    })
  })
})
