import { SOURCES } from '../api/sources'
import { TELESCOPES, defaultQuery } from '../data/telescopes'
import type { SourceKey, UrlState, View } from '../types'

// Sayfa durumu ile adres çubuğundaki sorgu dizesi arasındaki saf dönüşümler (test edilebilir).
// Örnek: ?kaynak=webb&q=nebula&gorsel=webb-weic2425a   ·   ?gorunum=karsilastir&cift=sombrero

const DEFAULT_SOURCE: SourceKey = TELESCOPES[0]?.source ?? 'nasa'
const VIEWS: View[] = ['search', 'favorites', 'compare']
const VIEW_PARAM: Record<View, string | null> = { search: null, favorites: 'favoriler', compare: 'karsilastir' }

const isSourceKey = (value: string | null): value is SourceKey => value !== null && Object.hasOwn(SOURCES, value)

/** APOD arşivinin ilk günü. */
export const APOD_FIRST_DATE = '1995-06-16'

/** YYYY-MM-DD biçiminde, gerçekten var olan ve APOD arşivinin başlangıcından sonraki bir gün mü? */
export function isValidApodDate(value: string | null | undefined): value is string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false
  const d = new Date(`${value}T00:00:00Z`)
  // "2023-02-30" gibi var olmayan günler Date'te kayar; geri çevirince aynı çıkmalı.
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value && value! >= APOD_FIRST_DATE
}

/** "?kaynak=webb&..." → { source, query, view, image, pair, date } */
export function parseUrlState(search: string): UrlState {
  const p = new URLSearchParams(search)
  const sourceParam = p.get('kaynak')
  const source = isSourceKey(sourceParam) ? sourceParam : DEFAULT_SOURCE
  const viewParam = p.get('gorunum')
  const view = VIEWS.find((v) => viewParam !== null && VIEW_PARAM[v] === viewParam) ?? 'search'
  const date = p.get('tarih')
  return {
    source,
    query: p.get('q') ?? defaultQuery(source),
    view,
    image: p.get('gorsel'),
    pair: p.get('cift'),
    date: isValidApodDate(date) ? date : null,
  }
}

/** { source, query, ... } → "?kaynak=webb&..." (varsayılan değerler yazılmaz; ana sayfa için "") */
export function buildUrlQuery(state: UrlState): string {
  const p = new URLSearchParams()
  if (state.source !== DEFAULT_SOURCE) p.set('kaynak', state.source)
  if (state.query !== defaultQuery(state.source)) p.set('q', state.query)
  const viewParam = VIEW_PARAM[state.view]
  if (viewParam) p.set('gorunum', viewParam)
  if (state.view === 'compare' && state.pair) p.set('cift', state.pair)
  if (state.date) p.set('tarih', state.date)
  if (state.image) p.set('gorsel', state.image)
  const qs = p.toString()
  return qs ? `?${qs}` : ''
}
