import { useEffect, useState } from 'react'
import { fetchItemById } from '../api/sources'
import { isAbortError, toErrorInfo, type ErrorInfo } from '../lib/errors'
import type { ImageItem } from '../types'

interface SharedItemState {
  item: ImageItem | null
  error: ErrorInfo | null
}

/**
 * Adresteki görsel kimliği, ekrandaki listede yoksa (ör. paylaşılan bir bağlantıyla gelindiyse)
 * görseli doğrudan kaynağından getirir.
 */
export function useSharedItem(id: string | null, skip: boolean): SharedItemState {
  const [state, setState] = useState<SharedItemState & { id: string | null }>({ id: null, item: null, error: null })

  useEffect(() => {
    if (!id || skip) return
    const controller = new AbortController()
    fetchItemById(id, controller.signal)
      .then((item) => setState({ id, item, error: null }))
      .catch((err) => {
        if (!isAbortError(err)) setState({ id, item: null, error: toErrorInfo(err) })
      })
    return () => controller.abort()
  }, [id, skip])

  return state.id === id ? state : { item: null, error: null }
}
