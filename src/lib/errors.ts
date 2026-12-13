// `catch (err)` içindeki değer TypeScript'te `unknown`; bu yardımcılar onu güvenle okur.

/** fetch iptal edildiğinde (AbortController) fırlatılan hata mı? Kullanıcıya gösterilmez. */
export const isAbortError = (err: unknown): boolean => err instanceof Error && err.name === 'AbortError'

export const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err))
