import { useEffect, useRef } from 'react'

function ImageCard({ item, favorite, onOpen, onToggleFavorite }) {
  return (
    <figure className="card">
      <button className="card__open" onClick={() => onOpen(item)} aria-label={`${item.title} görselini aç`}>
        <img src={item.card} alt={item.title} loading="lazy" decoding="async" />
        <figcaption className="card__caption">
          <span className="card__title">{item.title}</span>
          {item.date && <span className="card__date">{item.date}</span>}
        </figcaption>
      </button>
      <button
        className={`fav-btn ${favorite ? 'is-active' : ''}`}
        onClick={() => onToggleFavorite(item)}
        aria-pressed={favorite}
        aria-label={favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      >
        ★
      </button>
    </figure>
  )
}

/** Masonry ızgara. Sona yaklaşıldığında onLoadMore çağrılarak sonsuz kaydırma sağlanır. */
export default function Gallery({ items, loading, hasMore, onLoadMore, onOpen, isFavorite, onToggleFavorite }) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore || !onLoadMore) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && onLoadMore(),
      { rootMargin: '800px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, onLoadMore])

  return (
    <>
      <div className="masonry">
        {items.map((item) => (
          <ImageCard
            key={item.id}
            item={item}
            favorite={isFavorite(item.id)}
            onOpen={onOpen}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
      {loading && <div className="spinner" aria-label="Yükleniyor" />}
      <div ref={sentinelRef} aria-hidden="true" />
    </>
  )
}
