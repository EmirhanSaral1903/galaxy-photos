import { expect, test } from '@playwright/test'
import { mockApis } from './mocks'

// Diğer testlerde service worker kapalı (bkz. playwright.config.js); burada açıyoruz.
test.use({ serviceWorkers: 'allow' })

test('PWA: kurulabilir, çevrimdışı açılır ve favoriler internetsiz görünür', async ({ context, page }) => {
  // Service worker'ın istekleri sayfa değil bağlam düzeyinde yakalanır.
  await mockApis(context)
  await page.goto('./')

  // Yüklenebilir uygulama bildirimi
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(manifestHref).toBeTruthy()
  const manifest = await (await page.request.get(new URL(manifestHref, page.url()).href)).json()
  expect(manifest.short_name).toBe('Uzay Galerisi')
  expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true)

  // Service worker kurulur ve kabuk önbelleğe alınır.
  await expect(page.getByRole('status').filter({ hasText: 'çevrimdışı da açılabilir' })).toBeVisible()

  // İlk ziyarette sayfayı henüz service worker yönetmiyor; yeniledikten sonra yönetir.
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)

  // Bir görseli favorilere ekle: lightbox'taki büyük sürümü de (galeride hiç yüklenmemişken)
  // arka planda önbelleğe alınır.
  await expect(page.locator('.card')).toHaveCount(30)
  const large = 'https://images-assets.nasa.gov/image/galaxy-p1-1/galaxy-p1-1~large.jpg'
  const isCached = () => page.evaluate(async (url) => Boolean(await caches.match(url)), large)
  expect(await isCached()).toBe(false)
  await page.locator('.card').first().hover()
  await page.locator('.fav-btn').first().click()
  await expect.poll(isCached).toBe(true)

  // İnternet kesilir, sayfa yeniden açılır.
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Çevrimdışısın.')).toBeVisible()
  await page.getByRole('button', { name: '★ Favorilere git' }).click()

  const card = page.locator('.card').first()
  await expect(card).toContainText('galaxy-p1- görsel 1')
  // Kart görseli önbellekten geldi: decode(), görsel inmemiş ya da bozuksa hata verir.
  // (naturalWidth'e bakamıyoruz: srcset'li 1 px'lik sahte görselde 0'a yuvarlanıyor.)
  await expect
    .poll(() => card.locator('img').evaluate((img) => img.decode().then(() => true, () => false)))
    .toBe(true)

  // Lightbox da internetsiz açılır.
  await card.locator('.card__open').click()
  await expect(page.locator('.lightbox img')).toHaveAttribute('src', large)
  await expect
    .poll(() => page.locator('.lightbox img').evaluate((img) => img.decode().then(() => true, () => false)))
    .toBe(true)

  await context.setOffline(false)
})
