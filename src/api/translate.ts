// İngilizce açıklamaları Türkçeye çevirir.
// MyMemory kullanıyoruz: anahtar ve backend gerektirmiyor, CORS'a izin veriyor.
// Sınırları: istek başına ~500 karakter, IP başına günde ~5.000 karakter (anonim).
// Bu yüzden metni cümle sınırlarından parçalıyor ve sonuçları tarayıcıda saklıyoruz.

import type { ImageItem } from '../types'

const API = 'https://api.mymemory.translated.net/get'
export const MAX_CHUNK = 450
const CACHE_PREFIX = 'uzay-galerisi:ceviri:'

export class QuotaError extends Error {}

/** Metni, cümleleri bölmeden en fazla MAX_CHUNK karakterlik parçalara ayırır. */
export function splitIntoChunks(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/)
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    // Tek başına çok uzun bir cümle varsa kelime sınırından kes.
    const pieces = sentence.length > MAX_CHUNK ? (sentence.match(new RegExp(`.{1,${MAX_CHUNK}}(\\s|$)`, 'g')) ?? [sentence]) : [sentence]
    for (const piece of pieces) {
      if ((current + ' ' + piece).trim().length > MAX_CHUNK) {
        chunks.push(current.trim())
        current = piece
      } else {
        current = `${current} ${piece}`
      }
    }
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

interface MyMemoryResponse {
  responseStatus?: number | string
  quotaFinished?: boolean
  responseData?: { translatedText: string }
}

async function translateChunk(text: string, signal?: AbortSignal): Promise<string> {
  const params = new URLSearchParams({ q: text, langpair: 'en|tr' })
  const res = await fetch(`${API}?${params}`, { signal })
  const data: MyMemoryResponse = await res.json().catch(() => ({}))
  const status = Number(data.responseStatus ?? res.status)
  if (data.quotaFinished || status === 429) {
    throw new QuotaError('Günlük ücretsiz çeviri kotası doldu. Yarın tekrar deneyebilirsin.')
  }
  if (!res.ok || status !== 200 || !data.responseData) throw new Error('Çeviri servisi şu an yanıt vermiyor.')
  return data.responseData.translatedText
}

async function translateText(text: string, signal?: AbortSignal): Promise<string> {
  // Paragrafları koruyarak çevir.
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim())
  const translated: string[] = []
  for (const paragraph of paragraphs) {
    const parts: string[] = []
    // Sırayla gönderiyoruz; ücretsiz servisi aynı anda çok istekle yormamak için.
    for (const piece of splitIntoChunks(paragraph)) parts.push(await translateChunk(piece, signal))
    translated.push(parts.join(' '))
  }
  return translated.join('\n\n')
}

export interface Translation {
  title: string
  description: string
}

/**
 * Bir görselin başlığını ve açıklamasını Türkçeye çevirir. Sonuç tarayıcıda saklanır,
 * aynı görsel tekrar çevrilmek istendiğinde kota harcanmaz.
 */
export async function translateItem(item: Pick<ImageItem, 'id' | 'title' | 'description'>, signal?: AbortSignal): Promise<Translation> {
  const key = CACHE_PREFIX + item.id
  try {
    const cached = JSON.parse(localStorage.getItem(key) ?? 'null') as Translation | null
    if (cached) return cached
  } catch {
    /* Bozuk önbellek kaydı: yeniden çevir. */
  }

  const title = await translateChunk(item.title.slice(0, MAX_CHUNK), signal)
  const description = item.description ? await translateText(item.description, signal) : ''
  const result: Translation = { title, description }
  try {
    localStorage.setItem(key, JSON.stringify(result))
  } catch {
    /* Depolama doluysa sadece önbelleğe almayız. */
  }
  return result
}
