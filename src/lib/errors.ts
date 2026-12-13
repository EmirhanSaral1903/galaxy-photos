// Hatalar metin yerine kodla taşınır; kullanıcıya gösterilecek cümle seçili dilde arayüzde kurulur
// (bkz. src/i18n). `catch (err)` içindeki değer TypeScript'te `unknown` olduğu için yardımcılar da burada.

export type ErrorCode =
  | 'search' // arama başarısız
  | 'details' // ESA detay sayfası alınamadı
  | 'notFound' // görsel yok
  | 'fetchItem' // görsel alınamadı
  | 'apodRateLimit' // NASA DEMO_KEY saatlik sınırı
  | 'apodNoImage' // o gün için APOD yok
  | 'apod' // APOD alınamadı
  | 'translateQuota' // MyMemory günlük kotası
  | 'translateDown' // çeviri servisi yanıt vermiyor
  | 'network' // bağlantı yok ya da beklenmeyen hata

/** Arayüzün hata mesajını kurmak için ihtiyaç duyduğu bilgiler. */
export interface ErrorInfo {
  code: ErrorCode
  /** HTTP durum kodu */
  status?: number
  /** Hatanın geldiği arşivin adı, örn. "ESA/Webb" */
  source?: string
}

export class AppError extends Error {
  readonly info: ErrorInfo

  constructor(code: ErrorCode, extra: Omit<ErrorInfo, 'code'> = {}) {
    // Geliştirici konsolunda okunabilir olsun diye mesaj İngilizce ve kısa.
    super([code, extra.source, extra.status && `HTTP ${extra.status}`].filter(Boolean).join(' · '))
    this.name = 'AppError'
    this.info = { code, ...extra }
  }
}

/** fetch iptal edildiğinde (AbortController) fırlatılan hata mı? Kullanıcıya gösterilmez. */
export const isAbortError = (err: unknown): boolean => err instanceof Error && err.name === 'AbortError'

/** Herhangi bir hatayı arayüzün gösterebileceği biçime çevirir; tanımadıklarımız ağ hatasıdır. */
export const toErrorInfo = (err: unknown): ErrorInfo => (err instanceof AppError ? err.info : { code: 'network' })
