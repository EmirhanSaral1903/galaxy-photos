import { SOURCES } from '../api/sources'
import { TELESCOPES, defaultQuery } from '../data/telescopes'

// Sayfa durumu ile adres çubuğundaki sorgu dizesi arasındaki saf dönüşümler (test edilebilir).
// Örnek: ?kaynak=webb&q=nebula&gorsel=webb-weic2425a   ·   ?gorunum=karsilastir&cift=sombrero

const DEFAULT_SOURCE = TELESCOPES[0].source
const VIEWS = ['search', 'favorites', 'compare']
const VIEW_PARAM = { favorites: 'favoriler', compare: 'karsilastir' }

/** "?kaynak=webb&..." → { source, query, view, image, pair } */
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
  }
}

/** { source, query, ... } → "?kaynak=webb&..." (varsayılan değerler yazılmaz; ana sayfa için "") */
export function buildUrlQuery(state) {
  const p = new URLSearchParams()
  if (state.source !== DEFAULT_SOURCE) p.set('kaynak', state.source)
  if (state.query !== defaultQuery(state.source)) p.set('q', state.query)
  if (state.view !== 'search') p.set('gorunum', VIEW_PARAM[state.view])
  if (state.view === 'compare' && state.pair) p.set('cift', state.pair)
  if (state.image) p.set('gorsel', state.image)
  const qs = p.toString()
  return qs ? `?${qs}` : ''
}
