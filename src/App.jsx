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
  const [query, setQuery] = useState(TELESCOPES[0].query)
  const [view, setView] = useState('search') // 'search' | 'favorites'
  // Lightbox, hangi listeden açıldıysa o listede gezinir (galeri, favoriler ya da tek başına hero).
  const [viewer, setViewer] = useState(null) // { list, index }

  const search = useImageSearch(query)
  const { favorites, isFavorite, toggleFavorite } = useFavorites()

  const visibleItems = view === 'favorites' ? favorites : search.items

  const handleSearch = (q) => {
    setQuery(q)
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
          query={query}
          view={view}
          onSearch={handleSearch}
          onShowFavorites={() => setView('favorites')}
          favoriteCount={favorites.length}
        />

        <section className="results" aria-live="polite">
          {view === 'search' && search.total > 0 && (
            <p className="results__count">{search.total.toLocaleString('tr-TR')} görsel bulundu</p>
          )}
          {view === 'search' && search.error && <p className="message message--error">{search.error}</p>}
          {view === 'search' && !search.loading && !search.error && search.items.length === 0 && (
            <p className="message">Sonuç bulunamadı. Farklı (İngilizce) bir kelime dene.</p>
          )}
          {view === 'favorites' && favorites.length === 0 && (
            <p className="message">Henüz favorin yok. Bir görselin üzerindeki ★ ile ekleyebilirsin.</p>
          )}

          <Gallery
            items={visibleItems}
            loading={view === 'search' && search.loading}
            hasMore={view === 'search' && search.hasMore}
            onLoadMore={search.loadMore}
            onOpen={openFromList}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        </section>
      </main>

      <footer className="site-footer">
        Görseller: <a href="https://images.nasa.gov" target="_blank" rel="noreferrer">NASA Image and Video Library</a> ve{' '}
        <a href="https://apod.nasa.gov" target="_blank" rel="noreferrer">APOD</a>. Bu site NASA ile bağlantılı değildir.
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
