# CD albums: tile list, album page and CMS records

Date: 2026-12-19
Follows: `docs/superpowers/specs/2026-12-18-cd-widget-and-media-tab-design.md` (shipped, commits `6d2659a..cbb6fa4`).

## Why

The client (Jacek, Fundacja Kompopolex) reviewed the shipped CD tab and widget on 2026-12-19. He likes both. He asks for the CD tab to work like Zdjęcia and Wideo: a list of tiles (cover), and after a click a page with the description, the links and the rest. His reason: with descriptions added, one page with everything would be crowded. He also wants to add records himself, as for photos and events, so the foundation can write the descriptions. The album is already released. Position and colour of the floating widget stay as they are.

## Goals

1. `/media/cd` shows a grid of album tiles (cover and title). A tile opens the album page.
2. `/media/cd/:slug` shows one album: cover, title, description, service links.
3. Albums are records in Sanity (new document type), editable in the Studio under Media.
4. The floating widget keeps working and shows one album.
5. The real front cover replaces the placeholder banner.
6. The Apple Music link is labelled by what it does. Checked on 2026-12-19: the Fuga URL `.../ms-applepre-2` still opens the publisher's pre-add flow (the Fuga page loads `logo-apple-preadd.svg` and the `apple-preadd` API), so the config album keeps the action `preAdd`. The editor changes it to `listen` in the Studio once the publisher swaps the link.

## Non-goals

- Track list, line-up or credits as structured fields (the description text can hold them).
- Audio player or embeds.
- Any change to the widget's look, position or open/close behaviour.
- Changes to other Media tabs.
- Migration scripts. There is one album; it is entered by hand in the Studio.

## Anti-goals

- Production must never show an empty CD tab or lose the widget because no Sanity record exists yet.
- No write to the production Sanity dataset and no Studio deploy as part of the build. Both are separate steps that need the owner's explicit yes.

## Approaches

A. **Sanity document type plus local fallback (chosen).** New type `cdAlbum`; a hook reads it; when Sanity is off, or returns no album, the pages and the widget use the album from `cd-config.js`. Costs one fallback branch. Gives the client self-service and keeps production safe before the first record exists.

B. Config only, tiles and album page without CMS. Smaller, but the client asked to add records himself; every text change would need a developer and a deploy.

C. Reuse the `photoAlbum` type with extra fields. No new type, but mixes two unrelated things in one Studio list and one query, and makes photo validation rules (photographer, images) wrong for CDs.

## Design

### Data

New Sanity document type `cdAlbum`, Studio title "Płyty", listed under Media as "CD (Płyty)" before "Galeria (Albumy)", and in "Wszystkie dokumenty".

| Field | Type | Rule |
|---|---|---|
| `titlePl` | string | required |
| `titleEn` | string | optional; falls back to `titlePl` |
| `slug` | slug from `titlePl`, max 80 | required |
| `cover` | image, hotspot | required |
| `descriptionPl` | text, 10 rows | optional; blank line = new paragraph |
| `descriptionEn` | text, 10 rows | optional; falls back to `descriptionPl` |
| `links` | array of objects | optional |
| `links[].service` | string, fixed list | required |
| `links[].url` | url | required |
| `links[].action` | string, list `listen` / `preAdd` / `shop` | required, initial value `listen` |
| `publishedAt` | datetime | album is visible only when set |

Fixed `service` list (value → logo file in `public/assets/media-cd/logos/`): `amazonmusic`, `applemusic`, `deezer`, `spotify`, `tidal`, `amazon`, `anghami`, `pandora`. Display names: Amazon Music, Apple Music, Deezer, Spotify, TIDAL, Amazon, Anghami, Pandora. The map from value to name and logo lives in one place in the front end. Field labels and descriptions in the Studio are Polish, like the other types.

Query `cdAlbumsQuery`: published albums only, newest `publishedAt` first, with `"coverUrl": cover.asset->url` and `"slug": slug.current`. The normaliser never passes the raw asset URL on: it appends `?w=1200&auto=format` (the client will upload a 4556x4204 PNG; the widget loads the cover on every page).

Hook `useSanityCdAlbums()` returns `{ albums, loading, error }`, following `useSanityReviewEvents`. Normalised album shape, the same for Sanity and config data:

```
{ id, slug, title, cover, description, links: [{ service, name, logo, url, action }] }
```

`description` is a string (may be empty). Language choice (`title`, `description`) happens in the normaliser.

**Source rule** (one helper used by both pages and the widget): with `VITE_USE_SANITY=true`, use Sanity albums when the request succeeded and returned at least one album; otherwise use the config albums. With `VITE_USE_SANITY=false`, use the config albums. A failed Sanity request therefore also shows the config album instead of an error screen. Loading state: pages show the existing text `common.loading.albums` on the list and `common.loading.album` on the album page (no new key); the widget renders nothing while loading.

The widget (mounted in `App.jsx`) and the CD page each call the hook, so a CD page sends the query twice. Accepted: the Sanity CDN caches it and a shared store is not worth the code.

### Local config

`src/pages/MediaCd/cd-config.js` exports `albums` (array, one album) instead of `album`:

