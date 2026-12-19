# CD Albums: Tiles, Album Page and CMS Records Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use sdd-builder to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/media/cd` into a tile list with one page per album at `/media/cd/:slug`, fed by a new Sanity type `cdAlbum` with a local-config fallback, and keep the floating widget showing the newest album.

**Architecture:** One hook file `src/hooks/useSanityCdAlbums.js` holds the normaliser, the Sanity fetch hook, the pure source rule `selectCdAlbums` and the combined `useCdAlbums()` that the CD page and the widget both call. `src/pages/MediaCd/` becomes a list + detail component like `src/pages/MediaRecenzje/` (one route component, `:slug` param, redirect on unknown slug, scroll reset). The Studio gets `sanity-studio/schemaTypes/cdAlbum.ts` listed under Media.

**Tech Stack:** React 18, React Router v7, Vite, Sanity v3 (`@sanity/client`), Playwright (projects `local` on 5173, `sanity` on 5174), Vitest + happy-dom.

**Spec:** /home/ilusi0n/repo/kompo/docs/superpowers/specs/2026-12-19-cd-albums-cms-design.md

## Global Constraints

- Branch `feat/cd-albums-cms` from `main` at `3399800`. One local commit per task. No push, no `vercel`, no `sanity deploy`, no write to any Sanity dataset.
- A global pre-commit hook runs build, lint and the full Playwright suite (`local` and `sanity`). Every commit must leave it green. Never `--no-verify`.
- Commit messages: plain Conventional Commits, no `Co-Authored-By` and no session link lines (user rule).
- Stage explicit paths only; check `git diff --cached --name-only` before each commit.
- Dev server gotcha: a server already on 5173/5174 can serve stale modules after the branch switch; touch the changed source files to refresh. Do not kill servers you did not start.
- Normalised album shape (Sanity and config identical): `{ id, slug, title, cover, description, links: [{ service, name, logo, url, action }] }`; `description` is a string, possibly empty.
- Cover URL: `?w=1200&auto=format` is appended only to Sanity cover URLs, in `useSanityCdAlbums` before normalising (`withResizedCover`); the raw Sanity asset URL is never passed on. The static config cover stays `/assets/media-cd/cover.jpg` with no query string.
- Source rule: `VITE_USE_SANITY=true` -> Sanity albums when the request succeeded with at least one album, else config albums; `VITE_USE_SANITY=false` -> config albums, and the hook sends NO Sanity request (the widget is on every page). Widget renders nothing while loading or with no album.
- Service values (fixed, in this order): `amazonmusic`, `applemusic`, `deezer`, `spotify`, `tidal`, `amazon`, `anghami`, `pandora`; names: Amazon Music, Apple Music, Deezer, Spotify, TIDAL, Amazon, Anghami, Pandora. Actions: `listen` / `preAdd` / `shop`, Studio initial value `listen`.
- Config album slug `ensemble-kompopolex-vol-1`; title `ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka` (PL and EN); Apple Music stays `preAdd` on `ms-applepre-2`.
- Studio labels and descriptions in Polish. Type title "Płyty"; Media item "CD (Płyty)" placed before "Galeria (Albumy)"; also in "Wszystkie dokumenty".
- Widget look, position and open/close behaviour unchanged. Other Media tabs unchanged.

## Review Focus

1. Direct visit to `/media/cd/<slug>` in Sanity mode must wait for the query, not redirect while loading. Pinned in Task 2 test (d2).
2. A Sanity record with `links: null`, no cover or no description must render without a crash and without empty blocks. Pinned in Task 1 unit tests.
3. Catch-all mocks in other `sanity-mode` specs feed event or singleton data to the `cdAlbum` query; such items (no slug) must be dropped so the config fallback applies. Pinned in Task 1 unit test "drops records without a slug".
4. Switching language on an album page keeps the URL and the album. Pinned in Task 2 action-words test.
5. English with no `titleEn` / `descriptionEn` shows the Polish text (spec open question 3 default). Pinned in Task 1 unit test.

