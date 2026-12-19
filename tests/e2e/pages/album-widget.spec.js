import { test, expect } from '@playwright/test'
import { navigateToPage } from '../helpers/test-helpers.js'

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/'
const SLUGS = ['ms-amzu-1', 'ms-applepre-2', 'ms-deezer-3', 'ms-spotify-4', 'ms-tid-5', 'ms-amazon-6', 'ms-anghami-7', 'ms-pandora-9']
const SERVICES = ['Amazon Music', 'Apple Music', 'Deezer', 'Spotify', 'TIDAL', 'Amazon', 'Anghami', 'Pandora']
const ACTIONS_PL = ['Słuchaj', 'Pre-add', 'Słuchaj', 'Słuchaj', 'Słuchaj', 'Kup', 'Słuchaj', 'Słuchaj']
const ACTIONS_EN = ['Listen', 'Pre-Add', 'Listen', 'Listen', 'Listen', 'Shop', 'Listen', 'Listen']
const toggle = (page) => page.locator('button.album-widget__toggle')
const panel = (page) => page.locator('#album-widget-panel')
const NAV_LINKS = 'nav a[href="/bio"], nav a[href="/media"], nav a[href="/kalendarz"], nav a[href="/repertuar"], nav a[href="/fundacja"], nav a[href="/kontakt"]'

async function maxRight(locator) {
  const rights = await locator.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => r.right))
  expect(rights.length).toBeGreaterThan(0)
  return Math.max(...rights)
}

