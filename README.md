# ✦ Uzay Galerisi

[![Test ve yayın](https://github.com/EmirhanSaral1903/galaxy-photos/actions/workflows/deploy.yml/badge.svg)](https://github.com/EmirhanSaral1903/galaxy-photos/actions/workflows/deploy.yml)

**Canlı site:** https://emirhansaral1903.github.io/galaxy-photos/

NASA, ESA/Webb ve ESA/Hubble arşivlerindeki uzay fotoğraflarını arayıp büyük boyutta inceleyebileceğin, favorilerini kaydedebileceğin bir web uygulaması.

## Özellikler

- **Günün fotoğrafı:** NASA APOD. Servis yanıt vermezse arşivden öne çıkan bir görsel gösterilir.
- **Üç arşivde arama:** NASA Image and Video Library, ESA/Webb ve ESA/Hubble.
- **Teleskop filtreleri:** James Webb ve Hubble (ESA'nın seçilmiş bilim görselleri), Chandra, Spitzer ve Mars (NASA).
- **Galeri:** Masonry ızgara ve sonsuz kaydırma.
- **Lightbox:** Tam ekran görüntüleme, klavye kontrolü (← → Esc) ve orijinal çözünürlükte indirme.
- **Favoriler:** Tarayıcıda (localStorage) saklanır, hesap gerekmez.
- **Webb vs Hubble:** Aynı gök cisminin iki teleskoptaki hizalı görüntüleri arasında sürüklenebilir karşılaştırma kaydırıcısı (fare, dokunma ve klavye).
- **Türkçe çeviri:** Başlık ve açıklamalar tek tıkla Türkçeye çevrilir (MyMemory makine çevirisi, sonuçlar tarayıcıda önbelleğe alınır).
- **Paylaşılabilir bağlantılar:** Arama, arşiv, görünüm ve açık görsel adres çubuğunda tutulur; örn. `?kaynak=webb&gorsel=webb-weic2425a`. Geri/ileri tuşları çalışır.
- **Dayanıklı yükleme:** İskelet kartlar, yavaş arşivler için bilgi mesajı, hata durumunda "Tekrar dene" ve 10 dakikalık arama önbelleği.
- Mobil uyumlu, karanlık tema, klavye ve ekran okuyucu desteği.

## Kalite

Lighthouse (yerel üretim derlemesi, 13 Aralık 2026):

| | Performans | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|
| Mobil | 96 | 100 | 100 | 100 |
| Masaüstü | 99 | 100 | 100 | 100 |

- Hero görseli HTML'de önceden yüklenir ve APOD'u beklemez (mobil LCP 9,8 sn → 2,7 sn).
- Kartlarda görsel boyutu önceden ayrılır (CLS ≈ 0) ve `srcset` ile ekrana uygun boyut indirilir.
- Vitest ile birim testleri: ESA sayfa ayrıştırma, çeviri parçalama/önbellek, URL durumu ve arama önbelleği. GitHub Actions'ta lint ve testler geçmeden site yayınlanmaz.

## Teknolojiler

React 19 ve Vite. Backend yok; site tamamen statik. NASA'nın herkese açık API'lerini kullanıyor. ESA arşivlerinin JSON API'si olmadığı için arşiv sayfalarına gömülü görsel listesi okunuyor (siteler CORS'a izin veriyor). GitHub Actions ile GitHub Pages'e otomatik yayınlanıyor.

## Kurulum

```bash
npm install
cp .env.example .env   # isteğe bağlı: https://api.nasa.gov adresinden ücretsiz anahtar
npm run dev            # geliştirme sunucusu
npm test               # birim testleri
npm run build && npm run preview   # üretim derlemesini yerelde dene
```

## Proje yapısı

```
src/
  api/nasa.js            NASA API çağrıları ve veri normalizasyonu
  api/esa.js             ESA/Webb ve ESA/Hubble arşivleri (liste + detay sayfası)
  api/sources.js         Arşivleri tek bir arama arayüzünde birleştirir, kimlikle görsel getirir
  api/translate.js       MyMemory ile parçalı çeviri ve önbellek
  hooks/useImageSearch   Sayfalı arama, istek iptali
  hooks/useFavorites     localStorage ile favoriler
  hooks/useItemDetails   ESA görsellerinin açıklamasını lightbox açılınca yükler
  hooks/useUrlState      Sayfa durumunu adres çubuğuyla senkronize eder
  hooks/useSharedItem    Paylaşılan bağlantıdaki görseli kaynağından getirir
  hooks/useTranslation   Lightbox'taki çeviri düğmesinin durumu
  data/telescopes.js     Hazır filtre sorguları
  data/comparisons.js    Hizalı Webb/Hubble görsel çiftleri
  lib/urlState.js        Adres ↔ sayfa durumu dönüşümü (saf fonksiyonlar)
  components/            ApodHero, SearchBar, Gallery, Lightbox, CompareView, CompareSlider
  __tests__/             Vitest birim testleri ve örnek HTML dosyaları
```

## Görsel hakları

NASA görsellerinin çoğu kamu malıdır. ESA/Webb ve ESA/Hubble görselleri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır; her görselin kaynağı ve lisansı lightbox'ta gösterilir. Bu proje NASA veya ESA ile bağlantılı değildir.
