import { useCallback, useEffect, useRef, useState } from 'react'
import { translateItem, type Translation } from '../api/translate'
import { isAbortError, toErrorInfo, type ErrorInfo } from '../lib/errors'
import type { ImageItem } from '../types'

export type TranslationState = {
  id: string | null
  showTranslated: boolean
} & (
  | { status: 'idle' | 'loading' }
  | { status: 'done'; result: Translation }
  | { status: 'error'; error: ErrorInfo }
)

/** Lightbox'taki "Türkçeye çevir" düğmesinin durumu. Görsel değişince kendiliğinden sıfırlanır. */
export function useTranslation(item: ImageItem) {
  // Durumu görsel kimliğiyle saklıyoruz; başka bir görsele geçince eski çeviri görünmez.
  const [state, setState] = useState<TranslationState>({ id: null, status: 'idle', showTranslated: false })
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [item.id])

  const current: TranslationState =
    state.id === item.id ? state : { id: item.id, status: 'idle', showTranslated: false }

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
      if (!isAbortError(err)) setState({ id, status: 'error', error: toErrorInfo(err), showTranslated: false })
    }
  }, [item])

  const toggle = useCallback(() => {
    setState((s) => ({ ...s, showTranslated: !s.showTranslated }))
  }, [])

  return { ...current, translate, toggle }
}