---

## File Structure

| File | Change | Responsibility |
|---|---|---|
| `src/pages/MediaCd/cd-config.js` | modify | colours, `CD_SERVICES` map (value -> name, logo), raw config `albums` |
| `src/hooks/useSanityCdAlbums.js` | create | `normalizeCdAlbum(s)`, `useSanityCdAlbums`, `selectCdAlbums`, `useCdAlbums` |
| `src/hooks/useSanityReviewEvents.js` | modify | export existing `toParagraphs` (reused for descriptions) |
| `src/lib/sanity/queries.js` | modify | add `cdAlbumsQuery` |
| `src/pages/MediaCd/index.jsx` | modify | data, loading, slug lookup, redirect, scroll reset |
| `src/pages/MediaCd/DesktopMediaCd.jsx`, `MobileMediaCd.jsx` | modify | tile list or album detail |
| `src/App.jsx` | modify | route `/media/cd/:slug` |
| `src/translations/media.js` | modify | `media.cd.back` |
| `src/components/AlbumWidget/AlbumWidget.jsx` | modify | data from `useCdAlbums`, hide on `/media/cd/...`, title link |
| `public/assets/media-cd/cover.jpg`, `public/assets/media-cd/logos/logo-applemusic.svg` | replace / add | copied from scratchpad |
| `public/assets/media-cd/logos/logo-apple-preadd.svg` | delete | one logo per service |
| `sanity-studio/schemaTypes/cdAlbum.ts`, `index.ts`, `structure.ts` | create / modify | Studio type and menu |
| `tests/unit/hooks/useSanityCdAlbums.test.jsx` | create | normaliser and source rule |
| `tests/unit/sanity/cdAlbum-schema.test.js` | create | Studio lists match front-end map and translations |
| `tests/e2e/pages/media-cd.spec.js`, `tests/e2e/pages/album-widget.spec.js` | modify | page and widget behaviour |
| `tests/e2e/sanity-mode/media-cd-sanity.spec.js` | create | live, empty, 500, mocked album |

---

### Task 1: Data layer, config, assets; current CD page and widget read from it

**Files:**
- Create: `/home/ilusi0n/repo/kompo/src/hooks/useSanityCdAlbums.js`
- Create: `/home/ilusi0n/repo/kompo/tests/unit/hooks/useSanityCdAlbums.test.jsx`
- Modify: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/cd-config.js` (whole file below the colour constants)
- Modify: `/home/ilusi0n/repo/kompo/src/hooks/useSanityReviewEvents.js:9` (export `toParagraphs`)
- Modify: `/home/ilusi0n/repo/kompo/src/lib/sanity/queries.js` (append after `reviewEventsQuery`, line 249)
- Modify: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/index.jsx`, `DesktopMediaCd.jsx`, `MobileMediaCd.jsx` (read `album` prop instead of importing `album`)
- Modify: `/home/ilusi0n/repo/kompo/src/components/AlbumWidget/AlbumWidget.jsx:5,53,151-177`
- Assets: copy `/tmp/claude-1000/s/962551626227/scratchpad/cd-assets/cover.jpg` over `/home/ilusi0n/repo/kompo/public/assets/media-cd/cover.jpg`; copy `/tmp/claude-1000/s/962551626227/scratchpad/cd-assets/logo-applemusic.svg` to `/home/ilusi0n/repo/kompo/public/assets/media-cd/logos/logo-applemusic.svg`; `git rm public/assets/media-cd/logos/logo-apple-preadd.svg`
- Test: `/home/ilusi0n/repo/kompo/tests/e2e/pages/media-cd.spec.js`, `/home/ilusi0n/repo/kompo/tests/e2e/pages/album-widget.spec.js`

