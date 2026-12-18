# CD Widget and Media "CD" Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use sdd-builder to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Promote the album "ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka" with a "CD" tab in the Media section (first tab) and a floating slide-out widget with the album's service links on every page, desktop and mobile.

**Architecture:** Album data lives in one static config file (`src/pages/MediaCd/cd-config.js`) shared by a new page `/media/cd` and a new global component `AlbumWidget`. The page copies the Recenzje tab pattern (MediaFixedLayer with `activeTab`, ResponsiveWrapper, Desktop/Mobile components) minus everything Sanity. The widget mounts once in `App.jsx`, renders through `FixedPortal` into `#fixed-root`, computes its own scale, and keeps open/closed state in `sessionStorage`.

**Tech Stack:** React 18, React Router v7, Vite, Tailwind 4 + `src/index.css`, Playwright e2e (`--project=local`, port 5173, config data).

**Spec:** /home/ilusi0n/repo/kompo/docs/superpowers/specs/2026-12-18-cd-widget-and-media-tab-design.md

## Global Constraints

- No Sanity changes (schema, queries, data). Album data is static config in every environment.
- No new dependencies. No shared tab-list refactor.
- No commit without the user's approval (see open question in the handoff); never push, never `vercel`.
- TDD: each task writes its failing Playwright spec first and runs it red before implementation.
- Desktop (1440x900) and mobile (390x844) both verified in every task.
- Album title is a proper name, never translated: `ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka`.
- Links go to the Fuga redirect URLs, base `https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/`, in this order: Amazon Music `ms-amzu-1`, Apple Music `ms-applepre-2`, Deezer `ms-deezer-3`, Spotify `ms-spotify-4`, TIDAL `ms-tid-5`, Amazon `ms-amazon-6`, Anghami `ms-anghami-7`, Pandora `ms-pandora-9`.
- Every external link: `target="_blank" rel="noopener noreferrer"`.
- `/media` stays Zdjęcia. Tab order everywhere: CD, Zdjęcia, Wideo, Recenzje.
- Widget: never opens by itself; collapsed tab stays at x >= 1380 in the 1440 layout; open MobileMenu paints above it; not rendered on `/media/cd`; works in high contrast.
- Surgical edits only; do not reformat neighbouring code.

## Review Focus

1. Collapsed panel content is hidden from keyboard and screen readers (`visibility: hidden`), so Tab never lands on invisible links. Test: Task 2 "starts collapsed" asserts the panel is hidden.
2. English labels widen the right nav ("Foundation", "Repertoire" end near x 1373 at 18px mono); the collapsed tab must not overlap it in EN either. Test: Task 2 overlap test runs in PL and EN.
3. Escape on `/media/galeria/:id` already navigates to `/media` (window keydown in `DesktopMediaGaleria.jsx:74-93`); with the widget open, Escape must only close the widget. Test: Task 2 gallery Escape test.
4. Open state persists across page loads in the same tab (sessionStorage), and a fresh session starts collapsed. Test: Task 2 persistence test.
5. Mobile: the collapsed tab must not overlap the MENU button and the open panel must not cause horizontal scroll. Test: Task 2 mobile tests.

---

## Repo facts the builder relies on (verified)

- Desktop Media tabs: `TABS` in `/home/ilusi0n/repo/kompo/src/pages/Media/MediaFixedLayer.jsx:15-19`; hand-written copy in `/home/ilusi0n/repo/kompo/src/pages/MediaWideo/MediaWideoFixedLayer.jsx:148-201`.
- Mobile `navLinks`: `/home/ilusi0n/repo/kompo/src/pages/Media/MobileMedia.jsx:111-118`, `/home/ilusi0n/repo/kompo/src/pages/MediaWideo/MobileMediaWideo.jsx:113-120`, `/home/ilusi0n/repo/kompo/src/pages/MediaRecenzje/MobileMediaRecenzje.jsx:169-176` (each has `navLinksGap={40}` and `navLinksFontSize={20}` just above).
- Routes: `/home/ilusi0n/repo/kompo/src/App.jsx:37-41`; `BrowserRouter` wraps `<main>` at lines 30-52.
- Right margin check: every desktop FixedLayer (Bio, Kalendarz, Archiwalne, Repertuar, Specjalne, Fundacja, Kontakt, Wydarzenie, Media, MediaWideo) and the in-page navs of DesktopHomepage, DesktopWydarzenie2 and DesktopMediaGaleria place controls and nav at `left: 1265` (Homepage/Wydarzenie2 nav width 100). Nothing uses `left >= 1300` or `right`. The x 1380-1440 margin is free; DesktopBioEnsemble has no right nav.
- `MobileMenu` dialog: `position: fixed; right: 0; top: 0; z-index: 9999`, height 548 at 390 width, portalled into `#mobile-menu-root` (after `#fixed-root` in `index.html`), so it paints above `#fixed-root`.
- High-contrast rules in `/home/ilusi0n/repo/kompo/src/index.css:368-371` (`#fixed-root > *` and `> * *` get a filter) and `:517-520` (`.controls-container` precedent for `filter: none !important`).
- `useTranslation()` returns `{ t, language }`; keys are dotted strings (`t('common.tabs.cd')`).

