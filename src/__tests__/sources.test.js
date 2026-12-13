import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearSearchCache, searchSource } from '../api/sources'

const nasaResponse = () =>
  new Response(JSON.stringify({ collection: { items: [], metadata: { total_hits: 0 }, links: [] } }))

describe('searchSource önbelleği', () => {
  beforeEach(() => clearSearchCache())
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('aynı arama tekrarlanınca ağa ikinci kez gitmez', async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(nasaResponse()))
    vi.stubGlobal('fetch', fetchMock)

    await searchSource('nasa', 'galaxy', 1)
    await searchSource('nasa', 'galaxy', 1)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await searchSource('nasa', 'galaxy', 2) // farklı sayfa = farklı kayıt
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('süresi dolan kaydı yeniden indirir', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(nasaResponse()))
    vi.stubGlobal('fetch', fetchMock)

    await searchSource('nasa', 'nebula', 1)
    vi.advanceTimersByTime(11 * 60 * 1000)
    await searchSource('nasa', 'nebula', 1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('hatalı yanıtları önbelleğe almaz', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 500 }))
      .mockImplementation(() => Promise.resolve(nasaResponse()))
    vi.stubGlobal('fetch', fetchMock)

    await expect(searchSource('nasa', 'mars', 1)).rejects.toThrow()
    await searchSource('nasa', 'mars', 1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

describe('NASA görsel normalizasyonu', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('orijinalin boyutu yoksa başka bir sürümün boyutunu kullanır ve srcset üretir', async () => {
    const item = {
      data: [{ nasa_id: 'PIA1', title: 'T', date_created: '2003-01-01T00:00:00Z' }],
      links: [
        { href: 'http://images-assets.nasa.gov/image/PIA1/PIA1~small.jpg', width: 640, height: 320 },
        { href: 'http://images-assets.nasa.gov/image/PIA1/PIA1~medium.jpg', width: 1280, height: 640 },
        { href: 'http://images-assets.nasa.gov/image/PIA1/PIA1~orig.jpg', rel: 'canonical' },
      ],
    }
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ collection: { items: [item], links: [] } }))),
    )
    clearSearchCache()
    const { items } = await searchSource('nasa', 'x', 1)
    expect(items[0]).toMatchObject({
      width: 640,
      height: 320,
      card: 'https://images-assets.nasa.gov/image/PIA1/PIA1~medium.jpg', // http → https
      cardSrcSet:
        'https://images-assets.nasa.gov/image/PIA1/PIA1~small.jpg 640w, https://images-assets.nasa.gov/image/PIA1/PIA1~medium.jpg 1280w',
    })
  })
})