**Interfaces:**
- Produces (cd-config.js): `CD_SERVICES: Record<string, { name: string, logo: string }>` keyed by the eight service values, logos `/assets/media-cd/logos/logo-<value>.svg`; `albums: RawAlbum[]` where `RawAlbum = { slug, titlePl, titleEn, coverUrl, descriptionPl, descriptionEn, links: [{ service, url, action }] }` (config entry: `coverUrl: '/assets/media-cd/cover.jpg'`, descriptions `''`, the eight Fuga URLs and actions unchanged). `album` export removed. Colour exports unchanged.
- Produces (useSanityCdAlbums.js):
  - `normalizeCdAlbum(raw, language) -> Album` with `id = raw._id || raw.slug`, `title`/`description` via the same `pick(pl, en, language)` rule as `useSanityReviewEvents.js:6` (EN falls back to PL), `cover = raw.coverUrl || ''` (no suffix here), links mapped through `CD_SERVICES` (`name`, `logo` added), links with an unknown service dropped, `links: null` -> `[]`.
  - `normalizeCdAlbums(raws, language) -> Album[]`: non-array -> `[]`; drops items without `slug`.
  - `withResizedCover(raw) -> raw`: returns the record with `coverUrl + '?w=1200&auto=format'` when `coverUrl` is set, unchanged otherwise.
  - `useSanityCdAlbums(enabled) -> { albums, loading, error }`: like `useSanityReviewEvents` (stale guard, refetch on language) using `cdAlbumsQuery`, mapping each record through `withResizedCover` before `normalizeCdAlbums`. When `enabled` is false the effect returns before `client.fetch` and `loading` starts as `false` (the hook itself is always called: rules of hooks).
  - `selectCdAlbums({ useSanity, albums, loading, error, configAlbums }) -> { albums, loading }`: pure source rule from Global Constraints; while Sanity loads -> `{ albums: [], loading: true }`.
  - `useCdAlbums() -> { albums, loading }`: `selectCdAlbums` with `useSanity = import.meta.env.VITE_USE_SANITY === 'true'`, the state of `useSanityCdAlbums(useSanity)`, and `normalizeCdAlbums(albums from cd-config, language)`.
- Produces (useSanityReviewEvents.js): `export const toParagraphs(text) -> string[]` (body unchanged).
- Produces (queries.js): `cdAlbumsQuery` = `*[_type == "cdAlbum" && defined(publishedAt)] | order(publishedAt desc) { _id, "slug": slug.current, titlePl, titleEn, "coverUrl": cover.asset->url, descriptionPl, descriptionEn, links[] { service, url, action } }`.

- [ ] **Step 1: Branch**

Run: `git -C /home/ilusi0n/repo/kompo switch -c feat/cd-albums-cms`
Expected: on `feat/cd-albums-cms`.

- [ ] **Step 2: Write the failing unit tests** in `tests/unit/hooks/useSanityCdAlbums.test.jsx` (mock `src/lib/sanity/client` as `tests/unit/hooks/useSanityReviewEvents.test.jsx:11-13` does; only the pure functions are tested):

