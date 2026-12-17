# ✦ Uzay Galerisi

[![Test ve yayın](https://github.com/EmirhanSaral1903/galaxy-photos/actions/workflows/deploy.yml/badge.svg)](https://github.com/EmirhanSaral1903/galaxy-photos/actions/workflows/deploy.yml)

**Canlı site:** https://emirhansaral1903.github.io/galaxy-photos/

![Uzay Galerisi demo: galeri, lightbox, gök haritası, Webb/Hubble karşılaştırması ve dil değişimi](docs/demo.gif)

NASA, ESA/Webb ve ESA/Hubble arşivlerindeki uzay fotoğraflarını arayıp büyük boyutta inceleyebileceğin, karşılaştırabileceğin ve favorilerini kaydedebileceğin bir web uygulaması. Arayüz Türkçe ve İngilizce.

*A web app to search, compare and deep-zoom NASA, ESA/Webb and ESA/Hubble space images, and to see where each one sits in the sky. Available in English and Turkish, and works offline as an installable PWA.*

## Özellikler

- **Günün fotoğrafı:** NASA APOD. Servis yanıt vermezse arşivden öne çıkan bir görsel gösterilir.
- **Doğduğun gün uzay:** Tarih seçerek (ya da 🎲 rastgele gün) 1995'ten bugüne herhangi bir günün APOD fotoğrafı; `?tarih=2003-05-14` bağlantısıyla paylaşılabilir.
- **Üç arşivde arama:** NASA Image and Video Library, ESA/Webb ve ESA/Hubble.
- **Teleskop filtreleri:** James Webb ve Hubble (ESA'nın seçilmiş bilim görselleri), Chandra, Spitzer ve Mars (NASA).
- **Galeri:** Masonry ızgara ve sonsuz kaydırma.
- **Lightbox:** Tam ekran görüntüleme, klavye kontrolü (← → Esc) ve orijinal çözünürlükte indirme.
- **Derin yakınlaştırma:** OpenSeadragon ile ESA'nın döşemeli (Zoomify) görüntülerinde on binlerce piksellik görsellerde akıcı yakınlaşma; NASA görsellerinde orijinal dosya. Kütüphane sadece açıldığında indirilir.
- **Gökyüzünde nerede?:** Webb ve Hubble görsellerinin gökyüzündeki yeri, [Aladin Lite](https://aladin.cds.unistra.fr/) gök atlasında gösterilir. Fotoğrafın kendisi, JPEG içindeki AVM koordinat etiketleri sayesinde yer tabanlı DSS taramasının üstünde doğru yere ve açıya oturtulur; sarı çerçeve ESA sayfasındaki koordinat, görüş alanı ve yönelimden hesaplanır.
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
- **Birim testleri (Vitest):** ESA sayfa ayrıştırma, çeviri parçalama ve önbelleği, URL durumu, arama önbelleği, yakınlaştırma kaynağı, APOD tarihleri, dil seçimi ve gökyüzü koordinatları (RA/Dec dönüşümü, görselin kapladığı alanın köşeleri).
- **Uçtan uca testler (Playwright):** Masaüstü ve mobilde arama, sonsuz kaydırma, lightbox, favoriler, paylaşılan bağlantı ve çeviri, derin yakınlaştırma, gök haritası, karşılaştırma, APOD tarihi, hata ve tekrar deneme, dil değişimi, çevrimdışı açılış. Tüm dış servisler taklit edilir, geri kalan her dış istek engellenir; testler internete ve NASA kotasına bağlı değildir.
- GitHub Actions'ta lint, tip kontrolü, birim ve uçtan uca testler geçmeden site yayınlanmaz.

## Teknolojiler

React 19, TypeScript ve Vite. Backend yok; site tamamen statik.
- **Veri kaynakları:** NASA'nın herkese açık API'leri. ESA arşivlerinin JSON API'si olmadığı için arşiv sayfalarına gömülü görsel listesi okunuyor (siteler CORS'a izin veriyor).
- **Kütüphaneler:** Derin yakınlaştırma için OpenSeadragon, gök haritası için Aladin Lite (CDS, Strasbourg; LGPL), service worker için vite-plugin-pwa (Workbox). İkisi de büyük olduğu için sadece açıldıklarında indirilir. Çok dillilik kütüphanesiz, küçük ve tipli bir katmanla yapıldı (`src/i18n`).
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

`npm run og-image` paylaşım kartını, `npm run icons` uygulama ikonlarını yeniden üretir; ikisi de yüklü bir Chrome ya da Edge ister. `npm run demo-gif` README'deki demoyu, çalışan bir üretim derlemesi üzerinde (`npx vite preview --port 4175`) gerçek arşivlerle kaydeder.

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
  lib/sky.ts             Gökyüzü koordinatlarını okuma ve görselin gökyüzündeki çerçevesini hesaplama
  data/                  Hazır filtreler ve hizalı Webb/Hubble çiftleri
  components/            ApodHero, SearchBar, Gallery, Lightbox, ZoomViewer, SkyMap, CompareView, UpdatePrompt…
  __tests__/             Vitest birim testleri ve örnek HTML dosyaları
e2e/                     Playwright testleri ve sahte API yanıtları
scripts/                 Paylaşım kartı, ikon ve demo GIF üretimi
docs/                    README görselleri
```

## Neler öğrendim

Bu proje, öğrenmek için başladığım ve her adımda yeni bir sorunla karşılaştığım bir çalışma oldu. Öne çıkanlar:

- **API'si olmayan bir kaynaktan veri okumak.** ESA/Webb ve ESA/Hubble'ın JSON API'si yok. Arşiv sayfalarının içine gömülü `var images = [...]` listesini ve detay sayfasındaki tabloları ayrıştırıyorum. Sayfa yapısı değişirse kırılacağını bildiğim için ayrıştırıcıları gerçek sayfalardan alınmış örnek HTML'lerle test ettim.
- **CORS her yerde aynı değil.** NASA'nın görsel sunucusu CORS izni vermiyor. Bu tek bilgi üç ayrı yerde farklı çözüm gerektirdi:
  - Derin yakınlaştırmada WebGL yerine canvas çizici kullanmak.
  - Çevrimdışı önbellekte "opak" yanıtları kabul etmek.
  - Favori görsellerini `no-cors` ile önceden indirmek.
- **Hatayı ölçerek bulmak.**
  - Gök haritasındaki çerçeve fotoğrafla tam örtüşmüyordu. Ters işaretli ikinci bir çerçeveyi geçici olarak çizip hangisinin oturduğunu gözle karşılaştırınca ESA'nın "kuzey dikeyden X° sağda" ifadesini ters yorumladığım ortaya çıktı.
  - Testlerde kullandığım 1 piksellik sahte JPEG'in bozuk olduğunu da ancak görselin gerçekten çizildiğini kontrol eden bir test yazınca fark ettim.
- **Bir testin gerçekten bir şeyi kanıtladığından emin olmak.** Çevrimdışı favori testini yazdıktan sonra test ettiği kodu bilerek devre dışı bıraktım ve testin düştüğünü gördüm. Aksi hâlde test, kod olmadan da geçebilirdi.
- **Kullanıcının beklemesini yönetmek.** ESA arşivleri bazen 20–30 saniye sürüyor. İskelet kartlar, "arşiv yavaş" mesajı, istek iptali, "Tekrar dene" ve arama önbelleği bunun için eklendi.
- **Büyük kütüphaneleri sadece gerektiğinde yüklemek.** OpenSeadragon (~350 KB) ve Aladin Lite (~2,6 MB) ana sayfanın yüklenmesini hiç etkilemiyor; ancak ilgili pencere açılınca indiriliyorlar.
- **TypeScript'e sonradan geçmek.** 246 tip hatasını düzeltmek, `catch (err)` değerinin aslında `unknown` olduğu ve listelerde `undefined` dönebilen erişimler gibi gözden kaçmış birçok durumu görünür kıldı.

## Görsel hakları

NASA görsellerinin çoğu kamu malıdır. ESA/Webb ve ESA/Hubble görselleri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır; her görselin kaynağı ve lisansı lightbox'ta gösterilir. Bu proje NASA veya ESA ile bağlantılı değildir.

## Lisans

Kod [MIT](LICENSE) lisansıyla dağıtılır. Üçüncü taraf veri, görsel ve kütüphaneler kendi lisanslarına tabidir.
