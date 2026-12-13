import { useRegisterSW } from 'virtual:pwa-register/react'
import { useI18n } from '../i18n/context'

/**
 * Service worker'ı kaydeder ve iki durumda küçük bir bildirim gösterir:
 * - site ilk kez önbelleğe alındığında ("artık çevrimdışı da açılır"),
 * - yeni bir sürüm yayınlandığında (kullanıcı onaylayınca sayfa yenilenir; yarım iş kaybolmaz).
 */
export default function UpdatePrompt() {
  const { t } = useI18n()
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
      <span>{needRefresh ? t.update.available : t.update.offlineReady}</span>
      {needRefresh && (
        <button className="btn btn--small btn--primary" onClick={() => updateServiceWorker(true)}>
          {t.update.reload}
        </button>
      )}
      <button className="btn btn--small btn--ghost" onClick={close}>
        {t.close}
      </button>
    </div>
  )
}