```js
const raw = (o = {}) => ({ _id: 'a1', slug: 'vol-1', titlePl: 'Płyta', titleEn: 'Album', coverUrl: 'https://cdn.sanity.io/images/p/d/x.png',
  descriptionPl: 'Opis.', descriptionEn: '', links: [{ service: 'spotify', url: 'https://s', action: 'listen' }], ...o })

describe('normalizeCdAlbum', () => {
  it('resizes the Sanity cover instead of passing the raw asset URL', () =>
    expect(normalizeCdAlbum(withResizedCover(raw()), 'pl').cover).toBe('https://cdn.sanity.io/images/p/d/x.png?w=1200&auto=format'))
  it('leaves the static config cover without a query string', () =>
    expect(normalizeCdAlbums(configAlbums, 'pl')[0].cover).toBe('/assets/media-cd/cover.jpg'))
  it('shows Polish title and description in English when no translation exists', () => {
    const a = normalizeCdAlbum(raw({ titleEn: '' }), 'en')
    expect([a.title, a.description]).toEqual(['Płyta', 'Opis.'])
  })
  it('adds the service name and logo to each link', () =>
    expect(normalizeCdAlbum(raw(), 'pl').links[0]).toEqual({ service: 'spotify', name: 'Spotify', logo: '/assets/media-cd/logos/logo-spotify.svg', url: 'https://s', action: 'listen' }))
  it('drops links to services the site has no logo for', () =>
    expect(normalizeCdAlbum(raw({ links: [{ service: 'napster', url: 'https://n', action: 'listen' }] }), 'pl').links).toEqual([]))
  it('renders a record without links, cover or description without crashing', () => {
    const a = normalizeCdAlbum(raw({ links: null, coverUrl: null, descriptionPl: null }), 'pl')
    expect([a.links, a.cover, a.description]).toEqual([[], '', ''])
  })
})

describe('normalizeCdAlbums', () => {
  it('drops records without a slug (they cannot have a page)', () =>
    expect(normalizeCdAlbums([raw(), { _id: 'ev', titlePl: 'Koncert' }], 'pl').map(a => a.id)).toEqual(['a1']))
  it('returns an empty list for non-array data', () => expect(normalizeCdAlbums(null, 'pl')).toEqual([]))
})

describe('selectCdAlbums', () => {
  const sanity = [{ id: 's' }], config = [{ id: 'c' }]
  it('uses config albums when Sanity is off', () =>
    expect(selectCdAlbums({ useSanity: false, albums: sanity, loading: true, error: null, configAlbums: config })).toEqual({ albums: config, loading: false }))
  it('reports loading while the Sanity request runs', () =>
    expect(selectCdAlbums({ useSanity: true, albums: [], loading: true, error: null, configAlbums: config })).toEqual({ albums: [], loading: true }))
  it('falls back to config when Sanity has no published album', () =>
    expect(selectCdAlbums({ useSanity: true, albums: [], loading: false, error: null, configAlbums: config }).albums).toBe(config))
  it('falls back to config when the Sanity request fails', () =>
    expect(selectCdAlbums({ useSanity: true, albums: [], loading: false, error: new Error('500'), configAlbums: config }).albums).toBe(config))
  it('uses Sanity albums once one is published', () =>
    expect(selectCdAlbums({ useSanity: true, albums: sanity, loading: false, error: null, configAlbums: config }).albums).toBe(sanity))
})
```

- [ ] **Step 3: Add the failing e2e logo checks**

In `media-cd.spec.js` desktop test "album page shows the title, the cover and all eight service links" add:
`await expect(page.locator('[data-section="media-cd"] img[alt="Apple Music"]')).toHaveAttribute('src', /\/logo-applemusic\.svg$/)`.
In `album-widget.spec.js` test "each panel link shows its loaded service logo, in order" add the same assertion on `page.locator('a.album-widget__link img[alt="Apple Music"]')`.

- [ ] **Step 4: Run to verify failure**

Run: `npx vitest run tests/unit/hooks/useSanityCdAlbums.test.jsx` -> FAIL (module not found).
Run: `npx playwright test --project=local tests/e2e/pages/media-cd.spec.js tests/e2e/pages/album-widget.spec.js` -> the two new assertions FAIL (src is `logo-apple-preadd.svg`).

- [ ] **Step 5: Implement**

Config, assets, query, `toParagraphs` export and the hook file per Interfaces. Consumers:
- `MediaCd/index.jsx`: call `useCdAlbums()` and `useTranslation()`; while `loading` return the `Status` element copied from `src/pages/MediaRecenzje/index.jsx:15-32` with `t('common.loading.album')`; pass `album={albums[0]}` to `DesktopMediaCd` and `MobileMediaCd`.
- `DesktopMediaCd.jsx` / `MobileMediaCd.jsx`: take `{ album }` prop; link `alt={name}`, `key={service}`. Layout untouched in this task.
- `AlbumWidget.jsx`: call `const { albums, loading } = useCdAlbums()` next to the other hooks (before any return); `const album = albums[0]`; the early return becomes `if (pathname === '/media/cd' || loading || !album) return null;`; link `alt={name}`.

- [ ] **Step 6: Run to verify pass**

