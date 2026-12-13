import { createContext, useContext } from 'react'
import type { Lang } from './lang'
import type { Messages } from './tr'

export interface I18n {
  lang: Lang
  /** Seçili dildeki metinler. */
  t: Messages
  setLang: (lang: Lang) => void
  /** "2003-05-14" → "14 Mayıs 2003" / "May 14, 2003" */
  formatDate: (iso: string) => string
  formatNumber: (n: number) => string
}

export const I18nContext = createContext<I18n | null>(null)

/** Seçili dil ve metinler. Bileşen <LanguageProvider> içinde olmalı. */
export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n, <LanguageProvider> dışında kullanıldı')
  return value
}
