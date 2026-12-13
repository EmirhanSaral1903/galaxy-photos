import { useEffect, useState } from 'react'
import { fetchApod } from '../api/nasa'

// APOD gelene kadar (ya da hiç gelmezse) gösterilen sabit görsel. Adresleri index.html'de
// önceden yükleniyor (preload); böylece sayfanın en büyük görseli (LCP) API'yi beklemeden çizilir.
// Kaynak: https://images.nasa.gov/details/carina_nebula (NASA, kamu malı)
const NASA_IMG = 'https://images-assets.nasa.gov/image/carina_nebula/carina_nebula'
const FALLBACK_HERO = {
  id: 'carina_nebula',
  title: 'James Webb Space Telescope NIRCam Image of the “Cosmic Cliffs” in Carina Nebula',
  description:
    'What looks much like craggy mountains on a moonlit evening is actually the edge of a nearby, young, ' +
    'star-forming region NGC 3324 in the Carina Nebula. Captured in infrared light by the Near-Infrared Camera ' +
    '(NIRCam) on NASA’s James Webb Space Telescope, this image reveals previously obscured areas of star birth.',
  date: '2022-07-12',
  credit: 'STScI (Webb)',
  thumb: `${NASA_IMG}~small.jpg`,
  card: `${NASA_IMG}~medium.jpg`,
  preview: `${NASA_IMG}~large.jpg`,
  heroSrcSet: `${NASA_IMG}~small.jpg 640w, ${NASA_IMG}~medium.jpg 1280w, ${NASA_IMG}~large.jpg 1920w`,
  original: `${NASA_IMG}~orig.png`,
  width: 2000,
  height: 1158,
  source: 'NASA Image Library',
  sourceUrl: 'https://images.nasa.gov/details/carina_nebula',
}

// Hero en fazla sayfa genişliği (1400px) kadar; index.html'deki preload ile aynı olmalı.
const HERO_SIZES = '(max-width: 1440px) 100vw, 1400px'

export default function ApodHero({ onOpen }) {
  const [apod, setApod] = useState(null)
  const item = apod ?? FALLBACK_HERO

  useEffect(() => {
    const controller = new AbortController()
    // APOD gelirse yedeğin yerini alır; gelmezse yedek görsel zaten ekranda.
    fetchApod(controller.signal)
      .then(setApod)
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return (
    <section className="hero">
      {/* key: görsel değişince yeniden oluşsun ve yumuşakça belirsin. */}
      <img
        key={item.id}
        className="hero__bg"
        src={item.preview}
        srcSet={item.heroSrcSet}
        sizes={item.heroSrcSet ? HERO_SIZES : undefined}
        alt=""
        fetchPriority="high"
      />
      <div className="hero__content">
        <span className="hero__badge">{apod ? `Günün fotoğrafı · ${apod.date}` : 'Öne çıkan görsel'}</span>
        <h1 className="hero__title">{item.title}</h1>
        <p className="hero__desc">{item.description}</p>
        <button className="btn btn--primary" onClick={() => onOpen(item)}>
          Büyük görüntüle
        </button>
      </div>
    </section>
  )
}
