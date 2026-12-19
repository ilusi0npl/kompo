import { test, expect } from '@playwright/test'
import { navigateToPage } from '../helpers/test-helpers.js'

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/'
const TITLE = 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka'
const SLUG = 'ensemble-kompopolex-vol-1'
const ALBUM = '/media/cd/' + SLUG
const LINKS = [
  ['Amazon Music', 'ms-amzu-1'], ['Apple Music', 'ms-applepre-2'], ['Deezer', 'ms-deezer-3'],
  ['Spotify', 'ms-spotify-4'], ['TIDAL', 'ms-tid-5'], ['Amazon', 'ms-amazon-6'],
  ['Anghami', 'ms-anghami-7'], ['Pandora', 'ms-pandora-9'],
]
const ACTIONS_PL = ['Słuchaj', 'Pre-add', 'Słuchaj', 'Słuchaj', 'Słuchaj', 'Kup', 'Słuchaj', 'Słuchaj']
const ACTIONS_EN = ['Listen', 'Pre-Add', 'Listen', 'Listen', 'Listen', 'Shop', 'Listen', 'Listen']
const MEDIA_PAGES = ['/media', '/media/wideo', '/media/recenzje', '/media/cd', ALBUM]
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

async function expectNaturalRatio(img) {
  await expect.poll(() => img.evaluate(i => i.naturalWidth)).toBeGreaterThan(0)
  const diff = await img.evaluate(i => Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) / (i.naturalWidth / i.naturalHeight))
  expect(diff).toBeLessThan(0.01)
}

test.describe('Media CD - Desktop', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1440, height: 900 }) })

  test('CD is the first of four tabs on every Media page', async ({ page }) => {
    for (const path of MEDIA_PAGES) {
      await navigateToPage(page, path)
      await expect(page.locator('#fixed-root .filter-tab')).toHaveText(TAB_LABELS)
    }
  })

  test('CD tab opens the album list with the CD tab active', async ({ page }) => {
    await navigateToPage(page, '/media')
    await page.locator('#fixed-root a[href="/media/cd"]').click()
    await expect(page).toHaveURL('/media/cd')
    await expect(page.locator('#fixed-root .filter-tab--active')).toHaveText('CD')
    await expect(page.locator('a.cd-album-tile')).toBeVisible()
  })

  test('list shows one tile per album with its cover and title, and no service links', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    const tile = page.locator('[data-section="media-cd"] a.cd-album-tile')
    await expect(tile).toHaveCount(1)
    await expect(tile).toHaveAttribute('href', ALBUM)
    await expect(tile).toContainText(TITLE)
    await expectNaturalRatio(tile.locator('img'))
    await expect(tile.locator('img')).toHaveAttribute('alt', '')
    await expect(page.getByRole('link', { name: TITLE, exact: true })).toHaveCount(1)
    await expect(page.locator(`[data-section="media-cd"] a[href^="${FUGA}"]`)).toHaveCount(0)
  })

  test('clicking the tile opens the album page', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    await page.locator('a.cd-album-tile').click()
    await expect(page).toHaveURL(ALBUM)
    await expect(page.locator('[data-section="media-cd"] h1')).toHaveText(TITLE)
    await expectNaturalRatio(page.locator(`[data-section="media-cd"] img[alt="${TITLE}"]`))
    await expectAlbumLinks(page, 'media-cd')
    await expect(page.locator('[data-section="media-cd"] img[alt="Apple Music"]')).toHaveAttribute('src', /\/logo-applemusic\.svg$/)
  })

  test('each service link shows its action word in Polish and English', async ({ page }) => {
    await navigateToPage(page, ALBUM)
    const links = page.locator(`[data-section="media-cd"] a[href^="${FUGA}"]`)
    await expect(links).toHaveText(ACTIONS_PL)
    await page.locator('button.language-toggle').first().click()
    await expect(links).toHaveText(ACTIONS_EN)
    await expect(page).toHaveURL(ALBUM)
    await expect(page.locator('[data-section="media-cd"] h1')).toHaveText(TITLE)
  })

  test('unknown slug redirects to the list', async ({ page }) => {
    await page.goto('/media/cd/nie-ma-takiej-plyty')
    await expect(page).toHaveURL('/media/cd')
  })

  test('back link returns to the list', async ({ page }) => {
    await navigateToPage(page, ALBUM)
    await page.locator('[data-section="media-cd"] a[href="/media/cd"]').click()
    await expect(page).toHaveURL('/media/cd')
    await expect(page.locator('a.cd-album-tile')).toBeVisible()
  })

  test('opening an album starts at the top of the page', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.locator('a.cd-album-tile').click()
    await expect(page).toHaveURL(ALBUM)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('album without a description shows no description block', async ({ page }) => {
    await navigateToPage(page, ALBUM)
    await expect(page.locator('[data-section="media-cd"] h1')).toBeVisible()
    await expect(page.locator('.cd-album-description')).toHaveCount(0)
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

  test('list shows a tile with a natural-ratio cover, no service links and no horizontal scroll', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
    const tile = page.locator('[data-section="media-cd-mobile"] a.cd-album-tile')
    await expect(tile).toHaveCount(1)
    await expect(tile).toContainText(TITLE)
    await expectNaturalRatio(tile.locator('img'))
    await expect(tile.locator('img')).toHaveAttribute('alt', '')
    await expect(page.locator(`[data-section="media-cd-mobile"] a[href^="${FUGA}"]`)).toHaveCount(0)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390)
  })

  test('album page lists the links, keeps the cover ratio and has no horizontal scroll', async ({ page }) => {
    await navigateToPage(page, ALBUM)
    await expect(page.locator('[data-section="media-cd-mobile"] h1')).toHaveText(TITLE)
    await expectNaturalRatio(page.locator(`[data-section="media-cd-mobile"] img[alt="${TITLE}"]`))
    await expectAlbumLinks(page, 'media-cd-mobile')
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390)
  })

  test('back link returns to the list', async ({ page }) => {
    await navigateToPage(page, ALBUM)
    await page.locator('[data-section="media-cd-mobile"] a[href="/media/cd"]').click()
    await expect(page).toHaveURL('/media/cd')
    await expect(page.locator('a.cd-album-tile')).toBeVisible()
  })
})

test.describe('Local mode sends no CD album request', () => {
  test('/bio and /media/cd never query cdAlbum', async ({ page }) => {
    const urls = []
    page.on('request', (req) => urls.push(decodeURIComponent(req.url())))
    await navigateToPage(page, '/bio')
    await navigateToPage(page, '/media/cd')
    await expect(page.locator('a.cd-album-tile')).toBeVisible()
    expect(urls.filter((u) => u.includes('cdAlbum'))).toEqual([])
  })
})
