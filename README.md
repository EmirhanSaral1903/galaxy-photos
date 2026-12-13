# ✦ Uzay Galerisi

[![Test ve yayın](https://github.com/EmirhanSaral1903/galaxy-photos/actions/workflows/deploy.yml/badge.svg)](https://github.com/EmirhanSaral1903/galaxy-photos/actions/workflows/deploy.yml)

**Canlı site:** https://emirhansaral1903.github.io/galaxy-photos/

![Uzay Galerisi](public/og-image.jpg)

NASA, ESA/Webb ve ESA/Hubble arşivlerindeki uzay fotoğraflarını arayıp büyük boyutta inceleyebileceğin, karşılaştırabileceğin ve favorilerini kaydedebileceğin bir web uygulaması. Arayüz Türkçe ve İngilizce.

*A web app to search, compare and deep-zoom NASA, ESA/Webb and ESA/Hubble space images. Available in English and Turkish, and works offline as an installable PWA.*

## Özellikler

- **Günün fotoğrafı:** NASA APOD. Servis yanıt vermezse arşivden öne çıkan bir görsel gösterilir.
- **Doğduğun gün uzay:** Tarih seçerek (ya da 🎲 rastgele gün) 1995'ten bugüne herhangi bir günün APOD fotoğrafı; `?tarih=2003-05-14` bağlantısıyla paylaşılabilir.
- **Üç arşivde arama:** NASA Image and Video Library, ESA/Webb ve ESA/Hubble.
- **Teleskop filtreleri:** James Webb ve Hubble (ESA'nın seçilmiş bilim görselleri), Chandra, Spitzer ve Mars (NASA).
- **Galeri:** Masonry ızgara ve sonsuz kaydırma.
- **Lightbox:** Tam ekran görüntüleme, klavye kontrolü (← → Esc) ve orijinal çözünürlükte indirme.
- **Derin yakınlaştırma:** OpenSeadragon ile ESA'nın döşemeli (Zoomify) görüntülerinde on binlerce piksellik görsellerde akıcı yakınlaşma; NASA görsellerinde orijinal dosya. Kütüphane sadece açıldığında indirilir.
- **Webb vs Hubble:** Aynı gök cisminin iki teleskoptaki hizalı görüntüleri arasında sürüklenebilir karşılaştırma kaydırıcısı (fare, dokunma ve klavye).
- **Favoriler:** Tarayıcıda (localStorage) saklanır, hesap gerekmez.
- **Çevrimdışı kullanım (PWA):** Ana ekrana eklenebilir. Site internetsiz açılır; favoriye eklenen görseller hemen indirilir ve bağlantı yokken de görüntülenebilir. Yeni sürüm yayınlanınca "Yenile" bildirimi çıkar.
- **İki dil:** Türkçe ve İngilizce arayüz. Tarayıcı dili Türkçe değilse İngilizce açılır, seçim hatırlanır.
- **Türkçe çeviri:** Türkçe arayüzde başlık ve açıklamalar tek tıkla Türkçeye çevrilir (MyMemory makine çevirisi, sonuçlar tarayıcıda önbelleğe alınır).
- **Paylaşılabilir bağlantılar:** Arama, arşiv, görünüm, tarih ve açık görsel adres çubuğunda tutulur; örn. `?kaynak=webb&gorsel=webb-weic2425a`. Geri/ileri tuşları çalışır.
- **Sosyal medya önizlemesi:** Open Graph/Twitter kartı; sekme başlığı açık görseli gösterir.
- **Dayanıklı yükleme:** İskelet kartlar, yavaş arşivler için bilgi mesajı, hata durumunda "Tekrar dene" ve 10 dakikalık arama önbelleği.
- Mobil uyumlu, karanlık tema, klavye ve ekran okuyucu desteği.

## Kalite

Lighthouse (yerel üretim derlemesi, 13 Aralık 2026):

| | Performans | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|
| Mobil | 94 | 100 | 96 | 100 |
| Masaüstü | 99 | 100 | 96 | 100 |

"En iyi uygulamalar"daki tek eksik, NASA'nın ücretsiz `DEMO_KEY` saatlik sınırı dolduğunda APOD isteğinin konsola düşürdüğü 429 hatası; kendi API anahtarıyla görülmez (bkz. Kurulum).

- Hero görseli HTML'de önceden yüklenir ve APOD'u beklemez (mobil LCP 9,8 sn → ~3 sn).
- Kartlarda görsel boyutu önceden ayrılır (CLS 0) ve `srcset` ile ekrana uygun boyut indirilir.
- **TypeScript (strict):** Tüm kaynaklar ortak bir `ImageItem` modeliyle tiplenir. İngilizce metinler Türkçeyle aynı şekle uymak zorunda olduğu için eksik bir çeviri derlemede yakalanır.
- **Birim testleri (Vitest):** ESA sayfa ayrıştırma, çeviri parçalama ve önbelleği, URL durumu, arama önbelleği, yakınlaştırma kaynağı, APOD tarihleri ve dil seçimi.
- **Uçtan uca testler (Playwright):** Masaüstü ve mobilde arama, sonsuz kaydırma, lightbox, favoriler, paylaşılan bağlantı ve çeviri, derin yakınlaştırma, karşılaştırma, APOD tarihi, hata ve tekrar deneme, dil değişimi, çevrimdışı açılış. Tüm dış servisler taklit edilir; testler internete ve NASA kotasına bağlı değildir.
- GitHub Actions'ta lint, tip kontrolü, birim ve uçtan uca testler geçmeden site yayınlanmaz.

## Teknolojiler

React 19, TypeScript ve Vite. Backend yok; site tamamen statik.
- **Veri kaynakları:** NASA'nın herkese açık API'leri. ESA arşivlerinin JSON API'si olmadığı için arşiv sayfalarına gömülü görsel listesi okunuyor (siteler CORS'a izin veriyor).
- **Kütüphaneler:** Derin yakınlaştırma için OpenSeadragon, service worker için vite-plugin-pwa (Workbox). Çok dillilik kütüphanesiz, küçük ve tipli bir katmanla yapıldı (`src/i18n`).
- **Yayın:** GitHub Actions ile GitHub Pages'e otomatik.

## Kurulum

```bash
npm install
cp .env.example .env   # isteğe bağlı: https://api.nasa.gov adresinden ücretsiz anahtar
npm run dev            # geliştirme sunucusu
npm test               # birim testleri
npm run typecheck      # TypeScript tip kontrolü
npx playwright install chromium && npm run e2e   # uçtan uca testler
npm run build && npm run preview   # üretim derlemesini yerelde dene (service worker dahil)
```

`npm run og-image` paylaşım kartını, `npm run icons` uygulama ikonlarını yeniden üretir. İkisi de yüklü bir Chrome ya da Edge ister.

## Proje yapısı

```
src/
  types.ts               Ortak veri tipleri (ImageItem, UrlState…)
  api/nasa.ts            NASA API çağrıları ve veri normalizasyonu
  api/esa.ts             ESA/Webb ve ESA/Hubble arşivleri (liste + detay sayfası)
  api/sources.ts         Arşivleri tek bir arama arayüzünde birleştirir, kimlikle görsel getirir
  api/translate.ts       MyMemory ile parçalı çeviri ve önbellek
  hooks/                 Arama, favoriler, adres durumu, paylaşılan görsel, çeviri, bağlantı durumu
  i18n/                  TR/EN metinleri, dil seçimi ve LanguageProvider
  lib/urlState.ts        Adres ↔ sayfa durumu dönüşümü (saf fonksiyonlar)
  lib/zoomSource.ts      Derin yakınlaştırmada döşeme mi tek görsel mi kullanılacağı
  lib/errors.ts          Kodlu hatalar (mesajı arayüz seçili dilde kurar)
  lib/offline.ts         Favori görsellerini çevrimdışı için önbelleğe alma
  data/                  Hazır filtreler ve hizalı Webb/Hubble çiftleri
  components/            ApodHero, SearchBar, Gallery, Lightbox, ZoomViewer, CompareView, UpdatePrompt…
  __tests__/             Vitest birim testleri ve örnek HTML dosyaları
e2e/                     Playwright testleri ve sahte API yanıtları
scripts/                 Paylaşım kartı ve ikon üretimi
```

## Görsel hakları

NASA görsellerinin çoğu kamu malıdır. ESA/Webb ve ESA/Hubble görselleri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır; her görselin kaynağı ve lisansı lightbox'ta gösterilir. Bu proje NASA veya ESA ile bağlantılı değildir.
