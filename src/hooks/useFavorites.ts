import { useCallback, useEffect, useState } from 'react'
import type { ImageItem } from '../types'

const STORAGE_KEY = 'uzay-galerisi:favoriler'

function readStored(): ImageItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(stored) ? (stored as ImageItem[]) : []
  } catch {
    return []
  }
}

/** Favori görselleri tarayıcıda (localStorage) saklar. Hesap gerekmez. */
export function useFavorites() {
  const [favorites, setFavorites] = useState(readStored)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
  }, [favorites])

  const isFavorite = useCallback((id: string) => favorites.some((f) => f.id === id), [favorites])

  const toggleFavorite = useCallback((item: ImageItem) => {
    setFavorites((prev) =>
      prev.some((f) => f.id === item.id) ? prev.filter((f) => f.id !== item.id) : [item, ...prev],
    )
  }, [])

  return { favorites, isFavorite, toggleFavorite }
}
