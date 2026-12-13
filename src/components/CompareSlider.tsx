import { useState } from 'react'

/**
 * İki hizalı görseli üst üste koyar; sürüklenebilir çizginin solunda Hubble, sağında Webb görünür.
 * Erişilebilirlik için kaydırma, görünmez bir <input type="range"> ile yapılır: fare, dokunma ve
 * klavye (← →) aynı anda desteklenir.
 */
interface Props {
  /** Solda (çizginin altında) görünen görselin adresi. */
  before: string
  after: string
  beforeLabel: string
  afterLabel: string
  width: number
  height: number
  alt: string
  /** Kaydırıcının ekran okuyucu etiketi. */
  sliderLabel: string
}

export default function CompareSlider({ before, after, beforeLabel, afterLabel, width, height, alt, sliderLabel }: Props) {
  const [position, setPosition] = useState(50)

  return (
    <div
      className="compare"
      // Kutu görselin oranında kalsın ve ekrana sığsın: genişlik, ya sayfa genişliği ya da
      // ekran yüksekliğinin %80'ine sığacak genişlik (hangisi küçükse).
      style={{ aspectRatio: `${width} / ${height}`, width: `min(100%, calc(80vh * ${width / height}))` }}
    >
      <img className="compare__img" src={after} alt={`${alt} — ${afterLabel}`} />
      <img
        className="compare__img compare__img--top"
        src={before}
        alt={`${alt} — ${beforeLabel}`}
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />

      <div className="compare__line" style={{ left: `${position}%` }} aria-hidden="true">
        <span className="compare__handle">⇆</span>
      </div>
      <span className="compare__label compare__label--left">{beforeLabel}</span>
      <span className="compare__label compare__label--right">{afterLabel}</span>

      <input
        className="compare__range"
        type="range"
        min="0"
        max="100"
        step="0.5"
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label={sliderLabel}
      />
    </div>
  )
}
