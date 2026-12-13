import { describe, expect, it } from 'vitest'
import { buildUrlQuery, parseUrlState } from '../lib/urlState'

describe('parseUrlState', () => {
  it('boş adreste ana sayfa durumunu döner', () => {
    expect(parseUrlState('')).toEqual({
      source: 'nasa',
      query: 'galaxy nebula',
      view: 'search',
      image: null,
      pair: null,
      date: null,
    })
  })

  it('arşiv, arama, görünüm ve görseli okur', () => {
    expect(parseUrlState('?kaynak=webb&q=nebula&gorsel=webb-weic2425a')).toMatchObject({
      source: 'webb',
      query: 'nebula',
      image: 'webb-weic2425a',
    })
    expect(parseUrlState('?gorunum=karsilastir&cift=sombrero')).toMatchObject({ view: 'compare', pair: 'sombrero' })
  })

  it('arama verilmemişse arşivin varsayılan sorgusunu kullanır', () => {
    expect(parseUrlState('?kaynak=hubble').query).toBe('')
  })

  it('bilinmeyen değerlerde güvenli varsayılana döner', () => {
    expect(parseUrlState('?kaynak=yok&gorunum=garip')).toMatchObject({ source: 'nasa', view: 'search' })
    // Nesnenin miras aldığı alanlar (constructor, toString…) geçerli arşiv sayılmamalı.
    expect(parseUrlState('?kaynak=constructor').source).toBe('nasa')
  })
})

describe('buildUrlQuery', () => {
  it('ana sayfa durumu için boş dize üretir', () => {
    expect(buildUrlQuery(parseUrlState(''))).toBe('')
  })

  it('karşılaştırma çiftini sadece karşılaştırma görünümünde yazar', () => {
    const base = parseUrlState('')
    expect(buildUrlQuery({ ...base, view: 'compare', pair: 'sombrero' })).toBe('?gorunum=karsilastir&cift=sombrero')
    expect(buildUrlQuery({ ...base, pair: 'sombrero' })).toBe('')
  })

  it.each([
    '?kaynak=webb',
    '?kaynak=webb&q=nebula&gorsel=webb-weic2425a',
    '?q=andromeda',
    '?gorunum=favoriler',
    '?kaynak=hubble&q=crab+nebula',
  ])('%s → ayrıştır → yaz aynı adresi verir', (search) => {
    expect(buildUrlQuery(parseUrlState(search))).toBe(search)
  })
})
