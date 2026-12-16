import type { ErrorInfo } from '../lib/errors'

const http = (e: ErrorInfo) => (e.status ? ` (HTTP ${e.status})` : '')

// Arayüzdeki tüm Türkçe metinler. İngilizcesi en.ts'te; aynı şekle uymak zorunda (eksik çeviri derlemede yakalanır).
// **kalın** yazılan kısımlar <RichText> ile <strong> olarak gösterilir.
export const tr = {
  locale: 'tr-TR',
  appName: 'Uzay Galerisi',
  tagline: 'NASA ve teleskop fotoğrafları',
  languageLabel: 'Dil',
  loading: 'Yükleniyor',
  retry: 'Tekrar dene',
  close: 'Kapat',

  hero: {
    featured: 'Öne çıkan görsel',
    today: (date: string) => `Günün fotoğrafı · ${date}`,
    loadingDate: (date: string) => `${date} yükleniyor…`,
    failedDate: (date: string) => `${date} · fotoğraf alınamadı`,
    ofDate: (date: string) => `${date} tarihinin fotoğrafı`,
    openVideo: 'Videoyu aç',
    viewLarge: 'Büyük görüntüle',
    dateLabel: 'Doğduğun gün uzayda ne vardı?',
    show: 'Göster',
    random: '🎲 Rastgele gün',
    backToToday: 'Bugüne dön',
    archiveNote: "APOD arşivi 16 Haziran 1995'ten bugüne her gün için bir fotoğraf içerir.",
  },

  search: {
    archive: 'Arşiv',
    inputLabel: 'Görsel ara',
    placeholder: 'Ara: andromeda, saturn, pillars of creation…',
    submit: 'Ara',
    filters: 'Teleskop filtreleri',
    favorites: '★ Favoriler',
    compare: '⇆ Webb vs Hubble',
    hint: 'İpucu: Arşivler İngilizce olduğu için aramaları İngilizce yapmak daha iyi sonuç verir. Arama, soldan seçilen arşivde yapılır.',
  },

  results: {
    count: (n: string) => `${n} görsel bulundu`,
    empty: 'Sonuç bulunamadı. Farklı (İngilizce) bir kelime ya da başka bir arşiv dene.',
    noFavorites: 'Henüz favorin yok. Bir görselin üzerindeki ★ ile ekleyebilirsin.',
    slow: 'Arşiv yavaş yanıt veriyor, biraz daha bekleniyor… (ESA arşivleri zaman zaman 20–30 saniye sürebiliyor)',
    sharedFailed: (reason: string) => `Paylaşılan görsel açılamadı: ${reason}`,
  },

  card: {
    addFavorite: 'Favorilere ekle',
    removeFavorite: 'Favorilerden çıkar',
  },

  lightbox: {
    prev: 'Önceki görsel',
    next: 'Sonraki görsel',
    date: 'Tarih',
    credit: 'Kaynak',
    license: 'Lisans',
    resolution: 'Çözünürlük',
    openOriginal: 'Orijinal boyutta aç',
    openVideo: 'Videoyu aç',
    bigFile: '(büyük dosya)',
    favorited: '★ Favoride',
    addFavorite: '☆ Favorilere ekle',
    copyLink: '🔗 Bağlantıyı kopyala',
    copied: '✓ Kopyalandı',
    copyPrompt: 'Bağlantıyı kopyala:',
    loadingDescription: 'Açıklama yükleniyor…',
    deepZoom: '🔍 Derin yakınlaştır',
  },

  translate: {
    translate: 'Türkçeye çevir',
    translating: 'Çevriliyor…',
    showOriginal: 'Orijinali göster (EN)',
    showTranslation: 'Türkçe çeviriyi göster',
    machine: 'Makine çevirisi',
  },

  zoom: {
    label: (title: string) => `${title} — yakınlaştırma`,
    zoomIn: 'Yakınlaştır',
    zoomOut: 'Uzaklaştır',
    fit: 'Sığdır',
    close: 'Kapat (Esc)',
    hint: 'Fare tekerleği veya iki parmakla yakınlaştır, sürükleyerek gez.',
    failed: 'Görsel yakınlaştırma için açılamadı.',
  },

  sky: {
    open: '🔭 Gökyüzünde nerede?',
    label: (title: string) => `${title} — gökyüzündeki yeri`,
    title: 'Gökyüzündeki yeri',
    fieldOfView: 'görüş alanı',
    note: 'Arka plan: yer tabanlı DSS taraması. Sarı çerçeve fotoğrafın kapladığı alan.',
    showPhoto: 'Fotoğrafı göster',
    hidePhoto: 'Fotoğrafı gizle',
    recenter: 'Ortala',
    failed: 'Gök haritası yüklenemedi.',
  },

  compare: {
    hint: 'Çizgiyi sürükle: solda **Hubble** (görünür ışık), sağda **Webb** (kızılötesi).',
    images: 'Görseller:',
    and: 've',
    listLabel: 'Karşılaştırma çiftleri',
    slider: (before: string, after: string) => `${before} ile ${after} arasında kaydır`,
  },

  offline: {
    title: 'Çevrimdışısın.',
    body: 'Favorilerin ve daha önce baktığın görseller açılabilir; yeni arama için internet gerekiyor.',
    goFavorites: '★ Favorilere git',
  },

  update: {
    available: 'Sitenin yeni sürümü hazır.',
    offlineReady: 'Site artık çevrimdışı da açılabilir.',
    reload: 'Yenile',
  },

  footer: {
    images: 'Görseller:',
    and: 've',
    esaImages: 'ESA görselleri',
    translations: 'Çeviriler MyMemory makine çevirisidir.',
    disclaimer: 'Bu site NASA veya ESA ile bağlantılı değildir.',
  },

  error: (e: ErrorInfo): string => {
    switch (e.code) {
      case 'search':
        return `${e.source ? `${e.source} araması` : 'Arama'} başarısız oldu${http(e)}`
      case 'details':
        return `Detaylar alınamadı${http(e)}`
      case 'notFound':
        return 'Görsel bulunamadı'
      case 'fetchItem':
        return `Görsel alınamadı${http(e)}`
      case 'apodRateLimit':
        return 'NASA APOD istek sınırı doldu (ücretsiz DEMO_KEY saatlik sınırı). Biraz sonra tekrar dene.'
      case 'apodNoImage':
        return 'Bu tarih için APOD fotoğrafı bulunamadı.'
      case 'apod':
        return `APOD alınamadı${http(e)}`
      case 'translateQuota':
        return 'Günlük ücretsiz çeviri kotası doldu. Yarın tekrar deneyebilirsin.'
      case 'translateDown':
        return 'Çeviri servisi şu an yanıt vermiyor.'
      case 'network':
        return 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.'
    }
  },
}

export type Messages = typeof tr
