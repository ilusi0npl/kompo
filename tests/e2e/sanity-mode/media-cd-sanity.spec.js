import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const CONFIG_TITLE = 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka'
const COVER_URL = 'https://cdn.sanity.io/images/p/d/cover-100x100.png'
const RECORD = {
  _id: 'mock-1',
  slug: 'plyta-testowa',
  titlePl: 'Płyta testowa',
  titleEn: 'Test album',
  coverUrl: COVER_URL,
  descriptionPl: 'Akapit pierwszy.\n\nAkapit drugi.',
  descriptionEn: '',
  links: [{ service: 'spotify', url: 'https://example.com/spotify', action: 'listen' }],
}

const mockCd = (page, reply) => page.route(/sanity\.io\/.*\/data\/query/, route =>
  decodeURIComponent(route.request().url()).includes('cdAlbum') ? reply(route) : route.continue())

const json = (result) => (route) => route.fulfill({
  status: 200,
  contentType: 'application/json',
  headers: { 'access-control-allow-origin': '*' },
  body: JSON.stringify({ result }),
})

async function mockCover(page) {
  const body = readFileSync('public/assets/media-cd/cover.jpg')
  await page.route(/cdn\.sanity\.io\/images\/p\/d\/cover/, route => route.fulfill({ status: 200, contentType: 'image/jpeg', body }))
}

test.describe('CD albums in Sanity mode', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1440, height: 900 }) })

  test('live data shows at least one album tile and the widget', async ({ page }) => {
    await page.goto('/media/cd')
    await expect.poll(() => page.locator('a.cd-album-tile').count()).toBeGreaterThanOrEqual(1)
    await page.goto('/kontakt')
    await expect(page.locator('button.album-widget__toggle')).toBeVisible()
  })

  test('empty result shows the config album', async ({ page }) => {
    await mockCd(page, json([]))
    await page.goto('/media/cd')
    await expect(page.locator('a.cd-album-tile')).toContainText(CONFIG_TITLE)
    await page.goto('/kontakt')
    await expect(page.locator('button.album-widget__toggle')).toBeVisible()
  })

  test('failed request shows the config album', async ({ page }) => {
    await mockCd(page, (route) => route.abort())
    await page.goto('/media/cd')
    await expect(page.locator('a.cd-album-tile')).toContainText(CONFIG_TITLE)
    await page.goto('/kontakt')
    await expect(page.locator('button.album-widget__toggle')).toBeVisible()
  })

  test('published record replaces the config album', async ({ page }) => {
    await mockCd(page, json([RECORD]))
    await mockCover(page)
    await page.goto('/media/cd')
    const tile = page.locator('a.cd-album-tile')
    await expect(tile).toHaveCount(1)
    await expect(tile).toContainText('Płyta testowa')
    await expect(tile.locator('img')).toHaveAttribute('src', /w=1200/)
    await tile.click()
    await expect(page.locator('.cd-album-description p')).toHaveCount(2)
    await expect(page.locator('[data-section="media-cd"] a[href="https://example.com/spotify"]')).toHaveCount(1)
  })

  test('two links of the same service render without duplicate-key warnings', async ({ page }) => {
    const messages = []
    page.on('console', (msg) => messages.push(msg.text()))
    const links = [
      { service: 'spotify', url: 'https://example.com/spotify-listen', action: 'listen' },
      { service: 'spotify', url: 'https://example.com/spotify-preadd', action: 'preAdd' },
    ]
    await mockCd(page, json([{ ...RECORD, links }]))
    await mockCover(page)
    await page.goto('/media/cd/plyta-testowa')
    await expect(page.locator('[data-section="media-cd"] a[href^="https://example.com/spotify-"]')).toHaveCount(2)
    await page.goto('/kontakt')
    await page.locator('button.album-widget__toggle').click()
    await expect(page.locator('.album-widget a[href^="https://example.com/spotify-"]')).toHaveCount(2)
    expect(messages.filter((m) => m.includes('same key'))).toEqual([])
  })

  test('direct visit to an album waits for the data', async ({ page }) => {
    await mockCd(page, json([RECORD]))
    await mockCover(page)
    await page.goto('/media/cd/plyta-testowa')
    await expect(page.locator('[data-section="media-cd"] h1')).toHaveText('Płyta testowa')
    await expect(page).toHaveURL('/media/cd/plyta-testowa')
  })
})