- slug `ensemble-kompopolex-vol-1`
- title unchanged
- cover `/assets/media-cd/cover.jpg`, replaced by the client's front cover (`Kompopolex_Cover_Front.png` from his Dropbox, 4556x4204), exported as JPEG about 1200 px wide, natural aspect ratio, no crop
- `descriptionPl` / `descriptionEn`: empty for now (the client will write them)
- links: the same eight Fuga URLs with the same actions (Apple Music stays `preAdd`, see goal 6). Apple Music uses service `applemusic` and the plain logo `logo-applemusic.svg` (from the same logo host as the others); the word "Pre-add" now comes only from the action text next to the logo. `logo-apple-preadd.svg` is removed: one logo per service.
- Prepared files for the builder: `/tmp/claude-1000/s/962551626227/scratchpad/cd-assets/cover.jpg` (1200x1107) and `/tmp/claude-1000/s/962551626227/scratchpad/cd-assets/logo-applemusic.svg`.

### Pages

Routes: `/media/cd` (list) and `/media/cd/:slug` (album), one page component for both, as `MediaRecenzje` does with `:id`. Unknown slug redirects to `/media/cd`. Scroll resets to top when the slug changes. Active tab "CD" on both.

**List** (`/media/cd`):
- Desktop: grid like Zdjęcia, three columns, tile width 300 px, starting at left 185 / top 276. Tile = cover (300 px wide, natural ratio, not cropped) and the title under it in the Zdjęcia tile title style. The whole tile is one link to the album page.
- Mobile: one column, tile = cover full content width and title.
- The list is shown even when there is only one album (the client asked for tiles).

**Album** (`/media/cd/:slug`):
- Desktop: the current layout: cover left (300 px wide, natural ratio), right column 520 px with the title (h1), then the description paragraphs when present, then the link tiles (two columns, logo + divider + action word, unchanged). A back link to the list above the cover, styled and worded like the back link on the Recenzje event page.
- Mobile: back link, cover, title, description, link tiles in one column (unchanged tiles).
- Description: split on blank lines into paragraphs; body text style as the review text on Recenzje. No description means no empty block.
- An album without links shows no list.

Footer placement follows the current CD page (content flow, not absolute).

### Widget

- Shows the first album of the source rule (newest published).
- Renders nothing when there is no album or while loading.
- Hidden on `/media/cd` and on every `/media/cd/...` path.
- The album title in the panel becomes a link to `/media/cd/<slug>`. Everything else stays.

### Translations

New key only for the back link text (reuse the Recenzje one if its wording fits). Existing `media.cd.listen|preAdd|shop` stay.

## Tests (TDD, Playwright e2e, written before the code)

Update `tests/e2e/pages/media-cd.spec.js` and `tests/e2e/pages/album-widget.spec.js`; desktop 1440x900 and mobile 390x844:

1. `/media/cd` shows one tile per album with cover loaded and title; the tile links to `/media/cd/<slug>`; no service links on the list page.
2. Clicking the tile opens the album page: title as h1, cover loaded, eight links with the right hrefs, logos loaded, action words PL and EN (Apple Music: Pre-add / Pre-Add); the Apple Music logo is `logo-applemusic.svg`.
3. Unknown slug redirects to `/media/cd`.
4. Back link returns to the list.
5. Cover is not cropped: rendered aspect ratio equals the image's natural ratio (within 1%).
6. Description: with config description empty, no description block exists. The paragraph split is covered by a check with a non-empty description (unit test of the split helper, or a test-only album in large test data; the builder picks the smaller).
7. Widget: absent on `/media/cd` and `/media/cd/<slug>`; on other pages the title links to the album page.
8. Sanity mode (`tests/e2e/sanity-mode/`), three tests. (a) Live data: `/media/cd` shows at least one tile and the widget appears; it asserts no title, so it keeps passing after a record is added. (b) Mocked empty result and (c) mocked 500, both with `page.route` on the Sanity query as `tests/e2e/sanity-mode/empty-data-resilience.spec.js` does: `/media/cd` shows the config album and the widget renders. (d) Mocked result with one album: the tile shows the mocked title and the cover `src` carries `w=1200`.
9. Sanity Studio builds (`npm run build` in `sanity-studio/`) with the new type.

Existing suites stay green (pre-commit hook runs build, lint and the full local and sanity projects).

## Rollout

1. Build on branch `feat/cd-albums-cms`, local commits, TDD.
2. Deploy site (`vercel --prod`, owner's yes needed), verify production desktop and mobile. Before any record exists, production shows the config album through the fallback: same content as today plus tiles and the new cover.
3. Deploy the Studio so the "Płyty" type appears (owner's yes needed).
4. First record: entered in the Studio by the client or the owner. Once a published record exists, production shows Sanity albums and the config album no longer appears. The first record must use the slug `ensemble-kompopolex-vol-1` (typed by hand instead of "Generate"), so links to the album page shared before that keep working.

## Open questions for the owner

1. Who creates the first `cdAlbum` record in production Sanity: the client by hand, or us?
2. May the Studio be deployed after the site, and by which command (`sanity deploy` or the Vercel `kompopolex-studio` project)?
3. English description: the client did not answer. Default: EN falls back to PL.

## Left to the builder

- Exact file split inside `src/pages/MediaCd/`.
- Whether the fallback helper lives in the hook file or next to the config.
- Typography details not named above: copy the nearest existing Media page.
