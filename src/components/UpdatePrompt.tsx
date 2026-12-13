import { useRegisterSW } from 'virtual:pwa-register/react'

/**
 * Service worker'ı kaydeder ve iki durumda küçük bir bildirim gösterir:
 * - site ilk kez önbelleğe alındığında ("artık çevrimdışı da açılır"),
 * - yeni bir sürüm yayınlandığında (kullanıcı onaylayınca sayfa yenilenir; yarım iş kaybolmaz).
 */
export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh && !offlineReady) return null

  const close = () => {
    setNeedRefresh(false)
    setOfflineReady(false)
  }

  return (
    <div className="toast" role="status">
      <span>{needRefresh ? 'Sitenin yeni sürümü hazır.' : 'Site artık çevrimdışı da açılabilir.'}</span>
      {needRefresh && (
        <button className="btn btn--small btn--primary" onClick={() => updateServiceWorker(true)}>
          Yenile
        </button>
      )}
      <button className="btn btn--small btn--ghost" onClick={close}>
        Kapat
      </button>
    </div>
  )
}
