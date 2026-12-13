import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_CHUNK, splitIntoChunks, translateItem } from '../api/translate'

describe('splitIntoChunks', () => {
  it('kısa metni tek parça olarak bırakır', () => {
    expect(splitIntoChunks('One sentence. Two sentences.')).toEqual(['One sentence. Two sentences.'])
  })

  it('uzun metni cümle sınırlarından böler ve hiçbir parça sınırı aşmaz', () => {
    const sentence = 'This is a sentence about a distant galaxy far away. '
    const text = sentence.repeat(30).trim()
    const chunks = splitIntoChunks(text)

    expect(chunks.length).toBeGreaterThan(1)
    for (const c of chunks) {
      expect(c.length).toBeLessThanOrEqual(MAX_CHUNK)
      expect(c.endsWith('.')).toBe(true) // cümle ortasından kesilmemiş
    }
    expect(chunks.join(' ')).toBe(text) // hiçbir şey kaybolmamış
  })

  it('tek başına sınırdan uzun bir cümleyi kelime sınırından keser', () => {
    const text = 'word '.repeat(200).trim()
    const chunks = splitIntoChunks(text)
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(MAX_CHUNK)
    expect(chunks.join(' ').split(/\s+/).length).toBe(200)
  })
})

describe('translateItem', () => {
  const ok = (text: string) =>
    new Response(JSON.stringify({ responseStatus: 200, responseData: { translatedText: text } }))

  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('başlık ve açıklamayı çevirir, paragrafları korur ve sonucu önbelleğe alır', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(ok('Başlık'))
      .mockResolvedValueOnce(ok('Birinci paragraf.'))
      .mockResolvedValueOnce(ok('İkinci paragraf.'))
    vi.stubGlobal('fetch', fetchMock)
    const item = { id: 'x', title: 'Title', description: 'First paragraph.\n\nSecond paragraph.' }

    const result = await translateItem(item)
    expect(result).toEqual({ title: 'Başlık', description: 'Birinci paragraf.\n\nİkinci paragraf.' })

    // İkinci çağrı ağa gitmeden önbellekten gelir.
    await translateItem(item)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('kota dolunca kota hatası fırlatır', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ quotaFinished: true, responseStatus: 429 }))),
    )
    await expect(translateItem({ id: 'y', title: 'T', description: '' })).rejects.toMatchObject({ info: { code: 'translateQuota' } })
  })
})
