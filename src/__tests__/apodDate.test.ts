import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildUrlQuery, isValidApodDate, parseUrlState } from '../lib/urlState'
import { formatDate, randomApodDate } from '../lib/dates'
import { fetchApod } from '../api/nasa'

describe('isValidApodDate', () => {
  it.each([
    ['2003-05-14', true],
    ['1995-06-16', true], // arşivin ilk günü
    ['1995-06-15', false], // arşivden önce
    ['2023-02-30', false], // var olmayan gün
    ['2003-5-14', false],
    ['dün', false],
    [null, false],
  ])('%s → %s', (value, expected) => {
    expect(isValidApodDate(value)).toBe(expected)
  })
})

describe('tarih adreste', () => {
  it('geçerli tarihi okur ve aynen geri yazar', () => {
    const state = parseUrlState('?tarih=2003-05-14')
    expect(state.date).toBe('2003-05-14')
    expect(buildUrlQuery(state)).toBe('?tarih=2003-05-14')
  })

  it('geçersiz tarihi yok sayar', () => {
    expect(parseUrlState('?tarih=2023-02-30').date).toBeNull()
  })
})

describe('tarih yardımcıları', () => {
  it('Türkçe tarih biçimi', () => {
    expect(formatDate('2003-05-14', 'tr-TR')).toBe('14 Mayıs 2003')
    expect(formatDate('2003-05-14', 'en-US')).toBe('May 14, 2003')
  })

  it('rastgele gün her zaman arşiv aralığında kalır', () => {
    const now = Date.parse('2026-12-13T12:00:00Z')
    expect(randomApodDate(() => 0, now)).toBe('1995-06-16')
    expect(randomApodDate(() => 0.999999, now)).toBe('2026-12-12')
  })
})

describe('fetchApod hataları', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('istek sınırı dolunca anlaşılır bir mesaj verir', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 429 })))
    await expect(fetchApod(undefined, '2003-05-14')).rejects.toMatchObject({ info: { code: 'apodRateLimit' } })
  })

  it('tarihi isteğe ekler ve video günlerinde küçük resmi kullanır', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          date: '2003-05-14',
          title: 'A video day',
          explanation: '...',
          media_type: 'video',
          url: 'https://www.youtube.com/embed/x',
          thumbnail_url: 'https://img.youtube.com/x.jpg',
        }),
      ),
    )
    vi.stubGlobal('fetch', fetchMock)
    const item = await fetchApod(undefined, '2003-05-14')
    expect(fetchMock.mock.calls[0]?.[0]).toContain('date=2003-05-14')
    expect(item).toMatchObject({ id: 'apod-2003-05-14', isVideo: true, preview: 'https://img.youtube.com/x.jpg' })
    expect(item.sourceUrl).toBe('https://apod.nasa.gov/apod/ap030514.html')
  })
})
