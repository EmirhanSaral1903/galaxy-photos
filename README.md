# ✦ Uzay Galerisi

NASA ve uzay teleskoplarının fotoğraflarını arayıp büyük boyutta inceleyebileceğin, favorilerini kaydedebileceğin bir web uygulaması.

## Özellikler

- **Günün fotoğrafı:** NASA APOD. Servis yanıt vermezse arşivden öne çıkan bir görsel gösterilir.
- **Arama:** NASA Image and Video Library üzerinde arama yapılır.
- **Teleskop filtreleri:** James Webb, Hubble, Chandra, Spitzer ve Mars.
- **Galeri:** Masonry ızgara ve sonsuz kaydırma.
- **Lightbox:** Tam ekran görüntüleme, klavye kontrolü (← → Esc) ve orijinal çözünürlükte indirme.
- **Favoriler:** Tarayıcıda (localStorage) saklanır, hesap gerekmez.
- Mobil uyumlu, karanlık tema.

## Teknolojiler

React 19 ve Vite. Backend yok; site tamamen statik ve NASA'nın herkese açık API'lerini kullanıyor.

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
  hooks/useImageSearch   Sayfalı arama, istek iptali
  hooks/useFavorites     localStorage ile favoriler
  data/telescopes.js     Hazır filtre sorguları
  components/            ApodHero, SearchBar, Gallery, Lightbox
```

## Görsel hakları

NASA görsellerinin çoğu kamu malıdır. Her görselin kaynağı lightbox'ta gösterilir. Bu proje NASA ile bağlantılı değildir.
