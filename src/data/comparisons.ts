// Aynı gök cisminin Hubble (görünür ışık) ve Webb (kızılötesi) görüntüleri.
// ESA/Webb bu çiftleri aynı kare ve aynı piksel boyutunda yayınlıyor; bu yüzden üst üste
// konduklarında birebir hizalanıyorlar. Kimlikler esawebb.org/images/<id>/ sayfalarına karşılık gelir.
/** Webb ve Hubble'ın aynı gök cismini gösteren, piksel piksel hizalı iki görseli. */
export interface Comparison {
  id: string
  title: string
  note: string
  /** esawebb.org görsel kimlikleri. */
  webb: string
  hubble: string
  width: number
  height: number
}

export const COMPARISONS: Comparison[] = [
  {
    id: 'westerlund-2',
    title: 'Westerlund 2 yıldız kümesi',
    note: 'Webb, toz bulutlarının arkasındaki sönük cüce yıldızları ortaya çıkarıyor.',
    webb: 'potm2512a',
    hubble: 'potm2512b',
    width: 4125,
    height: 4175,
  },
  {
    id: 'sombrero',
    title: 'Sombrero Galaksisi',
    note: 'Hubble parlak merkezi gösterirken Webb (MIRI) galaksiyi saran toz halkasını öne çıkarıyor.',
    webb: 'weic2427a',
    hubble: 'weic2427d',
    width: 3898,
    height: 1303,
  },
  {
    id: 'ngc-602',
    title: 'NGC 602 yıldız kümesi',
    note: 'Küçük Macellan Bulutu’ndaki genç bir küme; Webb arka plandaki uzak galaksileri de yakalıyor.',
    webb: 'weic2425c',
    hubble: 'weic2425b',
    width: 5863,
    height: 4734,
  },
  {
    id: 'ngc-346',
    title: 'NGC 346 yıldız oluşum bölgesi',
    note: 'Webb, Hubble’ın göremediği soğuk gaz ve toz iplikçiklerini gösteriyor.',
    webb: 'weic2301d',
    hubble: 'weic2301c',
    width: 7387,
    height: 8777,
  },
  {
    id: 'kirmizi-orumcek',
    title: 'Kırmızı Örümcek Bulutsusu',
    note: 'Ölmekte olan bir yıldızın püskürttüğü gaz katmanları iki farklı ışıkta.',
    webb: 'potm2510d',
    hubble: 'potm2510c',
    width: 3168,
    height: 1785,
  },
  {
    id: 'kedi-basi',
    title: 'Kedi Başı Bulutsusu',
    note: 'Hubble WFC3 ile Webb NIRCam görüntüsü aynı karede.',
    webb: 'weic2622e',
    hubble: 'weic2622b',
    width: 3579,
    height: 5271,
  },
  {
    id: 'ngc-2566',
    title: 'NGC 2566 sarmal galaksisi',
    note: 'Webb, sarmal kolları boyunca yıldız oluşturan toz bölgelerini aydınlatıyor.',
    webb: 'potm2412a',
    hubble: 'potm2412c',
    width: 3995,
    height: 4387,
  },
  {
    id: 'ngc-3256',
    title: 'NGC 3256 çarpışan galaksiler',
    note: 'İki galaksinin birleşmesiyle tetiklenen yıldız patlamaları.',
    webb: 'potm2306a',
    hubble: 'potm2306b',
    width: 4206,
    height: 3528,
  },
  {
    id: 'ic-5332',
    title: 'IC 5332 sarmal galaksisi',
    note: 'Hubble’da karanlık görünen toz şeritleri Webb’de parlak yapılara dönüşüyor.',
    webb: 'potm2209c',
    hubble: 'potm2209b',
    width: 3038,
    height: 2995,
  },
  {
    id: 'derin-alan',
    title: 'Hubble eXtreme Deep Field',
    note: 'Evrenin en derin görüntülerinden biri; Webb daha uzak (daha eski) galaksileri ekliyor.',
    webb: 'potm2507a',
    hubble: 'potm2507b',
    width: 2104,
    height: 1781,
  },
]

const CDN = 'https://cdn.esawebb.org/archives/images'
export const comparisonImage = (esaId: string, size = 'screen'): string => `${CDN}/${size}/${esaId}.jpg`
