import { useEffect, useRef, useState } from 'react'
import type { Aladin, ImageLayer } from 'aladin-lite'
import { useI18n } from '../i18n/context'
import { footprint, formatDec, formatRa, initialFov } from '../lib/sky'
import type { ImageItem, SkyPosition } from '../types'

interface Props {
  item: ImageItem
  sky: SkyPosition
  onClose: () => void
}

/**
 * "Gökyüzünde nerede?" — görselin gökyüzündeki yerini Aladin Lite (CDS, Strasbourg) gök atlasında
 * gösterir. Arka plan, yer tabanlı DSS taramasıdır; üzerine Webb/Hubble fotoğrafının kendisi,
 * JPEG'in içindeki AVM koordinat etiketleri sayesinde doğru yere ve açıya oturtulur.
 * Kütüphane (~2,6 MB, WebAssembly) sadece bu pencere açılınca indirilir.
 */
export default function SkyMap({ item, sky, onClose }: Props) {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const aladinRef = useRef<Aladin | null>(null)
  const photoRef = useRef<ImageLayer | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  // Fotoğraf katmanı: yükleniyor → yüklendi (gösteriliyor / gizli) ya da yüklenemedi.
  const [photo, setPhoto] = useState<'loading' | 'shown' | 'hidden' | 'failed'>('loading')

  useEffect(() => {
    let cancelled = false
    import('aladin-lite')
      .then(async ({ default: A }) => {
        await A.init
        if (cancelled || !containerRef.current) return
        const aladin = A.aladin(containerRef.current, {
          survey: 'P/DSS2/color',
          target: `${sky.ra} ${sky.dec}`,
          fov: initialFov(sky),
          cooFrame: 'equatorial',
          // Kendi sade araç çubuğumuzu kullanıyoruz; Aladin'in gelişmiş kontrollerini gizle.
          showReticle: false,
          showZoomControl: false,
          showFullscreenControl: false,
          showLayersControl: false,
          showGotoControl: false,
          showFrame: false,
          showProjectionControl: false,
          showSettingsControl: false,
          showShareControl: false,
          showSimbadPointerControl: false,
          showCooGridControl: false,
          showStatusBar: false,
          showContextMenu: false,
          showCooLocation: false,
          showFov: false, // Görüş alanını kendi bilgi kutumuzda gösteriyoruz.
        })
        aladinRef.current = aladin

        // Görselin kapladığı alan (boyut bilinmiyorsa merkezde küçük bir daire).
        const overlay = A.graphicOverlay({ color: '#ffcf5a', lineWidth: 2 })
        aladin.addOverlay(overlay)
        const corners = footprint(sky)
        overlay.add(corners ? A.polygon(corners) : A.circle(sky.ra, sky.dec, 0.02))
        setStatus('ready')

        // Fotoğrafın kendisi. Görünümü değiştirmesin diye successCallback'te sadece katmanı saklıyoruz.
        const layer = A.image(item.preview, {
          name: item.title,
          imgFormat: 'jpeg',
          successCallback: () => {
            if (cancelled) return
            photoRef.current = layer
            setPhoto('shown')
          },
          errorCallback: () => !cancelled && setPhoto('failed'),
        })
        aladin.setOverlayImageLayer(layer, 'photo')
      })
      .catch(() => !cancelled && setStatus('error'))

    return () => {
      cancelled = true
      aladinRef.current = null
      photoRef.current = null
    }
  }, [item, sky])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation() // Arkadaki lightbox açık kalsın.
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const togglePhoto = () => {
    const next = photo === 'shown' ? 'hidden' : 'shown'
    photoRef.current?.setOpacity(next === 'shown' ? 1 : 0)
    setPhoto(next)
  }

  const recenter = () => {
    aladinRef.current?.gotoRaDec(sky.ra, sky.dec)
    aladinRef.current?.setFoV(initialFov(sky))
  }

  const fov = sky.width && sky.height ? `${sky.width.toFixed(1)}′ × ${sky.height.toFixed(1)}′` : null
  const aladinUrl = `https://aladin.cds.unistra.fr/AladinLite/?target=${encodeURIComponent(`${sky.ra} ${sky.dec}`)}&fov=${initialFov(sky).toFixed(2)}&survey=P%2FDSS2%2Fcolor`

  return (
    <div
      className="zoom sky"
      role="dialog"
      aria-modal="true"
      aria-label={t.sky.label(item.title)}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Aladin kendi kapsayıcısını position: relative yapıyor; boyutu dıştaki kutudan alsın diye iç içe. */}
      <div className="zoom__canvas">
        <div ref={containerRef} className="sky__map" />
      </div>
      {status === 'loading' && <div className="spinner zoom__spinner" aria-label={t.loading} />}
      {status === 'error' && <p className="message message--error zoom__error">{t.sky.failed}</p>}

      <div className="sky__info">
        <strong>{t.sky.title}</strong>
        <span>
          RA {formatRa(sky.ra)} · Dec {formatDec(sky.dec)}
          {fov && ` · ${t.sky.fieldOfView} ${fov}`}
        </span>
        <span className="sky__note">{t.sky.note}</span>
      </div>

      <div className="zoom__toolbar">
        {(photo === 'shown' || photo === 'hidden') && (
          <button className="btn btn--small" onClick={togglePhoto} aria-pressed={photo === 'shown'}>
            {photo === 'shown' ? t.sky.hidePhoto : t.sky.showPhoto}
          </button>
        )}
        <button className="btn btn--small" onClick={recenter}>
          {t.sky.recenter}
        </button>
        <a className="btn btn--small btn--ghost" href={aladinUrl} target="_blank" rel="noreferrer">
          Aladin ↗
        </a>
        <button className="btn btn--small" onClick={onClose}>
          {t.zoom.close}
        </button>
      </div>
    </div>
  )
}
