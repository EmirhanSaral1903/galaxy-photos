import { useCallback, useState } from 'react'
import ApodHero from './components/ApodHero'
import SearchBar from './components/SearchBar'
import { TELESCOPES } from './data/telescopes'
import Gallery from './components/Gallery'
import Lightbox from './components/Lightbox'
import { useImageSearch } from './hooks/useImageSearch'
import { useFavorites } from './hooks/useFavorites'
import './App.css'

export default function App() {
  const [search, setSearch] = useState({ source: TELESCOPES[0].source, query: TELESCOPES[0].query })
  const [view, setView] = useState('search') // 'search' | 'favorites'
  // Lightbox, hangi listeden açıldıysa o listede gezinir (galeri, favoriler ya da tek başına hero).
  const [viewer, setViewer] = useState(null) // { list, index }

  const results = useImageSearch(search.source, search.query)
  const { favorites, isFavorite, toggleFavorite } = useFavorites()

  const visibleItems = view === 'favorites' ? favorites : results.items

  const handleSearch = (next) => {
    setSearch(next)
    setView('search')
  }

  const openFromList = useCallback(
    (item) => setViewer({ list: visibleItems, index: visibleItems.findIndex((i) => i.id === item.id) }),
    [visibleItems],
  )
  const openSingle = useCallback((item) => setViewer({ list: [item], index: 0 }), [])
  const closeViewer = useCallback(() => setViewer(null), [])

  const step = (delta) => () =>
    setViewer((v) => ({ ...v, index: (v.index + delta + v.list.length) % v.list.length }))
  const canNavigate = viewer && viewer.list.length > 1

  const current = viewer?.list[viewer.index]

  return (
    <>
      <header className="site-header">
        <a className="logo" href={import.meta.env.BASE_URL}>✦ Uzay Galerisi</a>
        <span className="tagline">NASA ve teleskop fotoğrafları</span>
      </header>

      <main>
        <ApodHero onOpen={openSingle} />

        <SearchBar
          search={search}
          view={view}
          onSearch={handleSearch}
          onShowFavorites={() => setView('favorites')}
          favoriteCount={favorites.length}
        />

        <section className="results" aria-live="polite">
          {view === 'search' && results.total > 0 && (
            <p className="results__count">{results.total.toLocaleString('tr-TR')} görsel bulundu</p>
          )}
          {view === 'search' && results.error && <p className="message message--error">{results.error}</p>}
          {view === 'search' && !results.loading && !results.error && results.items.length === 0 && (
            <p className="message">Sonuç bulunamadı. Farklı (İngilizce) bir kelime ya da başka bir arşiv dene.</p>
          )}
          {view === 'favorites' && favorites.length === 0 && (
            <p className="message">Henüz favorin yok. Bir görselin üzerindeki ★ ile ekleyebilirsin.</p>
          )}

          <Gallery
            items={visibleItems}
            loading={view === 'search' && results.loading}
            hasMore={view === 'search' && results.hasMore}
            onLoadMore={results.loadMore}
            onOpen={openFromList}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        </section>
      </main>

      <footer className="site-footer">
        Görseller: <a href="https://images.nasa.gov" target="_blank" rel="noreferrer">NASA Image and Video Library</a>,{' '}
        <a href="https://apod.nasa.gov" target="_blank" rel="noreferrer">APOD</a>,{' '}
        <a href="https://esawebb.org" target="_blank" rel="noreferrer">ESA/Webb</a> ve{' '}
        <a href="https://esahubble.org" target="_blank" rel="noreferrer">ESA/Hubble</a> (ESA görselleri{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>).
        Bu site NASA veya ESA ile bağlantılı değildir.
      </footer>

      {current && (
        <Lightbox
          item={current}
          onClose={closeViewer}
          onPrev={canNavigate ? step(-1) : undefined}
          onNext={canNavigate ? step(1) : undefined}
          favorite={isFavorite(current.id)}
          onToggleFavorite={toggleFavorite}
        />
      )}
    </>
  )
}
