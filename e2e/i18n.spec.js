import { expect, test } from '@playwright/test'
import { mockApis } from './mocks'

// Tarayıcı dili İngilizce olan bir ziyaretçi.
test.use({ locale: 'en-US' })

test.beforeEach(async ({ page }) => {
  await mockApis(page)
})

test('İngilizce tarayıcıda arayüz İngilizce açılır, seçim kalıcıdır', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.hero__badge')).toHaveText('Featured image')
  await expect(page.locator('.results__count')).toHaveText('90 images found')
  await expect(page.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveTitle('Space Gallery · NASA and space telescope photos')

  // Türkçeye geç; yenileyince de Türkçe kalsın.
  await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'TR' }).click()
  await expect(page.locator('.results__count')).toHaveText('90 görsel bulundu')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page.getByRole('tab', { name: 'Hepsi' })).toBeVisible()
})

test('İngilizce arayüzde çeviri düğmesi yok; karşılaştırma ve hatalar İngilizce', async ({ page }) => {
  await page.goto('./?gorsel=webb-weic2425a')
  const dialog = page.locator('.lightbox')
  await expect(dialog).toContainText('This is the description of weic2425a.')
  await expect(dialog.getByRole('button', { name: '☆ Add to favorites' })).toBeVisible()
  await expect(dialog.getByRole('button', { name: /Translate/ })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Close' }).click()

  await page.getByRole('tab', { name: /Webb vs Hubble/ }).click()
  await expect(page.getByRole('heading', { name: 'Westerlund 2 star cluster' })).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Slide between Hubble and Webb' })).toBeVisible()

  // APOD hata mesajı da İngilizce (varsayılan sahte yanıt 503).
  await page.getByLabel('What was in space on your birthday?').fill('2003-05-14')
  await page.getByRole('button', { name: 'Show', exact: true }).click()
  await expect(page.locator('.hero__badge')).toHaveText('May 14, 2003 · photo unavailable')
  await expect(page.getByRole('alert')).toHaveText("Couldn't load APOD (HTTP 503)")
})
