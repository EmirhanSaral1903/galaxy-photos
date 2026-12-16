import { lazy, Suspense, useEffect, useState } from 'react'
import { useItemDetails } from '../hooks/useItemDetails'
import { useTranslation, type TranslationState } from '../hooks/useTranslation'
import { zoomSourceFor } from '../lib/zoomSource'
import { useI18n } from '../i18n/context'
import type { ImageItem } from '../types'

// Yakınlaştırıcı (ve OpenSeadragon) sadece ihtiyaç olduğunda indirilir.
const ZoomViewer = lazy(() => import('./ZoomViewer'))
// Gök haritası (Aladin Lite, ~2,6 MB) da sadece açılınca indirilir.
const SkyMap = lazy(() => import('./SkyMap'))

/** Tam ekran görüntüleyici. Esc kapatır, ← → ile önceki/sonraki görsele geçilir. */
interface Props {
  item: ImageItem
  onClose: () => void
  /** Listede önceki/sonraki görsel yoksa verilmez ve ok düğmesi gizlenir. */
  onPrev?: (() => void) | undefined
  onNext?: (() => void) | undefined
  favorite: boolean
  onToggleFavorite: (item: ImageItem) => void
}

export default function Lightbox({ item: baseItem, onClose, onPrev, onNext, favorite, onToggleFavorite }: Props) {
  const { t, lang } = useI18n()
  const { item, loadingDetails } = useItemDetails(baseItem)
  const translation = useTranslation(item)
  const showTr = translation.status === 'done' && translation.showTranslated
  const title = showTr ? translation.result.title : item.title
  const description = showTr ? translation.result.description : item.description
  // Hangi görsel için yakınlaştırma açık; başka görsele geçince kendiliğinden kapanır.
  const [zoomId, setZoomId] = useState<string | null>(null)
  const zoomOpen = zoomId === item.id
  const [skyId, setSkyId] = useState<string | null>(null)
  const skyOpen = skyId === item.id && Boolean(item.sky)
  const canZoom = Boolean(zoomSourceFor(item))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoomOpen || skyOpen) return // Yakınlaştırma ya da gök haritası açıkken tuşları o yönetir.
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
  }, [onClose, onPrev, onNext, zoomOpen, skyOpen])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox__media">
          {onPrev && (
            <button className="nav nav--prev" onClick={onPrev} aria-label={t.lightbox.prev}>‹</button>
          )}
          {/* Önce küçük görsel anında gösterilir, büyük olan yüklenince üstüne geçer. */}
          <img key={item.id} src={item.preview} alt={item.title} style={{ backgroundImage: `url(${item.thumb})` }} />
          {canZoom && (
            <button className="btn btn--small zoom-open" onClick={() => setZoomId(item.id)}>
              {t.lightbox.deepZoom}
            </button>
          )}
          {onNext && (
            <button className="nav nav--next" onClick={onNext} aria-label={t.lightbox.next}>›</button>
          )}
        </div>

        <aside className="lightbox__info">
          <button className="close" onClick={onClose} aria-label={t.close}>×</button>
          <h2>{title}</h2>
          <dl className="meta">
            {item.date && (<><dt>{t.lightbox.date}</dt><dd>{item.date}</dd></>)}
            <dt>{t.lightbox.credit}</dt>
            <dd>{item.credit}</dd>
            {item.license && (<><dt>{t.lightbox.license}</dt><dd>{item.license}</dd></>)}
            {item.width && (<><dt>{t.lightbox.resolution}</dt><dd>{item.width} × {item.height} px</dd></>)}
          </dl>
          <div className="lightbox__actions">
            <a className="btn btn--primary" href={item.original} target="_blank" rel="noreferrer">
              {item.isVideo ? t.lightbox.openVideo : t.lightbox.openOriginal}
              {/* ESA'nın en büyük dosyaları 100 MB'ı geçebiliyor; kullanıcıyı uyaralım. */}
              {item.esaSite && <small className="btn__note">{t.lightbox.bigFile}</small>}
            </a>
            <button className={`btn ${favorite ? 'btn--fav' : ''}`} onClick={() => onToggleFavorite(baseItem)}>
              {favorite ? t.lightbox.favorited : t.lightbox.addFavorite}
            </button>
            <ShareButton />
            {item.sky && (
              <button className="btn" onClick={() => setSkyId(item.id)}>
                {t.sky.open}
              </button>
            )}
            <a className="btn btn--ghost" href={item.sourceUrl} target="_blank" rel="noreferrer">
              {item.source} ↗
            </a>
          </div>

          {/* Açıklamalar zaten İngilizce; çeviri sadece Türkçe arayüzde sunulur. */}
          {lang === 'tr' && <TranslateControl translation={translation} disabled={loadingDetails} />}

          {loadingDetails && <p className="lightbox__desc lightbox__desc--loading">{t.lightbox.loadingDescription}</p>}
          {description && <p className="lightbox__desc">{description}</p>}
        </aside>
      </div>

      {zoomOpen && (
        <Suspense
          fallback={
            <div className="zoom" onClick={(e) => e.stopPropagation()}>
              <div className="spinner zoom__spinner" />
            </div>
          }
        >
          <ZoomViewer item={item} onClose={() => setZoomId(null)} />
        </Suspense>
      )}
      {skyOpen && item.sky && (
        <Suspense
          fallback={
            <div className="zoom" onClick={(e) => e.stopPropagation()}>
              <div className="spinner zoom__spinner" />
            </div>
          }
        >
          <SkyMap item={item} sky={item.sky} onClose={() => setSkyId(null)} />
        </Suspense>
      )}
    </div>
  )
}

/** Adres çubuğu zaten bu görseli gösterdiği için bağlantı doğrudan paylaşılabilir. */
function ShareButton() {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Pano izni yoksa (ör. eski tarayıcı) en azından bağlantıyı gösterelim.
      window.prompt(t.lightbox.copyPrompt, window.location.href)
    }
  }

  return (
    <button className="btn" onClick={share}>
      {copied ? t.lightbox.copied : t.lightbox.copyLink}
    </button>
  )
}

interface TranslateControlProps {
  translation: TranslationState & { translate: () => void; toggle: () => void }
  disabled: boolean
}

function TranslateControl({ translation, disabled }: TranslateControlProps) {
  const { t } = useI18n()
  const { status, showTranslated, translate, toggle } = translation

  return (
    <div className="translate">
      {status === 'idle' && (
        <button className="btn btn--small" onClick={translate} disabled={disabled}>
          {t.translate.translate}
        </button>
      )}
      {status === 'loading' && <span className="translate__status">{t.translate.translating}</span>}
      {status === 'done' && (
        <>
          <button className="btn btn--small" onClick={toggle}>
            {showTranslated ? t.translate.showOriginal : t.translate.showTranslation}
          </button>
          {showTranslated && <span className="translate__status">{t.translate.machine}</span>}
        </>
      )}
      {status === 'error' && (
        <>
          <span className="translate__status translate__status--error">{t.error(translation.error)}</span>
          <button className="btn btn--small" onClick={translate}>{t.retry}</button>
        </>
      )}
    </div>
  )
}
