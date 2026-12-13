import { useEffect, useRef, useState } from 'react'
import { zoomSourceFor } from '../lib/zoomSource'

/**
 * Tam ekran derin yakınlaştırma (OpenSeadragon). Kütüphane ~200 KB olduğu için sadece
 * bu görüntüleyici açıldığında indirilir; ana sayfanın açılış hızını etkilemez.
 */
export default function ZoomViewer({ item, onClose }) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | ready | error

  useEffect(() => {
    const source = zoomSourceFor(item)
    let cancelled = false

    import('openseadragon').then(({ default: OpenSeadragon }) => {
      if (cancelled || !containerRef.current || !source) return
      const viewer = OpenSeadragon({
        element: containerRef.current,
        tileSources: source.kind === 'tiles' ? source.tileSource : { type: 'image', url: source.url },
        // ESA'nın sunucusu CORS'a izin veriyor: hızlı WebGL çizici kullanılabilir.
        // NASA'nınki izin vermiyor: WebGL "kirli" görseli çizemez, canvas çiziciye geçiyoruz.
        ...(source.kind === 'tiles'
          ? { crossOriginPolicy: 'Anonymous' }
          : { crossOriginPolicy: false, drawer: 'canvas' }),
        showNavigationControl: false, // Kendi düğmelerimizi kullanıyoruz (Türkçe etiketli).
        showNavigator: true,
        navigatorPosition: 'BOTTOM_RIGHT',
        maxZoomPixelRatio: 2,
        visibilityRatio: 0.8,
        gestureSettingsMouse: { clickToZoom: false },
      })
      viewer.addOnceHandler('open', () => setStatus('ready'))
      // Döşemeler yoksa (nadiren) ekrandaki büyük sürüme geri düş.
      viewer.addOnceHandler('open-failed', () => {
        if (source.kind === 'tiles' && item.preview) viewer.open({ type: 'image', url: item.preview })
        else setStatus('error')
      })
      viewerRef.current = viewer
    })

    return () => {
      cancelled = true
      viewerRef.current?.destroy()
      viewerRef.current = null
    }
  }, [item])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation() // Arkadaki lightbox kapanmasın, sadece yakınlaştırma kapansın.
        onClose()
      }
    }
    // capture: lightbox'ın dinleyicisinden önce çalışsın.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const zoom = (factor) => {
    const viewport = viewerRef.current?.viewport
    if (!viewport) return
    viewport.zoomBy(factor)
    viewport.applyConstraints()
  }

  return (
    <div
      className="zoom"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — yakınlaştırma`}
      // Arkadaki lightbox, dışına tıklanınca kapanıyor; buradaki tıklamalar ona ulaşmasın.
      onClick={(e) => e.stopPropagation()}
    >
      <div ref={containerRef} className="zoom__canvas" />
      {status === 'loading' && <div className="spinner zoom__spinner" aria-label="Yükleniyor" />}
      {status === 'error' && <p className="message message--error zoom__error">Görsel yakınlaştırma için açılamadı.</p>}

      <div className="zoom__toolbar">
        <button className="btn btn--small" onClick={() => zoom(1.6)} aria-label="Yakınlaştır">＋</button>
        <button className="btn btn--small" onClick={() => zoom(1 / 1.6)} aria-label="Uzaklaştır">－</button>
        <button className="btn btn--small" onClick={() => viewerRef.current?.viewport.goHome()}>Sığdır</button>
        <button className="btn btn--small" onClick={onClose}>Kapat (Esc)</button>
      </div>
      <p className="zoom__hint">Fare tekerleği veya iki parmakla yakınlaştır, sürükleyerek gez.</p>
    </div>
  )
}
