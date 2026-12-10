# ✦ Uzay Galerisi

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
- Mobil uyumlu, karanlık tema.

## Teknolojiler

React 19 ve Vite. Backend yok; site tamamen statik. NASA'nın herkese açık API'lerini kullanıyor. ESA arşivlerinin JSON API'si olmadığı için arşiv sayfalarına gömülü görsel listesi okunuyor (siteler CORS'a izin veriyor). GitHub Actions ile GitHub Pages'e otomatik yayınlanıyor.

## Kurulum

```bash
npm install
cp .env.example .env   # isteğe bağlı: https://api.nasa.gov adresinden ücretsiz anahtar
npm run dev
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
  components/            ApodHero, SearchBar, Gallery, Lightbox, CompareView, CompareSlider
```

## Görsel hakları

NASA görsellerinin çoğu kamu malıdır. ESA/Webb ve ESA/Hubble görselleri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır; her görselin kaynağı ve lisansı lightbox'ta gösterilir. Bu proje NASA veya ESA ile bağlantılı değildir.
