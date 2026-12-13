import { useEffect, useState, type FormEvent } from 'react'
import { fetchApod } from '../api/nasa'
import { APOD_FIRST_DATE } from '../lib/urlState'
import { randomApodDate, todayIso } from '../lib/dates'
import { toErrorInfo, type ErrorInfo } from '../lib/errors'
import { useI18n } from '../i18n/context'
import type { ImageItem } from '../types'

// APOD gelene kadar (ya da hiç gelmezse) gösterilen sabit görsel. Adresleri index.html'de
// önceden yükleniyor (preload); böylece sayfanın en büyük görseli (LCP) API'yi beklemeden çizilir.
// Kaynak: https://images.nasa.gov/details/carina_nebula (NASA, kamu malı)
const NASA_IMG = 'https://images-assets.nasa.gov/image/carina_nebula/carina_nebula'
const FALLBACK_HERO: ImageItem = {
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


/**
 * Sayfanın üstündeki büyük görsel. Tarih seçilmemişse bugünün APOD'u (gelmezse sabit yedek),
 * seçilmişse o günün APOD'u gösterilir. Tarih adreste tutulur: ?tarih=2003-05-14
 */
interface Props {
  /** YYYY-MM-DD; null = bugün. */
  date: string | null
  onDateChange: (date: string | null) => void
  onOpen: (item: ImageItem) => void
}

interface ApodResult {
  key: string | null
  item?: ImageItem
  error?: ErrorInfo | null
}

export default function ApodHero({ date, onDateChange, onOpen }: Props) {
  const { t, formatDate } = useI18n()
  const key = date ?? 'bugun'
  // Sonuç, hangi tarih için alındığıyla birlikte saklanır; tarih değişince eskisi görünmez.
  const [result, setResult] = useState<ApodResult>({ key: null })
  const loading = result.key !== key
  const apod = loading ? null : result.item
  const error = loading ? null : result.error
  const item = apod ?? FALLBACK_HERO

  useEffect(() => {
    const controller = new AbortController()
    fetchApod(controller.signal, date ?? undefined)
      .then((it) => setResult({ key, item: it }))
      .catch((err) => {
        // Bugünün fotoğrafı gelmezse sessizce yedekte kalırız; seçilen tarih gelmezse nedenini söyleriz.
        if (!controller.signal.aborted) setResult({ key, error: date ? toErrorInfo(err) : null })
      })
    return () => controller.abort()
  }, [key, date])

  let badge = apod?.date ? t.hero.today(formatDate(apod.date)) : t.hero.featured
  if (date) {
    if (loading) badge = t.hero.loadingDate(formatDate(date))
    else if (error) badge = t.hero.failedDate(formatDate(date)) // Ekrandaki yedek görsel o günün değil.
    else badge = t.hero.ofDate(formatDate(date))
  }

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
        <span className="hero__badge">{badge}</span>
        {error && (
          <p className="hero__error" role="alert">
            {t.error(error)}
          </p>
        )}
        <h1 className="hero__title">{item.title}</h1>
        <p className="hero__desc">{item.description}</p>
        <button className="btn btn--primary" onClick={() => onOpen(item)}>
          {item.isVideo ? t.hero.openVideo : t.hero.viewLarge}
        </button>

        {/* key: geri/ileri tuşuyla tarih değişince kutudaki değer de güncellensin. */}
        <DatePicker key={date ?? ''} date={date} onChange={onDateChange} />
      </div>
    </section>
  )
}

interface DatePickerProps {
  date: string | null
  onChange: (date: string | null) => void
}

function DatePicker({ date, onChange }: DatePickerProps) {
  const { t } = useI18n()
  const [value, setValue] = useState(date ?? '')
  const max = todayIso()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (value) onChange(value)
  }

  return (
    <form className="hero__date" onSubmit={submit}>
      <label htmlFor="apod-date">{t.hero.dateLabel}</label>
      <div className="hero__date-row">
        <input
          id="apod-date"
          type="date"
          min={APOD_FIRST_DATE}
          max={max}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
        />
        <button className="btn btn--small" type="submit">
          {t.hero.show}
        </button>
        <button
          className="btn btn--small btn--ghost"
          type="button"
          onClick={() => {
            const random = randomApodDate()
            setValue(random)
            onChange(random)
          }}
        >
          {t.hero.random}
        </button>
        {date && (
          <button
            className="btn btn--small btn--ghost"
            type="button"
            onClick={() => {
              setValue('')
              onChange(null)
            }}
          >
            {t.hero.backToToday}
          </button>
        )}
      </div>
      <small>{t.hero.archiveNote}</small>
    </form>
  )
}
