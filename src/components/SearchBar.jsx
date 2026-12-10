import { useState } from 'react'
import { TELESCOPES } from '../data/telescopes'

export default function SearchBar({ query, view, onSearch, onShowFavorites, favoriteCount }) {
  const [text, setText] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const q = text.trim()
    if (q) onSearch(q)
  }

  return (
    <div className="toolbar">
      <form className="search" onSubmit={submit} role="search">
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
            aria-selected={view === 'search' && query === t.query}
            className="chip"
            onClick={() => {
              setText('') // Hazır filtre seçilince kutudaki eski arama kafa karıştırmasın.
              onSearch(t.query)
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
      </div>
      <p className="hint">İpucu: NASA arşivi İngilizce olduğu için aramaları İngilizce yapmak daha iyi sonuç verir.</p>
    </div>
  )
}
