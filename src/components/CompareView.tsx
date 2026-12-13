import { COMPARISONS, comparisonImage } from '../data/comparisons'
import CompareSlider from './CompareSlider'

interface Props {
  pairId: string | null
  onSelect: (pairId: string) => void
}

export default function CompareView({ pairId, onSelect }: Props) {
  const pair = COMPARISONS.find((c) => c.id === pairId) ?? COMPARISONS[0]
  if (!pair) return null

  return (
    <section className="compare-view">
      <header className="compare-view__head">
        <h2>{pair.title}</h2>
        <p>{pair.note}</p>
        <p className="compare-view__hint">
          Çizgiyi sürükle: solda <strong>Hubble</strong> (görünür ışık), sağda <strong>Webb</strong> (kızılötesi).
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
        alt={pair.title}
      />

      <p className="compare-view__credit">
        Görseller:{' '}
        <a href={`https://esawebb.org/images/${pair.hubble}/`} target="_blank" rel="noreferrer">Hubble</a> ve{' '}
        <a href={`https://esawebb.org/images/${pair.webb}/`} target="_blank" rel="noreferrer">Webb</a> · ESA/Webb, NASA &amp;
        CSA (CC BY 4.0)
      </p>

      <ul className="compare-view__list" aria-label="Karşılaştırma çiftleri">
        {COMPARISONS.map((c) => (
          <li key={c.id}>
            <button
              className={`compare-thumb ${c.id === pair.id ? 'is-active' : ''}`}
              onClick={() => onSelect(c.id)}
              aria-current={c.id === pair.id}
            >
              <img src={comparisonImage(c.webb, 'thumb300y')} alt="" loading="lazy" />
              <span>{c.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