Run: `npx vitest run tests/unit/hooks/useSanityCdAlbums.test.jsx tests/unit/hooks/useSanityReviewEvents.test.jsx` -> PASS.
Run: `npx playwright test --project=local tests/e2e/pages/media-cd.spec.js tests/e2e/pages/album-widget.spec.js` -> PASS.
Run: `npx playwright test --project=sanity` -> PASS (widget now loads through the hook in every sanity-mode spec).

- [ ] **Step 7: Commit**

```bash
git add src/hooks/useSanityCdAlbums.js src/hooks/useSanityReviewEvents.js src/lib/sanity/queries.js src/pages/MediaCd/cd-config.js src/pages/MediaCd/index.jsx src/pages/MediaCd/DesktopMediaCd.jsx src/pages/MediaCd/MobileMediaCd.jsx src/components/AlbumWidget/AlbumWidget.jsx public/assets/media-cd/cover.jpg public/assets/media-cd/logos/logo-applemusic.svg tests/unit/hooks/useSanityCdAlbums.test.jsx tests/e2e/pages/media-cd.spec.js tests/e2e/pages/album-widget.spec.js
git commit -m "feat(cd): load albums through a Sanity hook with config fallback"
```
(`logo-apple-preadd.svg` is already staged by `git rm`.)

---

### Task 2: Tile list and album page with routes, back link and description; Sanity-mode specs

**Files:**
- Modify: `/home/ilusi0n/repo/kompo/src/App.jsx:42` (add `<Route path="/media/cd/:slug" element={<MediaCd />} />` after it)
- Modify: `/home/ilusi0n/repo/kompo/src/pages/MediaCd/index.jsx`, `DesktopMediaCd.jsx`, `MobileMediaCd.jsx`
- Modify: `/home/ilusi0n/repo/kompo/src/translations/media.js:6,37`
- Test: `/home/ilusi0n/repo/kompo/tests/e2e/pages/media-cd.spec.js` (rewrite of the album-page tests), create `/home/ilusi0n/repo/kompo/tests/e2e/sanity-mode/media-cd-sanity.spec.js`

**Interfaces:**
- Consumes: `useCdAlbums()`, `toParagraphs(text)` from Task 1.
- Produces: `DesktopMediaCd({ albums, album })` and `MobileMediaCd({ albums, album })` render the album detail when `album` is set, else the tile list. Test hooks: tile link `a.cd-album-tile`, description wrapper `.cd-album-description` (only when paragraphs exist), back link `a[href="/media/cd"]` inside the section. Translation `media.cd.back`: PL `Wszystkie płyty`, EN `All albums` (see open question 1).

Copy from: `src/pages/MediaRecenzje/index.jsx` (`useParams`, `Navigate`, scroll reset on param, `Status`), `DesktopMediaRecenzje.jsx:16-58` (3-column grid `repeat(3, 300px)`, columnGap 30, rowGap 40; tile title style 24px/600/underline/uppercase) and `:104-106` (back link caps16 in `ACTIVE_TAB_COLOR`), `MobileMediaRecenzje.jsx:21-61,112-114` (mobile tile, 18px title; back link caps14). Description paragraphs use the review text style (`DesktopMediaRecenzje.jsx:74`, 14px/500/1.48). Covers are plain `<img>` with fixed width (300 desktop, 350 mobile) and `height: 'auto'`, no `objectFit`, so the natural ratio holds. Album detail keeps the current Task 1 layout: back link above a row of cover + 520 px column (h1, description, link grid); mobile column: back link, cover, h1, description, links. No `<ul>` when `links` is empty. Footer in flow as now.

- [ ] **Step 1: Write the failing local e2e tests** in `media-cd.spec.js`. Constants: `SLUG = 'ensemble-kompopolex-vol-1'`, `ALBUM = '/media/cd/' + SLUG`; add `ALBUM` to `MEDIA_PAGES`. Helper:

```js
async function expectNaturalRatio(img) {
  await expect.poll(() => img.evaluate(i => i.naturalWidth)).toBeGreaterThan(0)
  const diff = await img.evaluate(i => Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) / (i.naturalWidth / i.naturalHeight))
  expect(diff).toBeLessThan(0.01)
}
```

Desktop (section `media-cd`):
- `list shows one tile per album with its cover and title, and no service links`: `a.cd-album-tile` count 1, `href` = `ALBUM`, contains `TITLE`, `expectNaturalRatio(tile.locator('img'))`; `a[href^=FUGA]` in the section count 0.
- `clicking the tile opens the album page`: click tile -> URL `ALBUM`; `h1` = `TITLE`; `expectNaturalRatio(img[alt=TITLE])`; `expectAlbumLinks(page, 'media-cd')`; Apple Music logo `src` ends `/logo-applemusic.svg`.
- `each service link shows its action word in Polish and English`: on `ALBUM`; after the language toggle also `await expect(page).toHaveURL(ALBUM)` and `h1` still `TITLE`.
- `unknown slug redirects to the list`: goto `/media/cd/nie-ma-takiej-plyty` -> URL `/media/cd`.
- `back link returns to the list`: on `ALBUM` click `[data-section="media-cd"] a[href="/media/cd"]` -> URL `/media/cd`, tile visible.
- `opening an album starts at the top of the page`: on the list `window.scrollTo(0, document.body.scrollHeight)`, click tile, `expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)`.
- `album without a description shows no description block`: on `ALBUM`, `.cd-album-description` count 0.
- Keep the tab tests; the "CD tab opens..." test now also checks a tile is visible.

Mobile (section `media-cd-mobile`): list tile count 1 with natural-ratio cover and no Fuga links; album page `h1`, `expectAlbumLinks`, natural-ratio cover, back link click returns to `/media/cd`; `document.body.scrollWidth <= 390` on both. The existing mobile test "album page lists the links and has no horizontal scroll" (`media-cd.spec.js:80-85`) and the desktop test at `media-cd.spec.js:46-59` move from `/media/cd` to `ALBUM`.

Local-mode request check (in `album-widget.spec.js` or `media-cd.spec.js`): visiting `/bio` and `/media/cd` sends no request whose URL contains `sanity.io`.

- [ ] **Step 2: Write the failing sanity-mode spec** `tests/e2e/sanity-mode/media-cd-sanity.spec.js`, desktop 1440x900. Mock only the CD query:

```js
const mockCd = (page, reply) => page.route(/sanity\.io\/.*\/data\/query/, route =>
  decodeURIComponent(route.request().url()).includes('cdAlbum') ? reply(route) : route.continue())
```

- (a) `live data shows at least one album tile and the widget`: `/media/cd` -> `a.cd-album-tile` count >= 1 (no title asserted); `/kontakt` -> `button.album-widget__toggle` visible.
- (b) `empty result shows the config album`: reply `{ result: [] }` -> tile contains `ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka`; `/kontakt` widget toggle visible.
- (c) `failed request shows the config album`: reply `route.abort()` (a 500 would make `@sanity/client` retry with backoff) -> same assertions as (b).
- (d) `published record replaces the config album`: reply `{ result: [{ _id: 'mock-1', slug: 'plyta-testowa', titlePl: 'Płyta testowa', titleEn: 'Test album', coverUrl: 'https://cdn.sanity.io/images/p/d/cover-100x100.png', descriptionPl: 'Akapit pierwszy.\n\nAkapit drugi.', descriptionEn: '', links: [{ service: 'spotify', url: 'https://example.com/spotify', action: 'listen' }] }] }` -> tile text `Płyta testowa`, tile `img` `src` contains `w=1200`; (also `page.route` the mocked cover URL and fulfil it with `public/assets/media-cd/cover.jpg`, so the test does not depend on the CDN); click tile -> `.cd-album-description p` count 2, one `a[href="https://example.com/spotify"]`.
- (d2) `direct visit to an album waits for the data`: same mock, goto `/media/cd/plyta-testowa` -> URL unchanged, `h1` = `Płyta testowa`.