---

### Task 1: Album config and Media "CD" tab

**Files:**
- Create: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/cd-config.js`
- Create: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/index.jsx`
- Create: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/DesktopMediaCd.jsx`
- Create: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/MobileMediaCd.jsx`
- Create: `/home/ilusi0n/repo/kompo/public/assets/media-cd/cover.<ext>` (downloaded)
- Modify: `/home/ilusi0n/repo/kompo/src/App.jsx:16,40` (import + route)
- Modify: `/home/ilusi0n/repo/kompo/src/pages/Media/MediaFixedLayer.jsx:15-19`
- Modify: `/home/ilusi0n/repo/kompo/src/pages/MediaWideo/MediaWideoFixedLayer.jsx:148-201`
- Modify: `/home/ilusi0n/repo/kompo/src/pages/Media/MobileMedia.jsx:112-118`
- Modify: `/home/ilusi0n/repo/kompo/src/pages/MediaWideo/MobileMediaWideo.jsx:115-120`
- Modify: `/home/ilusi0n/repo/kompo/src/pages/MediaRecenzje/MobileMediaRecenzje.jsx:170-176`
- Modify: `/home/ilusi0n/repo/kompo/src/translations/common.js` (`tabs.cd` PL and EN)
- Modify: `/home/ilusi0n/repo/kompo/src/translations/media.js` (`cd.listen` PL and EN)
- Test: `/home/ilusi0n/repo/kompo/tests/e2e/pages/media-cd.spec.js`

**Interfaces:**
- Consumes: nothing new.
- Produces:
  - `cd-config.js` named exports: `album: { title: string, cover: string, links: Array<{ service: string, url: string }> }`, and `BACKGROUND_COLOR = '#34B898'`, `LINE_COLOR = '#01936F'`, `TEXT_COLOR = '#131313'`, `ACTIVE_TAB_COLOR = '#761FE0'`.
  - Route `/media/cd`; page sections `data-section="media-cd"` (desktop) and `data-section="media-cd-mobile"` (mobile).
  - Translation keys `common.tabs.cd` (`'CD'` in PL and EN), `media.cd.listen` (PL `'Słuchaj'`, EN `'Listen'`).

- [ ] **Step 0: Record the baseline**

Run: `npx playwright test --project=local`
Expected: note the list of already-failing tests (if any) so later runs compare against it. Do not fix unrelated failures.

- [ ] **Step 1: Write the failing test `tests/e2e/pages/media-cd.spec.js`**

```js
import { test, expect } from '@playwright/test'
import { navigateToPage } from '../helpers/test-helpers.js'

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/'
const TITLE = 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka'
const LINKS = [
  ['Amazon Music', 'ms-amzu-1'], ['Apple Music', 'ms-applepre-2'], ['Deezer', 'ms-deezer-3'],
  ['Spotify', 'ms-spotify-4'], ['TIDAL', 'ms-tid-5'], ['Amazon', 'ms-amazon-6'],
  ['Anghami', 'ms-anghami-7'], ['Pandora', 'ms-pandora-9'],
]
const MEDIA_PAGES = ['/media', '/media/wideo', '/media/recenzje', '/media/cd']
const TAB_LABELS = ['CD', 'Zdjęcia', 'Wideo', 'Recenzje']

async function expectAlbumLinks(page, section) {
  const links = page.locator(`[data-section="${section}"] a[href^="${FUGA}"]`)
  await expect(links).toHaveCount(8)
  for (const [i, [service, slug]] of LINKS.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', FUGA + slug)
    await expect(links.nth(i)).toContainText(service)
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
```

