import { describe, expect, it } from 'vitest'
import { detectLang } from '../i18n/lang'
import { en } from '../i18n/en'
import { tr } from '../i18n/tr'

describe('detectLang', () => {
  it('kullanıcının seçimi her zaman önce gelir', () => {
    expect(detectLang('en', ['tr-TR'])).toBe('en')
    expect(detectLang('tr', ['en-US'])).toBe('tr')
  })

  it('seçim yoksa tarayıcının ilk dili Türkçeyse Türkçe, değilse İngilizce', () => {
    expect(detectLang(null, ['tr-TR', 'en-US'])).toBe('tr')
    expect(detectLang(null, ['TR'])).toBe('tr')
    expect(detectLang(null, ['de-DE', 'tr-TR'])).toBe('en')
    expect(detectLang(null, [])).toBe('en')
  })

  it('bozuk kayıtlı değeri yok sayar', () => {
    expect(detectLang('fr', ['tr-TR'])).toBe('tr')
  })
})

describe('hata mesajları', () => {
  it('kodu ve HTTP durumunu her iki dilde cümleye çevirir', () => {
    const info = { code: 'search', source: 'ESA/Webb', status: 503 } as const
    expect(tr.error(info)).toBe('ESA/Webb araması başarısız oldu (HTTP 503)')
    expect(en.error(info)).toBe('ESA/Webb search failed (HTTP 503)')
    expect(en.error({ code: 'network' })).toMatch(/connect/)
  })
})
