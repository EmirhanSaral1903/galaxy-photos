import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'uzay-galerisi:favoriler'

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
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

  const isFavorite = useCallback((id) => favorites.some((f) => f.id === id), [favorites])

  const toggleFavorite = useCallback((item) => {
    setFavorites((prev) =>
      prev.some((f) => f.id === item.id) ? prev.filter((f) => f.id !== item.id) : [item, ...prev],
    )
  }, [])

  return { favorites, isFavorite, toggleFavorite }
}
