import { useCallback, useEffect, useState } from 'react'
import { SOURCES } from '../api/sources'
import { TELESCOPES, defaultQuery } from '../data/telescopes'

// Sayfa durumu adres çubuğunda tutulur; böylece bağlantı paylaşılabilir ve geri tuşu çalışır.
// Örnek: ?kaynak=webb&q=nebula&gorsel=webb-weic2425a   ·   ?gorunum=karsilastir&cift=sombrero

const DEFAULT_SOURCE = TELESCOPES[0].source
const VIEWS = ['search', 'favorites', 'compare']
const VIEW_PARAM = { favorites: 'favoriler', compare: 'karsilastir' }

function read() {
  const p = new URLSearchParams(window.location.search)
  const source = SOURCES[p.get('kaynak')] ? p.get('kaynak') : DEFAULT_SOURCE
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

function write(state) {
  const p = new URLSearchParams()
  // Ana sayfa durumu (NASA + varsayılan sorgu) adresi kirletmesin.
  if (state.source !== DEFAULT_SOURCE) p.set('kaynak', state.source)
  if (state.query !== defaultQuery(state.source)) p.set('q', state.query)
  if (state.view !== 'search') p.set('gorunum', VIEW_PARAM[state.view])
  if (state.view === 'compare' && state.pair) p.set('cift', state.pair)
  if (state.image) p.set('gorsel', state.image)
  const qs = p.toString()
  return `${window.location.pathname}${qs ? `?${qs}` : ''}`
}

/**
 * @returns {[state, update]} update(patch, { replace }) — replace: true geçmişe yeni kayıt eklemez
 * (lightbox içinde gezinme gibi küçük değişiklikler için).
 */
export function useUrlState() {
  const [state, setState] = useState(read)

  useEffect(() => {
    const onPop = () => setState(read())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const update = useCallback((patch, { replace = false } = {}) => {
    setState((prev) => {
      const next = { ...prev, ...patch }
      const url = write(next)
      if (url !== `${window.location.pathname}${window.location.search}`) {
        window.history[replace ? 'replaceState' : 'pushState'](null, '', url)
      }
      return next
    })
  }, [])

  return [state, update]
}
