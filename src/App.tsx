import { useCallback, useEffect, useRef, useState } from 'react'
import ApodHero from './components/ApodHero'
import SearchBar, { type SearchState } from './components/SearchBar'
import Gallery from './components/Gallery'
import Lightbox from './components/Lightbox'
import CompareView from './components/CompareView'
import UpdatePrompt from './components/UpdatePrompt'
import { useImageSearch } from './hooks/useImageSearch'
import { useFavorites } from './hooks/useFavorites'
import { useUrlState } from './hooks/useUrlState'
import { useSharedItem } from './hooks/useSharedItem'
import { useOnlineStatus } from './hooks/useOnlineStatus'
import { useI18n } from './i18n/context'
import { LANGS } from './i18n/lang'
import type { ImageItem } from './types'
import './App.css'

export default function App() {
  // Arama, görünüm, açık görsel ve karşılaştırma çifti adres çubuğunda tutulur (paylaşılabilir bağlantılar).
  const { t, lang, setLang, formatNumber } = useI18n()
  const [url, setUrl] = useUrlState()
  const { source, query, view, image: imageId, pair, date } = url

  const online = useOnlineStatus()
  const results = useImageSearch(source, query)
  const { favorites, isFavorite, toggleFavorite } = useFavorites()
  const visibleItems = view === 'favorites' ? favorites : results.items

  // Lightbox hangi listeden açıldıysa ← → ile o listede gezinir (galeri, favoriler ya da tek görsel).
  const [viewerList, setViewerList] = useState<ImageItem[]>([])
  const listIndex = imageId ? viewerList.findIndex((i) => i.id === imageId) : -1
  // Liste ilk yüklemede henüz yoksa görünen listede de ara (ör. sayfa yenilendiğinde).
  const fallbackIndex = listIndex === -1 && imageId ? visibleItems.findIndex((i) => i.id === imageId) : -1
  const list = listIndex !== -1 ? viewerList : fallbackIndex !== -1 ? visibleItems : []
  const index = listIndex !== -1 ? listIndex : fallbackIndex
  // Hiçbir listede yoksa paylaşılan bağlantıdır: görseli kaynağından getir.
  const shared = useSharedItem(imageId, index !== -1)
  const current = (index !== -1 ? list[index] : shared.item) ?? null

  // Sekme başlığı açık görseli gösterir (yer imleri ve tarayıcı geçmişi için).
  useEffect(() => {
    document.title = current ? `${current.title} · ${t.appName}` : `${t.appName} · ${t.tagline}`
  }, [current, t])

  const handleSearch = (next: SearchState) => setUrl({ ...next, view: 'search', image: null })

  // Lightbox uygulama içinden açıldıysa geçmişe bir kayıt ekledik; kapatırken o kaydı geri alırız.
  // Böylece telefonda "geri" tuşu lightbox'ı kapatır, siteden çıkmaz.
  const openedInAppRef = useRef(false)
  useEffect(() => {
    if (!imageId) openedInAppRef.current = false
  }, [imageId])

  const open = useCallback(
    (item: ImageItem, fromList: ImageItem[]) => {
      setViewerList(fromList)
      openedInAppRef.current = true
      setUrl({ image: item.id })
    },
    [setUrl],
  )
  const openFromList = useCallback((item: ImageItem) => open(item, visibleItems), [open, visibleItems])
  const openSingle = useCallback((item: ImageItem) => open(item, [item]), [open])
  const closeViewer = useCallback(() => {
    if (openedInAppRef.current) window.history.back()
    else setUrl({ image: null }, { replace: true }) // Paylaşılan bağlantıyla gelindiyse geri gidecek yer yok.
  }, [setUrl])

  const canNavigate = index !== -1 && list.length > 1
  const step = (delta: number) => () => {
    const next = list[(index + delta + list.length) % list.length]
    if (!next) return
    setViewerList(list)
    setUrl({ image: next.id }, { replace: true })
  }

  return (
    <>
      <header className="site-header">
        <a className="logo" href={import.meta.env.BASE_URL}>✦ {t.appName}</a>
        <span className="tagline">{t.tagline}</span>
        <div className="lang-switch" role="group" aria-label={t.languageLabel}>
          {LANGS.map((l) => (
            <button key={l} className="chip" aria-pressed={lang === l} onClick={() => setLang(l)} lang={l}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main>
        <ApodHero date={date} onDateChange={(d) => setUrl({ date: d })} onOpen={openSingle} />

        <SearchBar
          search={{ source, query }}
          view={view}
          onSearch={handleSearch}
          onShowFavorites={() => setUrl({ view: 'favorites', image: null })}
          onShowCompare={() => setUrl({ view: 'compare', image: null })}
          favoriteCount={favorites.length}
        />

        {!online && (
          <div className="offline" role="status">
            <p>
              <strong>{t.offline.title}</strong> {t.offline.body}
            </p>
            {view !== 'favorites' && (
              <button className="btn btn--small" onClick={() => setUrl({ view: 'favorites', image: null })}>
                {t.offline.goFavorites}
              </button>
            )}
          </div>
        )}

        {shared.error && <p className="message message--error">{t.results.sharedFailed(t.error(shared.error))}</p>}

        {view === 'compare' ? (
          <CompareView pairId={pair} onSelect={(id) => setUrl({ pair: id }, { replace: true })} />
        ) : (
          <section className="results" aria-live="polite">
            {view === 'search' && results.total > 0 && (
              <p className="results__count">{t.results.count(formatNumber(results.total))}</p>
            )}
            {view === 'search' && results.error && (
              <div className="message message--error" role="alert">
                <p>{t.error(results.error)}</p>
                <button className="btn btn--small" onClick={results.retry}>{t.retry}</button>
              </div>
            )}
            {view === 'search' && !results.loading && !results.error && results.items.length === 0 && (
              <p className="message">{t.results.empty}</p>
            )}
            {view === 'favorites' && favorites.length === 0 && (
              <p className="message">{t.results.noFavorites}</p>
            )}

            <Gallery
              items={visibleItems}
              loading={view === 'search' && results.loading}
              slow={results.slow}
              hasMore={view === 'search' && results.hasMore}
              onLoadMore={results.loadMore}
              onOpen={openFromList}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
            />
          </section>
        )}
      </main>

      <footer className="site-footer">
        {t.footer.images} <a href="https://images.nasa.gov" target="_blank" rel="noreferrer">NASA Image and Video Library</a>,{' '}
        <a href="https://apod.nasa.gov" target="_blank" rel="noreferrer">APOD</a>,{' '}
        <a href="https://esawebb.org" target="_blank" rel="noreferrer">ESA/Webb</a> {t.footer.and}{' '}
        <a href="https://esahubble.org" target="_blank" rel="noreferrer">ESA/Hubble</a> ({t.footer.esaImages}{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>).
        {lang === 'tr' && <> {t.footer.translations}</>} {t.footer.disclaimer}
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

      <UpdatePrompt />
    </>
  )
}