- [ ] **Step 2: Run it red**

Run: `npx playwright test tests/e2e/pages/media-cd.spec.js --project=local`
Expected: FAIL (three tabs found, `/media/cd` has no `[data-section="media-cd"]`), except `/media still opens Zdjęcia`, which passes already (regression guard).

- [ ] **Step 3: Add the cover asset**

Download the Fuga banner (`https://static.found.ee/user/276178/res-4b4db80e-1696-46eb-9236-e699173dfa0d-f131f8b3-8300-4ff7-a626-ed2d40936243`) with `curl -sL -o <tmp file> '<url>'`, check its real type with `file`, and save it as `/home/ilusi0n/repo/kompo/public/assets/media-cd/cover.<jpg|png|webp>` with the matching extension (CLAUDE.md "Assets Handling"). This is a placeholder until Jacek sends a cover.

- [ ] **Step 4: Create `src/pages/MediaCd/cd-config.js`**

Exports as in Interfaces. `album.title` is the exact title above; `album.cover` is `/assets/media-cd/cover.<ext>`; `album.links` holds the 8 `{ service, url }` entries in the Global Constraints order, `url` = base + slug.

- [ ] **Step 5: Create the page**

- `index.jsx`: copy `/home/ilusi0n/repo/kompo/src/pages/Media/index.jsx`, render `MediaFixedLayer` with `activeTab="cd"` on desktop, `ResponsiveWrapper` with `DesktopMediaCd` / `MobileMediaCd`, `desktopHeight="auto"`, `mobileHeight="auto"`, colors from `cd-config.js`, `hideLines={!isMobile}`.
- `DesktopMediaCd.jsx`: `<section data-section="media-cd">` 1440 wide, `paddingLeft: 185`, `paddingTop: 276`, `zIndex: 60` (as `DesktopMediaRecenzje.jsx:135-145`). Row: cover `<img alt={album.title}>` 300x300 `objectFit: cover`; text column 520 wide (ends before x 1255) with `<h1>` = `album.title` (no `textTransform`, so the test text matches), a label `t('media.cd.listen')`, and a `<ul>` of `<a>` per link (service name as text, external attributes). `Footer` below with `marginTop: 80, marginBottom: 40`, width 520.
- `MobileMediaCd.jsx`: `<section data-section="media-cd-mobile">` 390 wide, mobile lines `[97, 195, 292]`, `MobileHeader` + `MobileHeaderSpacer` copied from `MobileMediaRecenzje.jsx:161-178` with the four-entry `navLinks` (CD active) and `navLinksGap={24}`; content `padding: 0 20px`: cover 350x350, `<h1>` title, label, link list; `MobileFooter` as in `MobileMediaRecenzje.jsx:184-188`.
- No description block: the spec lists one, but no text exists yet. When Jacek sends it, add `media.cd.description` (PL/EN) and render it under the title (open question).
- Style: IBM Plex Mono, `TEXT_COLOR`, link look like the Recenzje source links (`caps16` / `caps14` + underline + `↗`). No Figma exists; stay within the Media pages' style.

- [ ] **Step 6: Add the tab and route**

- `App.jsx`: `import MediaCd from './pages/MediaCd';` and `<Route path="/media/cd" element={<MediaCd />} />` next to the other `/media` routes.
- `MediaFixedLayer.jsx` `TABS`: `{ key: 'cd', to: '/media/cd', left: 185 }` first, then photos 405, video 625, reviews 845.
- `MediaWideoFixedLayer.jsx`: add a `Link` to `/media/cd` labelled `t('common.tabs.cd')` at `left: 185` with the same style as the existing photos link; move photos to 405, video span to 625, reviews to 845. Update the comment on line 148 to list CD.
- `MobileMedia.jsx`, `MobileMediaWideo.jsx`, `MobileMediaRecenzje.jsx`: prepend `{ label: t('common.tabs.cd'), to: '/media/cd', isActive: false }` and change `navLinksGap={40}` to `navLinksGap={24}`. Keep `navLinksFontSize={20}` unless the mobile test still overflows; then use 18 on all four pages.
- `common.js`: `tabs.cd: 'CD'` in `pl` and `en`. `media.js`: `cd: { listen: 'Słuchaj' }` in `pl`, `cd: { listen: 'Listen' }` in `en`.

