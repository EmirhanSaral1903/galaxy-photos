import { useCallback, useEffect, useRef, useState } from 'react'
import { translateItem } from '../api/translate'

/**
 * Lightbox'taki "Türkçeye çevir" düğmesinin durumu. Görsel değişince kendiliğinden sıfırlanır.
 * @returns {{ status: 'idle'|'loading'|'done'|'error', result, error, showTranslated, translate, toggle }}
 */
export function useTranslation(item) {
  // Durumu görsel kimliğiyle saklıyoruz; başka bir görsele geçince eski çeviri görünmez.
  const [state, setState] = useState({ id: null })
  const controllerRef = useRef(null)

  useEffect(() => () => controllerRef.current?.abort(), [item.id])

  const current = state.id === item.id ? state : { id: item.id, status: 'idle', showTranslated: false }

  const translate = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const id = item.id
    setState({ id, status: 'loading', showTranslated: false })
    try {
      const result = await translateItem(item, controller.signal)
      setState({ id, status: 'done', result, showTranslated: true })
    } catch (err) {
      if (err.name !== 'AbortError') setState({ id, status: 'error', error: err.message, showTranslated: false })
    }
  }, [item])

  const toggle = useCallback(() => {
    setState((s) => ({ ...s, showTranslated: !s.showTranslated }))
  }, [])

  return { ...current, translate, toggle }
}
