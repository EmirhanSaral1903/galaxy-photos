import { useEffect } from 'react'

/** Tam ekran görüntüleyici. Esc kapatır, ← → ile önceki/sonraki görsele geçilir. */
export default function Lightbox({ item, onClose, onPrev, onNext, favorite, onToggleFavorite }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev?.()
      if (e.key === 'ArrowRight') onNext?.()
    }
    window.addEventListener('keydown', onKey)
    // Arkadaki sayfa kaymasın.
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onPrev, onNext])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox__media">
          {onPrev && (
            <button className="nav nav--prev" onClick={onPrev} aria-label="Önceki görsel">‹</button>
          )}
          {/* Önce küçük görsel anında gösterilir, büyük olan yüklenince üstüne geçer. */}
          <img key={item.id} src={item.preview} alt={item.title} style={{ backgroundImage: `url(${item.thumb})` }} />
          {onNext && (
            <button className="nav nav--next" onClick={onNext} aria-label="Sonraki görsel">›</button>
          )}
        </div>

        <aside className="lightbox__info">
          <button className="close" onClick={onClose} aria-label="Kapat">×</button>
          <h2>{item.title}</h2>
          <dl className="meta">
            {item.date && (<><dt>Tarih</dt><dd>{item.date}</dd></>)}
            <dt>Kaynak</dt>
            <dd>{item.credit}</dd>
            {item.width && (<><dt>Çözünürlük</dt><dd>{item.width} × {item.height} px</dd></>)}
          </dl>
          <div className="lightbox__actions">
            <a className="btn btn--primary" href={item.original} target="_blank" rel="noreferrer">
              {item.isVideo ? 'Videoyu aç' : 'Orijinal boyutta aç'}
            </a>
            <button className={`btn ${favorite ? 'btn--fav' : ''}`} onClick={() => onToggleFavorite(item)}>
              {favorite ? '★ Favoride' : '☆ Favorilere ekle'}
            </button>
            <a className="btn btn--ghost" href={item.sourceUrl} target="_blank" rel="noreferrer">
              {item.source} ↗
            </a>
          </div>

          {item.description && <p className="lightbox__desc">{item.description}</p>}
        </aside>
      </div>
    </div>
  )
}
