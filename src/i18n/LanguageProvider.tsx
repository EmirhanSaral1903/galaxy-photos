import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { formatDate } from '../lib/dates'
import { I18nContext, type I18n } from './context'
import { en } from './en'
import { detectLang, LANG_STORAGE_KEY, type Lang } from './lang'
import { tr } from './tr'

const MESSAGES = { tr, en }

function readStoredLang(): string | null {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY)
  } catch {
    return null
  }
}

/** Seçili dili tutar, tarayıcıda hatırlar ve <html lang> özniteliğini günceller. */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectLang(readStoredLang(), navigator.languages ?? []))

  useEffect(() => {
    // Ekran okuyucular ve tarayıcı çevirisi doğru dili bilsin.
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      /* Depolama kapalıysa seçim sadece bu oturumda geçerli olur. */
    }
  }, [])

  const value = useMemo<I18n>(() => {
    const t = MESSAGES[lang]
    const numberFormat = new Intl.NumberFormat(t.locale)
    return {
      lang,
      t,
      setLang,
      formatDate: (iso) => formatDate(iso, t.locale),
      formatNumber: (n) => numberFormat.format(n),
    }
  }, [lang, setLang])

  return <I18nContext value={value}>{children}</I18nContext>
}
