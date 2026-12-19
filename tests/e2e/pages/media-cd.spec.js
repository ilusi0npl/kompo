import { test, expect } from '@playwright/test'
import { navigateToPage } from '../helpers/test-helpers.js'

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/'
const TITLE = 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka'
const LINKS = [
  ['Amazon Music', 'ms-amzu-1'], ['Apple Music', 'ms-applepre-2'], ['Deezer', 'ms-deezer-3'],
  ['Spotify', 'ms-spotify-4'], ['TIDAL', 'ms-tid-5'], ['Amazon', 'ms-amazon-6'],
  ['Anghami', 'ms-anghami-7'], ['Pandora', 'ms-pandora-9'],
]
const ACTIONS_PL = ['Słuchaj', 'Pre-add', 'Słuchaj', 'Słuchaj', 'Słuchaj', 'Kup', 'Słuchaj', 'Słuchaj']
const ACTIONS_EN = ['Listen', 'Pre-Add', 'Listen', 'Listen', 'Listen', 'Shop', 'Listen', 'Listen']
const MEDIA_PAGES = ['/media', '/media/wideo', '/media/recenzje', '/media/cd']
const TAB_LABELS = ['CD', 'Zdjęcia', 'Wideo', 'Recenzje']

async function expectAlbumLinks(page, section) {
  const links = page.locator(`[data-section="${section}"] a[href^="${FUGA}"]`)
  await expect(links).toHaveCount(8)
  for (const [i, [service, slug]] of LINKS.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', FUGA + slug)
    const logo = links.nth(i).locator(`img[alt="${service}"]`)
    await expect(logo).toHaveCount(1)
    await expect.poll(() => logo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    await expect(links.nth(i)).toHaveAttribute('target', '_blank')
    await expect(links.nth(i)).toHaveAttribute('rel', /noopener/)
  }
}

test.describe('Media CD - Desktop', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1440, height: 900 }) })

  test('CD is the first of four tabs on every Media page', async ({ page }) => {
    for (const path of MEDIA_PAGES) {
      await navigateToPage(page, path)
      await expect(page.locator('#fixed-root .filter-tab')).toHaveText(TAB_LABELS)
    }
  })

  test('CD tab opens the album page with the CD tab active', async ({ page }) => {
    await navigateToPage(page, '/media')
    await page.locator('#fixed-root a[href="/media/cd"]').click()
    await expect(page).toHaveURL('/media/cd')
    await expect(page.locator('#fixed-root .filter-tab--active')).toHaveText('CD')
  })

  test('album page shows the title, the cover and all eight service links', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    await expect(page.locator('[data-section="media-cd"] h1')).toHaveText(TITLE)
    await expect(page.locator(`[data-section="media-cd"] img[alt="${TITLE}"]`)).toBeVisible()
    await expectAlbumLinks(page, 'media-cd')
    await expect(page.locator('[data-section="media-cd"] img[alt="Apple Music"]')).toHaveAttribute('src', /\/logo-applemusic\.svg$/)
  })

  test('each service link shows its action word in Polish and English', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    const links = page.locator(`[data-section="media-cd"] a[href^="${FUGA}"]`)
    await expect(links).toHaveText(ACTIONS_PL)
    await page.locator('button.language-toggle').first().click()
    await expect(links).toHaveText(ACTIONS_EN)
  })

  test('/media still opens Zdjęcia', async ({ page }) => {
    await navigateToPage(page, '/media')
    await expect(page.locator('#fixed-root .filter-tab--active')).toHaveText('Zdjęcia')
  })
})

test.describe('Media CD - Mobile', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }) })

  test('four tabs fit inside the viewport with CD first', async ({ page }) => {
    for (const path of MEDIA_PAGES) {
      await navigateToPage(page, path)
      const tabs = page.locator('#mobile-header-root .filter-tab')
      await expect(tabs).toHaveText(TAB_LABELS)
      const last = await tabs.last().boundingBox()
      expect(last.x + last.width).toBeLessThanOrEqual(390)
    }
  })

  test('album page lists the links and has no horizontal scroll', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    await expect(page.locator('[data-section="media-cd-mobile"] h1')).toHaveText(TITLE)
    await expectAlbumLinks(page, 'media-cd-mobile')
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390)
  })
})