- [ ] **Step 3: Run to verify failure**

Run: `npx playwright test --project=local tests/e2e/pages/media-cd.spec.js` -> new tests FAIL (no tiles, no route).
Run: `npx playwright test --project=sanity tests/e2e/sanity-mode/media-cd-sanity.spec.js` -> FAIL (no `a.cd-album-tile`).

- [ ] **Step 4: Implement**

Route in `App.jsx`. `MediaCd/index.jsx`: `const { slug } = useParams()`; scroll reset on `slug`; while `loading` show `Status` with `common.loading.albums` (no slug) or `common.loading.album` (slug); `album = slug ? albums.find(a => a.slug === slug) : null`; `slug && !album` -> `<Navigate to="/media/cd" replace />`; pass `albums` and `album` to both layouts; `MediaFixedLayer activeTab="cd"` on both. Layouts per the Copy-from paragraph; description via `toParagraphs(album.description)`. Translation key `cd.back` in both `pl` and `en` of `media.js`.

- [ ] **Step 5: Run to verify pass**

Run: `npx playwright test --project=local tests/e2e/pages/media-cd.spec.js tests/e2e/pages/album-widget.spec.js` -> PASS.
Run: `npx playwright test --project=sanity tests/e2e/sanity-mode/media-cd-sanity.spec.js` -> PASS.

- [ ] **Step 6: Commit**

```bash
git add src/App.jsx src/pages/MediaCd/index.jsx src/pages/MediaCd/DesktopMediaCd.jsx src/pages/MediaCd/MobileMediaCd.jsx src/translations/media.js tests/e2e/pages/media-cd.spec.js tests/e2e/sanity-mode/media-cd-sanity.spec.js
git commit -m "feat(cd): album tiles on /media/cd and one page per album"
```

---

### Task 3: Widget hidden on album pages, title links to the album

**Files:**
- Modify: `/home/ilusi0n/repo/kompo/src/components/AlbumWidget/AlbumWidget.jsx` (early return, title `<p>` at lines 156-158)
- Test: `/home/ilusi0n/repo/kompo/tests/e2e/pages/album-widget.spec.js:112-115`

**Interfaces:**
- Consumes: `useCdAlbums()` (Task 1), album route `/media/cd/:slug` (Task 2).
- Produces: title link `a.album-widget__title` (react-router `Link`, `to={'/media/cd/' + album.slug}`) inside the existing title `<p>`, inheriting its style.

- [ ] **Step 1: Write the failing tests** in `album-widget.spec.js`:
- Replace `is not rendered on the CD page` with `is not rendered on the CD list or an album page`: for `['/media/cd', '/media/cd/ensemble-kompopolex-vol-1']`, `.album-widget` count 0.
- `panel title opens the album page`: on `/bio` open the panel; `a.album-widget__title` has `href` `/media/cd/ensemble-kompopolex-vol-1` and text `ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka`; click -> URL `/media/cd/ensemble-kompopolex-vol-1`, `.album-widget` count 0.

- [ ] **Step 2: Run to verify failure**

Run: `npx playwright test --project=local tests/e2e/pages/album-widget.spec.js` -> both FAIL.

- [ ] **Step 3: Implement**: hide when `pathname === '/media/cd' || pathname.startsWith('/media/cd/')`; wrap the title text in the `Link`.

- [ ] **Step 4: Run to verify pass**

