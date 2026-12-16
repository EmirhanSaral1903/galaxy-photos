import { expect, test } from '@playwright/test'
import { mockApis, nasaSearch } from './mocks'

test.beforeEach(async ({ page }) => {
  await mockApis(page)
})

test('ana sayfa: yedek hero ve NASA sonuçları görünür', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.hero__badge')).toHaveText('Öne çıkan görsel')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Cosmic Cliffs')
  await expect(page.locator('.card')).toHaveCount(30)
  await expect(page.locator('.results__count')).toHaveText('90 görsel bulundu')
})

test('sonsuz kaydırma sonraki sayfaları yükler ve sonda durur', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.card')).toHaveCount(30)
  for (const expected of [60, 90]) {
    await page.locator('.card').last().scrollIntoViewIfNeeded()
    await expect(page.locator('.card')).toHaveCount(expected)
  }
})

test('ESA/Webb arşivinde arama yapılır ve adres güncellenir', async ({ page }) => {
  await page.goto('./')
  await page.getByLabel('Arşiv').selectOption('webb')
  await page.getByLabel('Görsel ara').fill('nebula')
  await page.getByRole('button', { name: 'Ara', exact: true }).click()

  await expect(page).toHaveURL(/\?kaynak=webb&q=nebula$/)
  await expect(page.locator('.results__count')).toHaveText('120 görsel bulundu')
  await expect(page.locator('.card').first()).toContainText('ESA weic100a')
})

test('lightbox: açılır, ok tuşuyla gezinir, geri tuşuyla kapanır', async ({ page }) => {
  await page.goto('./')
  await page.locator('.card__open').first().click()

  const dialog = page.locator('.lightbox')
  await expect(dialog.locator('h2')).toHaveText('galaxy-p1- görsel 1')
  await expect(page).toHaveURL(/gorsel=galaxy-p1-1/)

  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('h2')).toHaveText('galaxy-p1- görsel 2')
  await expect(page).toHaveTitle('galaxy-p1- görsel 2 · Uzay Galerisi')

  await page.goBack()
  await expect(dialog).toBeHidden()
  await expect(page).not.toHaveURL(/gorsel=/)
})

test('favoriler sayfa yenilendikten sonra da durur', async ({ page }) => {
  await page.goto('./')
  await page.locator('.card').first().hover()
  await page.locator('.fav-btn').first().click()
  await page.reload()

  await page.getByRole('tab', { name: /Favoriler/ }).click()
  await expect(page).toHaveURL(/gorunum=favoriler/)
  await expect(page.locator('.card')).toHaveCount(1)
  await expect(page.locator('.card')).toContainText('galaxy-p1- görsel 1')
})

test('paylaşılan ESA bağlantısı detaylarıyla açılır ve Türkçeye çevrilir', async ({ page }) => {
  await page.goto('./?gorsel=webb-weic2425a')
  const dialog = page.locator('.lightbox')
  await expect(dialog.locator('h2')).toHaveText('ESA weic2425a')
  await expect(dialog).toContainText('ESA/Webb, NASA & CSA, Test Credit')
  await expect(dialog).toContainText('This is the description of weic2425a.')

  await dialog.getByRole('button', { name: 'Türkçeye çevir' }).click()
  await expect(dialog.locator('h2')).toHaveText('[TR] ESA weic2425a')
  await expect(dialog).toContainText('[TR] This is the description of weic2425a.')
  await dialog.getByRole('button', { name: 'Orijinali göster (EN)' }).click()
  await expect(dialog.locator('h2')).toHaveText('ESA weic2425a')
})

test('derin yakınlaştırma açılır ve Esc ile sadece o kapanır', async ({ page }) => {
  await page.goto('./?gorsel=webb-weic2425a')
  await page.getByRole('button', { name: /Derin yakınlaştır/ }).click()
  const zoom = page.getByRole('dialog', { name: /yakınlaştırma/ })
  await expect(zoom).toBeVisible()
  // İlki ana tuval (ikincisi sağ alttaki mini harita).
  await expect(zoom.locator('.openseadragon-canvas').first()).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(zoom).toBeHidden()
  await expect(page.locator('.lightbox')).toBeVisible()
})

