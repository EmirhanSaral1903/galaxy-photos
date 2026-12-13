import { useState, type FormEvent } from 'react'
import { TELESCOPES, defaultQuery } from '../data/telescopes'
import { SOURCES } from '../api/sources'
import type { SourceKey, View } from '../types'

export interface SearchState {
  source: SourceKey
  query: string
}

interface Props {
  search: SearchState
  view: View
  onSearch: (search: SearchState) => void
  onShowFavorites: () => void
  onShowCompare: () => void
  favoriteCount: number
}

const SOURCE_KEYS = Object.keys(SOURCES) as SourceKey[]

export default function SearchBar({ search, view, onSearch, onShowFavorites, onShowCompare, favoriteCount }: Props) {
  const [text, setText] = useState('')

  const submit = (e: FormEvent) => {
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
          onChange={(e) => {
            const source = e.target.value as SourceKey
            onSearch({ source, query: text.trim() || defaultQuery(source) })
          }}
          aria-label="Arşiv"
        >
          {SOURCE_KEYS.map((key) => (
            <option key={key} value={key}>{SOURCES[key].label}</option>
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
