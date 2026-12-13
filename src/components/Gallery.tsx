import { useEffect, useRef } from 'react'
import { useI18n } from '../i18n/context'
import type { ImageItem } from '../types'

// Masonry sütun genişliğine göre tarayıcının doğru boyutu seçmesi için (bkz. App.css .masonry).
const CARD_SIZES = '(max-width: 600px) 100vw, (max-width: 900px) 50vw, (max-width: 1300px) 33vw, 340px'

interface CardProps {
  item: ImageItem
  favorite: boolean
  onOpen: (item: ImageItem) => void
  onToggleFavorite: (item: ImageItem) => void
}

function ImageCard({ item, favorite, onOpen, onToggleFavorite }: CardProps) {
  const { t } = useI18n()
  // Boyutu biliniyorsa yer önceden ayrılır; görseller yüklenirken sayfa zıplamaz (CLS).
  const ratio = item.width && item.height ? `${item.width} / ${item.height}` : undefined
  return (
    <figure className="card">
      {/* Erişilebilir ad, görünen başlık ve tarihten oluşur (ekran okuyucu ile görünen metin aynı olsun). */}
      <button className="card__open" onClick={() => onOpen(item)}>
        <img
          src={item.card}
          srcSet={item.cardSrcSet}
          sizes={item.cardSrcSet ? CARD_SIZES : undefined}
          alt="" // Başlık hemen altındaki figcaption'da; aynı metni iki kez okutmamak için.
          loading="lazy"
          decoding="async"
          style={{ aspectRatio: ratio }}
        />
        <figcaption className="card__caption">
          <span className="card__title">{item.title}</span>
          {item.date && <span className="card__date">{item.date}</span>}
        </figcaption>
      </button>
      <button
        className={`fav-btn ${favorite ? 'is-active' : ''}`}
        onClick={() => onToggleFavorite(item)}
        aria-pressed={favorite}
        aria-label={favorite ? t.card.removeFavorite : t.card.addFavorite}
      >
        ★
      </button>
    </figure>
  )
}

// İlk yükleme sırasında gösterilen yer tutucu kartların yükseklikleri (masonry görünümü için farklı).
const SKELETON_HEIGHTS = [220, 300, 180, 260, 320, 200, 240, 280]

function SkeletonGrid() {
  return (
    <div className="masonry" aria-hidden="true">
      {SKELETON_HEIGHTS.map((h, i) => (
        <div key={i} className="card card--skeleton" style={{ height: h }} />
      ))}
    </div>
  )
}

interface Props {
  items: ImageItem[]
  loading?: boolean
  slow?: boolean
  hasMore?: boolean
  onLoadMore?: () => void
  onOpen: (item: ImageItem) => void
  isFavorite: (id: string) => boolean
  onToggleFavorite: (item: ImageItem) => void
}

/** Masonry ızgara. Sona yaklaşıldığında onLoadMore çağrılarak sonsuz kaydırma sağlanır. */
export default function Gallery({
  items,
  loading,
  slow,
  hasMore,
  onLoadMore,
  onOpen,
  isFavorite,
  onToggleFavorite,
}: Props) {
  const { t } = useI18n()
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore || !onLoadMore) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onLoadMore()
      },
      { rootMargin: '800px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, onLoadMore])

  const firstLoad = loading && items.length === 0

  return (
    <>
      {firstLoad && <SkeletonGrid />}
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
      {loading && !firstLoad && <div className="spinner" aria-label={t.loading} />}
      {loading && slow && (
        <p className="message message--slow" role="status">
          {t.results.slow}
        </p>
      )}
      <div ref={sentinelRef} aria-hidden="true" />
    </>
  )
}