- [ ] **Step 7: Run it green**

Run: `npx playwright test tests/e2e/pages/media-cd.spec.js tests/e2e/pages/media.spec.js tests/e2e/pages/media-wideo.spec.js tests/e2e/pages/media-recenzje.spec.js --project=local`
Expected: PASS. No existing spec asserts on tab count or position; if one fails here, update its expected tabs to the four-tab order.

- [ ] **Step 8: Lint and build**

Run: `npm run lint` then `npm run build`
Expected: no new lint errors in touched files; build succeeds.

- [ ] **Step 9: Commit (only if the user approved local commits)**

```bash
git add src/pages/MediaCd/cd-config.js src/pages/MediaCd/index.jsx src/pages/MediaCd/DesktopMediaCd.jsx src/pages/MediaCd/MobileMediaCd.jsx public/assets/media-cd/cover.<ext> src/App.jsx src/pages/Media/MediaFixedLayer.jsx src/pages/MediaWideo/MediaWideoFixedLayer.jsx src/pages/Media/MobileMedia.jsx src/pages/MediaWideo/MobileMediaWideo.jsx src/pages/MediaRecenzje/MobileMediaRecenzje.jsx src/translations/common.js src/translations/media.js tests/e2e/pages/media-cd.spec.js
git commit -m "feat(media): add CD tab with the Vol. 1 album and its service links"
```

---

### Task 2: Floating album widget

**Files:**
- Create: `/home/ilusi0n/repo/kompo/src/components/AlbumWidget/AlbumWidget.jsx`
- Modify: `/home/ilusi0n/repo/kompo/src/App.jsx` (import + mount after `</main>`, inside `BrowserRouter`)
- Modify: `/home/ilusi0n/repo/kompo/src/index.css` (widget classes + high-contrast rule, next to the `.controls-container` rule at 515-520)
- Modify: `/home/ilusi0n/repo/kompo/src/translations/common.js` (`albumWidget` PL and EN)
- Test: `/home/ilusi0n/repo/kompo/tests/e2e/pages/album-widget.spec.js`

**Interfaces:**
- Consumes: `album` from `/home/ilusi0n/repo/kompo/src/pages/MediaCd/cd-config.js` (Task 1); route `/media/cd`.
- Produces: default export `AlbumWidget()` (no props). DOM contract the test relies on:
  - root `div.album-widget` (the fixed element, direct child of `#fixed-root`)
  - `button.album-widget__toggle` with text `t('common.albumWidget.tab')`, `aria-expanded`, `aria-controls="album-widget-panel"`
  - `section#album-widget-panel.album-widget__panel` with `aria-label={t('common.albumWidget.heading')}`
  - `button.album-widget__close` with `aria-label={t('common.albumWidget.close')}`
  - `a.album-widget__link` per service
  - translation keys `common.albumWidget.tab` (`'CD'` both), `.heading` (PL `'Nowa płyta'`, EN `'New album'`), `.close` (PL `'Zamknij'`, EN `'Close'`)
  - sessionStorage key `albumWidgetOpen` (`'true'` / `'false'`)

- [ ] **Step 1: Write the failing test `tests/e2e/pages/album-widget.spec.js`**

```js
import { test, expect } from '@playwright/test'
import { navigateToPage } from '../helpers/test-helpers.js'

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/'
const SLUGS = ['ms-amzu-1', 'ms-applepre-2', 'ms-deezer-3', 'ms-spotify-4', 'ms-tid-5', 'ms-amazon-6', 'ms-anghami-7', 'ms-pandora-9']
const toggle = (page) => page.locator('button.album-widget__toggle')
const panel = (page) => page.locator('#album-widget-panel')
const NAV_LINKS = 'nav a[href="/bio"], nav a[href="/media"], nav a[href="/kalendarz"], nav a[href="/repertuar"], nav a[href="/fundacja"], nav a[href="/kontakt"]'

async function maxRight(locator) {
  const boxes = await locator.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0))
  expect(boxes.length).toBeGreaterThan(0)
  return Math.max(...boxes.map((r) => r.right))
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

  test('is not rendered on the CD page', async ({ page }) => {
    await navigateToPage(page, '/media/cd')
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
```

- [ ] **Step 2: Run it red**

