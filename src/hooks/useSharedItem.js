import { useEffect, useState } from 'react'
import { fetchItemById } from '../api/sources'

/**
 * Adresteki görsel kimliği, ekrandaki listede yoksa (ör. paylaşılan bir bağlantıyla gelindiyse)
 * görseli doğrudan kaynağından getirir.
 * @returns {{ item: object|null, error: string|null }}
 */
export function useSharedItem(id, skip) {
  const [state, setState] = useState({ id: null, item: null, error: null })

  useEffect(() => {
    if (!id || skip) return
    const controller = new AbortController()
    fetchItemById(id, controller.signal)
      .then((item) => setState({ id, item, error: null }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ id, item: null, error: err.message })
      })
    return () => controller.abort()
  }, [id, skip])

  return state.id === id ? state : { item: null, error: null }
}
