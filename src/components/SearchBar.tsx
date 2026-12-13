import { useState, type FormEvent } from 'react'
import { TELESCOPES, defaultQuery } from '../data/telescopes'
import { SOURCES } from '../api/sources'
import { useI18n } from '../i18n/context'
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
  const { t, lang } = useI18n()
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
          aria-label={t.search.archive}
        >
          {SOURCE_KEYS.map((key) => (
            <option key={key} value={key}>{SOURCES[key].label}</option>
          ))}
        </select>
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.search.placeholder}
          aria-label={t.search.inputLabel}
        />
        <button className="btn btn--primary" type="submit">
          {t.search.submit}
        </button>
      </form>

      <div className="chips" role="tablist" aria-label={t.search.filters}>
        {TELESCOPES.map((tel) => (
          <button
            key={tel.label.en}
            role="tab"
            aria-selected={view === 'search' && search.source === tel.source && search.query === tel.query}
            className="chip"
            onClick={() => {
              setText('') // Hazır filtre seçilince kutudaki eski arama kafa karıştırmasın.
              onSearch({ source: tel.source, query: tel.query })
            }}
          >
            {tel.label[lang]}
          </button>
        ))}
        <button
          role="tab"
          aria-selected={view === 'favorites'}
          className="chip chip--fav"
          onClick={onShowFavorites}
        >
          {t.search.favorites} {favoriteCount > 0 && <span className="chip__count">{favoriteCount}</span>}
        </button>
        <button
          role="tab"
          aria-selected={view === 'compare'}
          className="chip chip--compare"
          onClick={onShowCompare}
        >
          {t.search.compare}
        </button>
      </div>
      <p className="hint">
        {t.search.hint}
      </p>
    </div>
  )
}
