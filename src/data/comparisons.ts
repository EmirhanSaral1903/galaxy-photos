// Aynı gök cisminin Hubble (görünür ışık) ve Webb (kızılötesi) görüntüleri.
// ESA/Webb bu çiftleri aynı kare ve aynı piksel boyutunda yayınlıyor; bu yüzden üst üste
// konduklarında birebir hizalanıyorlar. Kimlikler esawebb.org/images/<id>/ sayfalarına karşılık gelir.
import type { Localized } from '../i18n/lang'

/** Webb ve Hubble'ın aynı gök cismini gösteren, piksel piksel hizalı iki görseli. */
export interface Comparison {
  id: string
  title: Localized
  note: Localized
  /** esawebb.org görsel kimlikleri. */
  webb: string
  hubble: string
  width: number
  height: number
}

export const COMPARISONS: Comparison[] = [
  {
    id: 'westerlund-2',
    title: { tr: 'Westerlund 2 yıldız kümesi', en: 'Westerlund 2 star cluster' },
    note: {
      tr: 'Webb, toz bulutlarının arkasındaki sönük cüce yıldızları ortaya çıkarıyor.',
      en: 'Webb reveals faint dwarf stars hidden behind the dust clouds.',
    },
    webb: 'potm2512a',
    hubble: 'potm2512b',
    width: 4125,
    height: 4175,
  },
  {
    id: 'sombrero',
    title: { tr: 'Sombrero Galaksisi', en: 'Sombrero Galaxy' },
    note: {
      tr: 'Hubble parlak merkezi gösterirken Webb (MIRI) galaksiyi saran toz halkasını öne çıkarıyor.',
      en: 'Hubble shows the bright core while Webb (MIRI) highlights the dusty ring around the galaxy.',
    },
    webb: 'weic2427a',
    hubble: 'weic2427d',
    width: 3898,
    height: 1303,
  },
  {
    id: 'ngc-602',
    title: { tr: 'NGC 602 yıldız kümesi', en: 'NGC 602 star cluster' },
    note: {
      tr: 'Küçük Macellan Bulutu’ndaki genç bir küme; Webb arka plandaki uzak galaksileri de yakalıyor.',
      en: 'A young cluster in the Small Magellanic Cloud; Webb also captures distant background galaxies.',
    },
    webb: 'weic2425c',
    hubble: 'weic2425b',
    width: 5863,
    height: 4734,
  },
  {
    id: 'ngc-346',
    title: { tr: 'NGC 346 yıldız oluşum bölgesi', en: 'NGC 346 star-forming region' },
    note: {
      tr: 'Webb, Hubble’ın göremediği soğuk gaz ve toz iplikçiklerini gösteriyor.',
      en: 'Webb shows cold filaments of gas and dust that Hubble cannot see.',
    },
    webb: 'weic2301d',
    hubble: 'weic2301c',
    width: 7387,
    height: 8777,
  },
  {
    id: 'kirmizi-orumcek',
    title: { tr: 'Kırmızı Örümcek Bulutsusu', en: 'Red Spider Nebula' },
    note: {
      tr: 'Ölmekte olan bir yıldızın püskürttüğü gaz katmanları iki farklı ışıkta.',
      en: 'Layers of gas thrown off by a dying star, in two kinds of light.',
    },
    webb: 'potm2510d',
    hubble: 'potm2510c',
    width: 3168,
    height: 1785,
  },
  {
    id: 'kedi-basi',
    title: { tr: 'Kedi Başı Bulutsusu', en: 'Cat\'s Head Nebula' },
    note: {
      tr: 'Hubble WFC3 ile Webb NIRCam görüntüsü aynı karede.',
      en: 'Hubble WFC3 and Webb NIRCam views in the same frame.',
    },
    webb: 'weic2622e',
    hubble: 'weic2622b',
    width: 3579,
    height: 5271,
  },
  {
    id: 'ngc-2566',
    title: { tr: 'NGC 2566 sarmal galaksisi', en: 'NGC 2566 spiral galaxy' },
    note: {
      tr: 'Webb, sarmal kolları boyunca yıldız oluşturan toz bölgelerini aydınlatıyor.',
      en: 'Webb lights up the star-forming dusty regions along the spiral arms.',
    },
    webb: 'potm2412a',
    hubble: 'potm2412c',
    width: 3995,
    height: 4387,
  },
  {
    id: 'ngc-3256',
    title: { tr: 'NGC 3256 çarpışan galaksiler', en: 'NGC 3256 colliding galaxies' },
    note: {
      tr: 'İki galaksinin birleşmesiyle tetiklenen yıldız patlamaları.',
      en: 'Bursts of star formation triggered by two merging galaxies.',
    },
    webb: 'potm2306a',
    hubble: 'potm2306b',
    width: 4206,
    height: 3528,
  },
  {
    id: 'ic-5332',
    title: { tr: 'IC 5332 sarmal galaksisi', en: 'IC 5332 spiral galaxy' },
    note: {
      tr: 'Hubble’da karanlık görünen toz şeritleri Webb’de parlak yapılara dönüşüyor.',
      en: 'Dust lanes that look dark to Hubble turn into bright structures for Webb.',
    },
    webb: 'potm2209c',
    hubble: 'potm2209b',
    width: 3038,
    height: 2995,
  },
  {
    id: 'derin-alan',
    title: { tr: 'Hubble eXtreme Deep Field', en: 'Hubble eXtreme Deep Field' },
    note: {
      tr: 'Evrenin en derin görüntülerinden biri; Webb daha uzak (daha eski) galaksileri ekliyor.',
      en: 'One of the deepest images of the universe; Webb adds even more distant (older) galaxies.',
    },
    webb: 'potm2507a',
    hubble: 'potm2507b',
    width: 2104,
    height: 1781,
  },
]

const CDN = 'https://cdn.esawebb.org/archives/images'
export const comparisonImage = (esaId: string, size = 'screen'): string => `${CDN}/${size}/${esaId}.jpg`