Run: `npx playwright test --project=local tests/e2e/pages/album-widget.spec.js tests/e2e/pages/media-cd.spec.js` -> PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/AlbumWidget/AlbumWidget.jsx tests/e2e/pages/album-widget.spec.js
git commit -m "feat(widget): link the album title and hide the widget on album pages"
```

---

### Task 4: Sanity type `cdAlbum` and Studio menu

**Files:**
- Create: `/home/ilusi0n/repo/kompo/sanity-studio/schemaTypes/cdAlbum.ts`
- Modify: `/home/ilusi0n/repo/kompo/sanity-studio/schemaTypes/index.ts:9-11`
- Modify: `/home/ilusi0n/repo/kompo/sanity-studio/structure.ts:81-84` and `:150-160`
- Test: create `/home/ilusi0n/repo/kompo/tests/unit/sanity/cdAlbum-schema.test.js`

**Interfaces:**
- Consumes: `CD_SERVICES` (Task 1), `pl`, `en` from `src/translations/media.js`.
- Produces: default export `{ name: 'cdAlbum', title: 'Płyty', type: 'document', fields }` modelled on `reviewEvent.ts`; fields exactly as the spec table: `titlePl` (required), `titleEn`, `slug` (`options: { source: 'titlePl', maxLength: 80 }`, required, description says it gives `/media/cd/...` and that the first record must use `ensemble-kompopolex-vol-1` typed by hand), `cover` (image, hotspot, required), `descriptionPl` / `descriptionEn` (text, rows 10; descriptions "Pusta linia = nowy akapit." and "Puste = na stronie EN pokaże się tekst polski."), `links` (array of object `link` with `service` string `options.list` of `{ title: <name>, value }` in the Global Constraints order, required; `url` url, required; `action` string `options.list` `listen`/`preAdd`/`shop` with Polish titles, `initialValue: 'listen'`, required; preview title `service`, subtitle `action`), `publishedAt` (datetime, "Gdy wypełnione - płyta jest widoczna na stronie"). Preview `{ title: 'titlePl', media: 'cover' }`; ordering by `publishedAt` desc. Use `import type { Rule } from 'sanity'` (the root project has no `sanity` package, so a value import breaks the unit test).

- [ ] **Step 1: Write the failing unit test** `tests/unit/sanity/cdAlbum-schema.test.js`:

```js
import cdAlbum from '../../../sanity-studio/schemaTypes/cdAlbum'
import { CD_SERVICES } from '../../../src/pages/MediaCd/cd-config'
import { pl, en } from '../../../src/translations/media'

const linkField = (name) => cdAlbum.fields.find(f => f.name === 'links').of[0].fields.find(f => f.name === name)

it('offers exactly the services the site has a logo and name for', () =>
  expect(linkField('service').options.list.map(o => o.value)).toEqual(Object.keys(CD_SERVICES)))
it('offers only actions that have a Polish and an English label', () => {
  for (const { value } of linkField('action').options.list) {
    expect(pl.cd[value]).toBeTruthy()
    expect(en.cd[value]).toBeTruthy()
  }
})
```

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run tests/unit/sanity/cdAlbum-schema.test.js` -> FAIL (module not found).

- [ ] **Step 3: Implement** the schema; add `cdAlbum` to `schemaTypes` in `index.ts`; in `structure.ts` add `S.documentTypeListItem('cdAlbum').title('CD (Płyty)').icon(() => '💿')` as the first Media item and `S.documentTypeListItem('cdAlbum').title('CD Albums')` in "Wszystkie dokumenty" (alphabetical, after `bioProfile`).

- [ ] **Step 4: Run to verify pass**

Run: `npx vitest run tests/unit/sanity/cdAlbum-schema.test.js` -> PASS.
Run: `npm --prefix /home/ilusi0n/repo/kompo/sanity-studio run build` -> exits 0 (spec test 9). `sanity-studio/dist` is gitignored.

- [ ] **Step 5: Commit**

```bash
git add sanity-studio/schemaTypes/cdAlbum.ts sanity-studio/schemaTypes/index.ts sanity-studio/structure.ts tests/unit/sanity/cdAlbum-schema.test.js
git commit -m "feat(studio): add the cdAlbum type under Media"
```

---

## After the last task

Run the full suites once: `npx vitest run`, then `npx playwright test --project=local`, then `npx playwright test --project=sanity` (separate calls). Changes touch 3+ files: run `coderabbit:code-review` before any push. Rollout steps 2-4 of the spec (site deploy, Studio deploy, first record) are outside this plan and need the owner's yes.
