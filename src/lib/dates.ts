import { APOD_FIRST_DATE } from './urlState'

export const todayIso = (): string => new Date().toISOString().slice(0, 10)

/** "2003-05-14" → "14 Mayıs 2003" (tr-TR) / "May 14, 2003" (en-US) */
export const formatDate = (iso: string, locale: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

/** APOD arşivinin ilk günü ile dün arasında rastgele bir gün. */
export function randomApodDate(random: () => number = Math.random, now = Date.now()): string {
  const start = Date.parse(`${APOD_FIRST_DATE}T00:00:00Z`)
  const end = now - 24 * 60 * 60 * 1000
  return new Date(start + random() * (end - start)).toISOString().slice(0, 10)
}
