import { useCallback, useEffect, useState } from 'react'
import { buildUrlQuery, parseUrlState } from '../lib/urlState'
import type { UrlState } from '../types'

export type UpdateUrlState = (patch: Partial<UrlState>, options?: { replace?: boolean }) => void

// Sayfa durumu adres çubuğunda tutulur; böylece bağlantı paylaşılabilir ve geri tuşu çalışır.
const read = () => parseUrlState(window.location.search)
const write = (state: UrlState) => `${window.location.pathname}${buildUrlQuery(state)}`

/**
 * update(patch, { replace }) — replace: true geçmişe yeni kayıt eklemez
 * (lightbox içinde gezinme gibi küçük değişiklikler için).
 */
export function useUrlState(): [UrlState, UpdateUrlState] {
  const [state, setState] = useState(read)

  useEffect(() => {
    const onPop = () => setState(read())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const update = useCallback<UpdateUrlState>((patch, { replace = false } = {}) => {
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
