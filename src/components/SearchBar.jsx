import { useState } from 'react'
import { TELESCOPES, defaultQuery } from '../data/telescopes'
import { SOURCES } from '../api/sources'

export default function SearchBar({ search, view, onSearch, onShowFavorites, onShowCompare, favoriteCount }) {
  const [text, setText] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const q = text.trim()
    // ESA arşivlerinde boş arama "en yeniler" demek; NASA'da ise bir kelime gerekir.
    if (q || search.source !== 'nasa') onSearch({ source: search.source, query: q })
  }

  return (
    <div className="toolbar">
      <form className="search" onSubmit={submit} role="search">
        <select
          className="search__source"
          value={search.source}
          onChange={(e) => onSearch({ source: e.target.value, query: text.trim() || defaultQuery(e.target.value) })}
          aria-label="Arşiv"
        >
          {Object.entries(SOURCES).map(([key, s]) => (
            <option key={key} value={key}>{s.label}</option>
          ))}
        </select>
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ara: andromeda, saturn, pillars of creation…"
          aria-label="Görsel ara"
        />
        <button className="btn btn--primary" type="submit">
          Ara
        </button>
      </form>

      <div className="chips" role="tablist" aria-label="Teleskop filtreleri">
        {TELESCOPES.map((t) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={view === 'search' && search.source === t.source && search.query === t.query}
            className="chip"
            onClick={() => {
              setText('') // Hazır filtre seçilince kutudaki eski arama kafa karıştırmasın.
              onSearch({ source: t.source, query: t.query })
            }}
          >
            {t.label}
          </button>
        ))}
        <button
          role="tab"
          aria-selected={view === 'favorites'}
          className="chip chip--fav"
          onClick={onShowFavorites}
        >
          ★ Favoriler {favoriteCount > 0 && <span className="chip__count">{favoriteCount}</span>}
        </button>
        <button
          role="tab"
          aria-selected={view === 'compare'}
          className="chip chip--compare"
          onClick={onShowCompare}
        >
          ⇆ Webb vs Hubble
        </button>
      </div>
      <p className="hint">
        İpucu: Arşivler İngilizce olduğu için aramaları İngilizce yapmak daha iyi sonuç verir. Arama, soldan seçilen arşivde yapılır.
      </p>
    </div>
  )
}
