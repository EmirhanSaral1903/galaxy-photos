import { SOURCES } from '../api/sources'
import { TELESCOPES, defaultQuery } from '../data/telescopes'

// Sayfa durumu ile adres çubuğundaki sorgu dizesi arasındaki saf dönüşümler (test edilebilir).
// Örnek: ?kaynak=webb&q=nebula&gorsel=webb-weic2425a   ·   ?gorunum=karsilastir&cift=sombrero

const DEFAULT_SOURCE = TELESCOPES[0].source
const VIEWS = ['search', 'favorites', 'compare']
const VIEW_PARAM = { favorites: 'favoriler', compare: 'karsilastir' }

/** APOD arşivinin ilk günü. */
export const APOD_FIRST_DATE = '1995-06-16'

/** YYYY-MM-DD biçiminde, gerçekten var olan ve APOD arşivinin başlangıcından sonraki bir gün mü? */
export function isValidApodDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false
  const d = new Date(`${value}T00:00:00Z`)
  // "2023-02-30" gibi var olmayan günler Date'te kayar; geri çevirince aynı çıkmalı.
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value && value >= APOD_FIRST_DATE
}

/** "?kaynak=webb&..." → { source, query, view, image, pair, date } */
export function parseUrlState(search) {
  const p = new URLSearchParams(search)
  const source = Object.hasOwn(SOURCES, p.get('kaynak') ?? '') ? p.get('kaynak') : DEFAULT_SOURCE
  const viewParam = p.get('gorunum')
  const view = VIEWS.find((v) => VIEW_PARAM[v] === viewParam) ?? 'search'
  return {
    source,
    query: p.has('q') ? p.get('q') : defaultQuery(source),
    view,
    image: p.get('gorsel'),
    pair: p.get('cift'),
    date: isValidApodDate(p.get('tarih')) ? p.get('tarih') : null,
  }
}

/** { source, query, ... } → "?kaynak=webb&..." (varsayılan değerler yazılmaz; ana sayfa için "") */
export function buildUrlQuery(state) {
  const p = new URLSearchParams()
  if (state.source !== DEFAULT_SOURCE) p.set('kaynak', state.source)
  if (state.query !== defaultQuery(state.source)) p.set('q', state.query)
  if (state.view !== 'search') p.set('gorunum', VIEW_PARAM[state.view])
  if (state.view === 'compare' && state.pair) p.set('cift', state.pair)
  if (state.date) p.set('tarih', state.date)
  if (state.image) p.set('gorsel', state.image)
  const qs = p.toString()
  return qs ? `?${qs}` : ''
}
