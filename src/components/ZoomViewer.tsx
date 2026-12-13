import { useEffect, useRef, useState } from 'react'
import type OpenSeadragon from 'openseadragon'
import { zoomSourceFor } from '../lib/zoomSource'
import { useI18n } from '../i18n/context'
import type { ImageItem } from '../types'

interface Props {
  item: ImageItem
  onClose: () => void
}

// OpenSeadragon'un tek görsel ({type:'image'}) ve Zoomify kaynakları tip tanımlarında eksik.
type OptionsTileSource = OpenSeadragon.Options['tileSources']
type OpenTileSource = Parameters<OpenSeadragon.Viewer['open']>[0]

/**
 * Tam ekran derin yakınlaştırma (OpenSeadragon). Kütüphane ~200 KB olduğu için sadece
 * bu görüntüleyici açıldığında indirilir; ana sayfanın açılış hızını etkilemez.
 */
export default function ZoomViewer({ item, onClose }: Props) {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<OpenSeadragon.Viewer | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    const source = zoomSourceFor(item)
    let cancelled = false

    import('openseadragon').then(({ default: OpenSeadragon }) => {
      if (cancelled || !containerRef.current || !source) return
      const viewer = OpenSeadragon({
        element: containerRef.current,
        tileSources: (source.kind === 'tiles' ? source.tileSource : { type: 'image', url: source.url }) as unknown as OptionsTileSource,
        // ESA'nın sunucusu CORS'a izin veriyor: hızlı WebGL çizici kullanılabilir.
        // NASA'nınki izin vermiyor: WebGL "kirli" görseli çizemez, canvas çiziciye geçiyoruz.
        ...(source.kind === 'tiles'
          ? { crossOriginPolicy: 'Anonymous' }
          : { crossOriginPolicy: false, drawer: 'canvas' }),
        showNavigationControl: false, // Kendi düğmelerimizi kullanıyoruz (seçili dilde etiketli).
        showNavigator: true,
        navigatorPosition: 'BOTTOM_RIGHT',
        maxZoomPixelRatio: 2,
        visibilityRatio: 0.8,
        gestureSettingsMouse: { clickToZoom: false },
      })
      viewer.addOnceHandler('open', () => setStatus('ready'))
      // Döşemeler yoksa (nadiren) ekrandaki büyük sürüme geri düş.
      viewer.addOnceHandler('open-failed', () => {
        if (source.kind === 'tiles' && item.preview) viewer.open({ type: 'image', url: item.preview } as unknown as OpenTileSource)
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation() // Arkadaki lightbox kapanmasın, sadece yakınlaştırma kapansın.
        onClose()
      }
    }
    // capture: lightbox'ın dinleyicisinden önce çalışsın.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const zoom = (factor: number) => {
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
      aria-label={t.zoom.label(item.title)}
      // Arkadaki lightbox, dışına tıklanınca kapanıyor; buradaki tıklamalar ona ulaşmasın.
      onClick={(e) => e.stopPropagation()}
    >
      <div ref={containerRef} className="zoom__canvas" />
      {status === 'loading' && <div className="spinner zoom__spinner" aria-label={t.loading} />}
      {status === 'error' && <p className="message message--error zoom__error">{t.zoom.failed}</p>}

      <div className="zoom__toolbar">
        <button className="btn btn--small" onClick={() => zoom(1.6)} aria-label={t.zoom.zoomIn}>＋</button>
        <button className="btn btn--small" onClick={() => zoom(1 / 1.6)} aria-label={t.zoom.zoomOut}>－</button>
        <button className="btn btn--small" onClick={() => viewerRef.current?.viewport.goHome()}>{t.zoom.fit}</button>
        <button className="btn btn--small" onClick={onClose}>{t.zoom.close}</button>
      </div>
      <p className="zoom__hint">{t.zoom.hint}</p>
    </div>
  )
}