test('Webb vs Hubble kaydırıcısı klavyeyle kontrol edilir', async ({ page }) => {
  await page.goto('./?gorunum=karsilastir&cift=sombrero')
  await expect(page.getByRole('heading', { name: 'Sombrero Galaksisi' })).toBeVisible()

  const slider = page.getByRole('slider', { name: /Hubble ile Webb/ })
  await slider.focus()
  await page.keyboard.press('Home')
  await expect(page.locator('.compare__img--top')).toHaveAttribute('style', /inset\(0px 100% 0px 0px\)/)

  await page.getByRole('button', { name: /NGC 346/ }).click()
  await expect(page).toHaveURL(/cift=ngc-346/)
  // Yeni çift seçilince kaydırıcı ortaya döner.
  await expect(slider).toHaveValue('50')
})

test('doğduğun gün: tarih seçilince o günün APOD fotoğrafı gelir', async ({ page }) => {
  await mockApis(page, {
    apod: (route, url) =>
      route.fulfill({
        json: {
          date: url.searchParams.get('date'),
          title: `APOD ${url.searchParams.get('date')}`,
          explanation: 'Test',
          media_type: 'image',
          url: 'https://images-assets.nasa.gov/image/x/x~medium.jpg',
        },
      }),
  })
  await page.goto('./')
  await page.getByLabel('Doğduğun gün uzayda ne vardı?').fill('2003-05-14')
  await page.getByRole('button', { name: 'Göster' }).click()

  await expect(page).toHaveURL(/tarih=2003-05-14/)
  await expect(page.locator('.hero__badge')).toHaveText('14 Mayıs 2003 tarihinin fotoğrafı')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('APOD 2003-05-14')
})

test('arama hatasında "Tekrar dene" çalışır', async ({ page }) => {
  let fail = true
  await mockApis(page, {
    nasaSearch: (route) =>
      fail ? route.fulfill({ status: 503, body: '' }) : route.fulfill({ json: nasaSearch('ok', 5, { hasNext: false, total: 5 }) }),
  })
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('NASA araması başarısız oldu (HTTP 503)')

  fail = false
  await page.getByRole('button', { name: 'Tekrar dene' }).click()
  await expect(page.locator('.card')).toHaveCount(5)
  await expect(page.getByRole('alert')).toBeHidden()
})

test('gökyüzünde nerede: ESA görselinin koordinatları gök haritasında açılır, Esc sadece haritayı kapatır', async ({ page }) => {
  await page.goto('./?kaynak=webb&q=&gorsel=webb-weic2425a')
  const dialog = page.locator('.lightbox')
  await expect(dialog).toContainText('This is the description of weic2425a.')
  await dialog.getByRole('button', { name: '🔭 Gökyüzünde nerede?' }).click()

  const sky = page.getByRole('dialog', { name: /gökyüzündeki yeri/ })
  await expect(sky).toContainText('RA 01h 29m 23.6s · Dec −73° 33′ 39.6″ · görüş alanı 4.4′ × 2.9′')
  // Aladin Lite (WebAssembly + WebGL2) çizim alanını kurar ve hata vermez.
  await expect(sky.locator('canvas.aladin-imageCanvas')).toBeAttached({ timeout: 15_000 })
  await expect(sky.locator('.zoom__error')).toHaveCount(0)
  await expect(sky.getByRole('link', { name: 'Aladin ↗' })).toHaveAttribute('href', /target=22\.34/)

  await page.keyboard.press('Escape')
  await expect(sky).toBeHidden()
  await expect(dialog).toBeVisible()
})

test('koordinatı olmayan (NASA) görselde gök haritası düğmesi yok', async ({ page }) => {
  await page.goto('./')
  await page.locator('.card__open').first().click()
  await expect(page.locator('.lightbox h2')).toHaveText('galaxy-p1- görsel 1')
  await expect(page.getByRole('button', { name: /Gökyüzünde nerede/ })).toHaveCount(0)
})
