import { COMPARISONS, comparisonImage } from '../data/comparisons'
import CompareSlider from './CompareSlider'
import { useI18n } from '../i18n/context'
import RichText from '../i18n/RichText'

interface Props {
  pairId: string | null
  onSelect: (pairId: string) => void
}

export default function CompareView({ pairId, onSelect }: Props) {
  const { t, lang } = useI18n()
  const pair = COMPARISONS.find((c) => c.id === pairId) ?? COMPARISONS[0]
  if (!pair) return null

  return (
    <section className="compare-view">
      <header className="compare-view__head">
        <h2>{pair.title[lang]}</h2>
        <p>{pair.note[lang]}</p>
        <p className="compare-view__hint">
          <RichText text={t.compare.hint} />
        </p>
      </header>

      {/* key: çift değişince kaydırıcı ortaya dönsün */}
      <CompareSlider
        key={pair.id}
        before={comparisonImage(pair.hubble)}
        after={comparisonImage(pair.webb)}
        beforeLabel="Hubble"
        afterLabel="Webb"
        width={pair.width}
        height={pair.height}
        alt={pair.title[lang]}
        sliderLabel={t.compare.slider('Hubble', 'Webb')}
      />

      <p className="compare-view__credit">
        {t.compare.images}{' '}
        <a href={`https://esawebb.org/images/${pair.hubble}/`} target="_blank" rel="noreferrer">Hubble</a> {t.compare.and}{' '}
        <a href={`https://esawebb.org/images/${pair.webb}/`} target="_blank" rel="noreferrer">Webb</a> · ESA/Webb, NASA &amp;
        CSA (CC BY 4.0)
      </p>

      <ul className="compare-view__list" aria-label={t.compare.listLabel}>
        {COMPARISONS.map((c) => (
          <li key={c.id}>
            <button
              className={`compare-thumb ${c.id === pair.id ? 'is-active' : ''}`}
              onClick={() => onSelect(c.id)}
              aria-current={c.id === pair.id}
            >
              <img src={comparisonImage(c.webb, 'thumb300y')} alt="" loading="lazy" />
              <span>{c.title[lang]}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
