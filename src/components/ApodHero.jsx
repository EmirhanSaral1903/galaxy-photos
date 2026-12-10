import { useEffect, useState } from 'react'
import { fetchApod, searchImages } from '../api/nasa'

// APOD servisi zaman zaman çöküyor; o durumda arşivden bir Webb görseli gösteriyoruz.
const FALLBACK_QUERY = 'webb carina nebula'

export default function ApodHero({ onOpen }) {
  const [item, setItem] = useState(null)
  const [isFallback, setIsFallback] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    fetchApod(controller.signal)
      .then(setItem)
      .catch(async (err) => {
        if (err.name === 'AbortError') return
        try {
          const { items } = await searchImages(FALLBACK_QUERY, 1, controller.signal)
          if (items[0]) {
            setItem(items[0])
            setIsFallback(true)
          }
        } catch {
          /* Hero gösterilmez, sayfanın geri kalanı çalışmaya devam eder. */
        }
      })

    return () => controller.abort()
  }, [])

  if (!item) return <section className="hero hero--loading" aria-busy="true" />

  return (
    <section className="hero">
      <img className="hero__bg" src={item.preview} alt="" />
      <div className="hero__content">
        <span className="hero__badge">
          {isFallback ? 'Öne çıkan görsel' : `Günün fotoğrafı · ${item.date}`}
        </span>
        <h1 className="hero__title">{item.title}</h1>
        <p className="hero__desc">{item.description}</p>
        <button className="btn btn--primary" onClick={() => onOpen(item)}>
          Büyük görüntüle
        </button>
      </div>
    </section>
  )
}
