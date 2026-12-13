// Arayüz dili seçimi (saf fonksiyonlar, test edilebilir).

export type Lang = 'tr' | 'en'
export const LANGS: Lang[] = ['tr', 'en']

/** Her dilde ayrı yazılan veri metinleri (ör. karşılaştırma başlıkları). */
export type Localized = Record<Lang, string>

export const LANG_STORAGE_KEY = 'uzay-galerisi:dil'

const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang)

/**
 * Kullanıcının daha önce seçtiği dil; yoksa tarayıcı dili Türkçeyse Türkçe, değilse İngilizce.
 * (Site Türkçe başladı ama yabancı ziyaretçiler — ör. portfolyoya bakan biri — İngilizce görsün.)
 */
export function detectLang(stored: string | null, browserLanguages: readonly string[]): Lang {
  if (isLang(stored)) return stored
  const first = browserLanguages[0]?.toLowerCase() ?? ''
  return first.startsWith('tr') ? 'tr' : 'en'
}