Run: `npx playwright test tests/e2e/pages/album-widget.spec.js --project=local`
Expected: FAIL (`button.album-widget__toggle` not found), except "is not rendered on the CD page", which passes vacuously.

- [ ] **Step 3: Add translations**

`common.js`: `albumWidget: { tab: 'CD', heading: 'Nowa płyta', close: 'Zamknij' }` in `pl`, `albumWidget: { tab: 'CD', heading: 'New album', close: 'Close' }` in `en`.

- [ ] **Step 4: Implement `AlbumWidget()` in `src/components/AlbumWidget/AlbumWidget.jsx`**

Decisions the implementer cannot make alone:
- Return `null` when `useLocation().pathname === '/media/cd'`.
- State `open`, initialised from `sessionStorage.getItem('albumWidgetOpen') === 'true'`; write it back on every change.
- Scale: `innerWidth > 768 ? innerWidth / 1440 : innerWidth / 390`, recomputed on `resize`.
- Sizes in layout units times scale: desktop tab 40 x 120, panel width 320; mobile tab 32 x 96, panel width 300. Panel `maxHeight: 90vh`, `overflowY: auto`.
- Root `div.album-widget` inside `<FixedPortal>`: `position: fixed; right: 0; top: 50%; transform: translateY(-50%); z-index: 200; pointer-events: auto`. No `background-color` in any inline style. No `position: fixed` on any descendant.
- Collapsed: the root's box is the tab only (flush with the right edge); the panel is `visibility: hidden` and takes no layout width (for example absolutely positioned to the left of the tab, translated out). Expanded: the panel slides in to the left of the tab (CSS transition on `transform`, timing left to the builder). Collapsed panel must never extend past the viewport's right edge.
- Panel content: `<img src={album.cover} alt={album.title}>`, heading text `t('common.albumWidget.heading')`, the title, close button, one `a.album-widget__link` per `album.links` entry with external attributes.
- Escape: while open, a `document` `keydown` listener closes on `Escape`, calls `event.stopPropagation()` (keeps the gallery's `window` listener from navigating) and focuses the toggle. The close button also returns focus to the toggle.

- [ ] **Step 5: Add CSS in `src/index.css`**

Next to the `.controls-container` rule:
- `.album-widget__toggle { background-color: #761FE0; color: #FDFDFD; }` (vertical label, for example `writing-mode: vertical-rl`), `.album-widget__panel { background-color: #FDFDFD; color: #131313; border: 1px solid #131313; }`.
- `body.high-contrast #fixed-root .album-widget * { filter: none !important; }` so only the root carries the high-contrast filter (same approach as `.controls-container`).
- Focus-visible outline `2px solid #761FE0` on the toggle, close button and links, `#FFBD19` in high contrast (as the existing focus rules at 532-576).

- [ ] **Step 6: Mount it**

`App.jsx`: `import AlbumWidget from './components/AlbumWidget/AlbumWidget';` and `<AlbumWidget />` right after `</main>`, inside `BrowserRouter`.

- [ ] **Step 7: Run it green**

Run: `npx playwright test tests/e2e/pages/album-widget.spec.js tests/e2e/pages/media-cd.spec.js --project=local`
Expected: PASS.

- [ ] **Step 8: Regression run**

Run: `npx playwright test tests/e2e/accessibility tests/e2e/mobile --project=local`
Expected: no failures beyond the Step 0 baseline of Task 1 (the widget adds a child to `#fixed-root` and a button on every page; high-contrast, mobile menu and color-contrast specs are the likely breakers).

Run: `npx playwright test --project=local`
Expected: no failures beyond the baseline.

- [ ] **Step 9: Lint and build**

Run: `npm run lint` then `npm run build`
Expected: no new lint errors in touched files; build succeeds.

- [ ] **Step 10: Visual check, desktop and mobile**

Run `npm run dev` and look at `/kalendarz` and `/media/cd` at 1440x900 and 390x844 (Playwright screenshots into `/home/ilusi0n/repo/kompo/tmp/`), widget collapsed and open, normal and high contrast. Give the screenshot paths to the user.

- [ ] **Step 11: Commit (only if the user approved local commits)**

```bash
git add src/components/AlbumWidget/AlbumWidget.jsx src/App.jsx src/index.css src/translations/common.js tests/e2e/pages/album-widget.spec.js
git commit -m "feat: add floating CD widget with album service links"
```

No push and no `vercel` in this plan.