test.describe('Album widget - Desktop', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1440, height: 900 }) })

  test('starts collapsed on every page', async ({ page }) => {
    for (const path of ['/', '/bio', '/kalendarz', '/repertuar', '/fundacja', '/kontakt', '/media', '/wydarzenie/1']) {
      await navigateToPage(page, path)
      await expect(toggle(page)).toBeVisible()
      await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
      await expect(panel(page)).toBeHidden()
    }
  })

  test('opens with the tab, closes with the close button and with Escape', async ({ page }) => {
    await navigateToPage(page, '/kalendarz')
    await toggle(page).click()
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true')
    await expect(panel(page)).toBeVisible()
    await page.locator('button.album-widget__close').click()
    await expect(panel(page)).toBeHidden()
    await toggle(page).click()
    await page.keyboard.press('Escape')
    await expect(panel(page)).toBeHidden()
    await expect(toggle(page)).toBeFocused()
  })

  test('panel links open the eight Fuga redirects in a new tab', async ({ page }) => {
    await navigateToPage(page, '/bio')
    await toggle(page).click()
    const title = 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka'
    await expect(panel(page)).toContainText(title)
    await expect(panel(page).locator(`img[alt="${title}"]`)).toBeVisible()
    const links = page.locator('a.album-widget__link')
    await expect(links).toHaveCount(8)
    expect(await links.evaluateAll((els) => els.map((a) => a.href))).toEqual(SLUGS.map((s) => FUGA + s))
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', /noopener/)
    }
  })

  test('each panel link shows its loaded service logo, in order', async ({ page }) => {
    await navigateToPage(page, '/bio')
    await toggle(page).click()
    const links = page.locator('a.album-widget__link')
    for (const [i, service] of SERVICES.entries()) {
      const logo = links.nth(i).locator(`img[alt="${service}"]`)
      await expect(logo).toHaveCount(1)
      await expect.poll(() => logo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    }
    await expect(page.locator('a.album-widget__link img[alt="Apple Music"]')).toHaveAttribute('src', /\/logo-applemusic\.svg$/)
  })

  test('each panel link shows its action word in Polish and English', async ({ page }) => {
    await navigateToPage(page, '/bio')
    await toggle(page).click()
    const links = page.locator('a.album-widget__link')
    await expect(links).toHaveText(ACTIONS_PL)
    await page.locator('button.language-toggle').first().click()
    await expect(links).toHaveText(ACTIONS_EN)
  })

  test('collapsed tab stays right of the side navigation in PL and EN', async ({ page }) => {
    for (const path of ['/', '/kalendarz', '/fundacja']) {
      await navigateToPage(page, path)
      for (let lang = 0; lang < 2; lang++) {
        const box = await toggle(page).boundingBox()
        expect(box.x).toBeGreaterThanOrEqual(1380)
        expect(box.x).toBeGreaterThanOrEqual(await maxRight(page.locator(NAV_LINKS)))
        if (lang === 0) await page.locator('button.language-toggle').first().click()
      }
    }
  })

  test('open state survives a page load in the same session', async ({ page }) => {
    await navigateToPage(page, '/bio')
    await toggle(page).click()
    await navigateToPage(page, '/kontakt')
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true')
    await expect(panel(page)).toBeVisible()
  })

  test('still works when the browser blocks sessionStorage', async ({ page }) => {
    await page.addInitScript(() => {
      const blocked = () => { throw new Error('blocked') }
      Object.defineProperty(window, 'sessionStorage', { value: { getItem: blocked, setItem: blocked } })
    })
    await navigateToPage(page, '/kalendarz')
    await expect(page.locator('section').first()).toBeVisible()
    await expect(toggle(page)).toBeVisible()
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
    await toggle(page).click()
    await expect(panel(page)).toBeVisible()
  })

  test('is not rendered on the CD list or an album page', async ({ page }) => {
    for (const path of ['/media/cd', '/media/cd/ensemble-kompopolex-vol-1']) {
      await navigateToPage(page, path)
      await expect(page.locator('.album-widget')).toHaveCount(0)
    }
  })

  test('panel title opens the album page', async ({ page }) => {
    await navigateToPage(page, '/bio')
    await toggle(page).click()
    const title = page.locator('a.album-widget__title')
    await expect(title).toHaveAttribute('href', '/media/cd/ensemble-kompopolex-vol-1')
    await expect(title).toHaveText('ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka')
    await title.click()
    await expect(page).toHaveURL('/media/cd/ensemble-kompopolex-vol-1')
    await expect(page.locator('.album-widget')).toHaveCount(0)
  })

  test('Escape in the photo gallery closes the widget and stays on the gallery', async ({ page }) => {
    await navigateToPage(page, '/media/galeria/1')
    await toggle(page).click()
    await page.keyboard.press('Escape')
    await expect(panel(page)).toBeHidden()
    await expect(page).toHaveURL('/media/galeria/1')
  })

  test('stays visible in high contrast without stacked filters inside', async ({ page }) => {
    await navigateToPage(page, '/kalendarz')
    await page.locator('.contrast-toggle-btn').first().click()
    await expect(page.locator('body')).toHaveClass(/high-contrast/)
    await expect(toggle(page)).toBeVisible()
    await toggle(page).click()
    await expect(panel(page)).toBeVisible()
    expect(await page.locator('a.album-widget__link').first().evaluate((el) => getComputedStyle(el).filter)).toBe('none')
  })
})

test.describe('Album widget - Mobile', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }) })

  test('collapsed tab sits on the right edge clear of the MENU button', async ({ page }) => {
    for (const path of ['/media', '/media/recenzje']) {
      await navigateToPage(page, path)
      const tab = await toggle(page).boundingBox()
      const menu = await page.locator('.mobile-menu-btn').first().boundingBox()
      expect(Math.round(tab.x + tab.width)).toBeLessThanOrEqual(390)
      expect(tab.x).toBeGreaterThanOrEqual(350)
      expect(tab.y >= menu.y + menu.height || tab.y + tab.height <= menu.y).toBe(true)
    }
  })

  test('open panel fits the screen without horizontal scroll', async ({ page }) => {
    await navigateToPage(page, '/kalendarz')
    await toggle(page).click()
    const box = await panel(page).boundingBox()
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(390)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390)
  })

  test('open mobile menu paints above the widget', async ({ page }) => {
    await navigateToPage(page, '/media')
    const tab = await toggle(page).boundingBox()
    await page.locator('.mobile-menu-btn').first().click()
    await expect(page.locator('[role="dialog"]')).toBeVisible()
    const coveredByMenu = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[role="dialog"]'),
      [tab.x + tab.width / 2, tab.y + tab.height / 2])
    expect(coveredByMenu).toBe(true)
  })
})
