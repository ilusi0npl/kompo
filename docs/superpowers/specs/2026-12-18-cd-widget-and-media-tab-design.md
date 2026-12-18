# CD promotion: floating widget and Media "CD" tab

Date: 2026-12-18
Source: change request from Jacek (Fundacja Kompopolex), email of 2026-12-18.

## Intent

Promote the album "ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka" on kompopolex.pl.
Visitors reach the streaming and shop links from any page, and the album has a permanent place in the Media section.

Reference page: https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka

## Goals

1. A floating widget on every page, desktop and mobile, that slides out from the right screen edge and lists the album's service links.
2. A "CD" tab in the Media section, placed before "Zdjęcia".

## Non-goals

- No Sanity schema or CMS editing in this change. Album data lives in a config file; moving it to Sanity is a follow-up if the user asks for it.
- No multi-album model. One album.
- No audio player, no track previews.
- No change of the default Media tab: `/media` stays Zdjęcia.
- No refactor of the duplicated tab lists into one shared source.
- No pre-save API integration; the links go to the Fuga redirect URLs.

## Anti-goals

- The widget must not open by itself.
- The collapsed tab must not cover the right-side desktop navigation (starts at x 1265 in the 1440 layout). It stays inside the right margin, x above about 1380.
- The widget must not show above the open mobile menu.
- The expanded panel may cover content and the navigation, because the visitor opened it.
- The widget must not break in high-contrast mode.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| A | Own React component with the album cover and service buttons | Matches the site style, works with scale transform and high contrast; most code |
| B | Iframe of the Fuga page (no `X-Frame-Options` or CSP blocks it) | Least code; foreign look, Fuga cookie banner inside, poor on mobile |
| C | One button that opens the Fuga page in a new tab | Simplest; not the "rectangle with links" Jacek asked for |

Picked: **A** (user decision, 2026-12-18).

## Design

### Data

One file, `src/pages/MediaCd/cd-config.js`, used by the widget and the CD page in every environment (my call: config over Sanity, because the request is one album and the project forbids Sanity changes without an explicit request; the user has not confirmed this yet).

Content: `title`, `cover` (asset in `public/assets/media-cd/`), `links[]` (`service`, `url`) with the 8 Fuga redirect URLs. Description text, if Jacek supplies one, goes into `src/translations/media.js`.

The album title is a proper name and is not translated. Because the data is static, there is no loading or empty state.

### Floating widget

- Component `src/components/AlbumWidget/`, mounted once in `src/App.jsx` inside `BrowserRouter`, rendered through `FixedPortal` into `#fixed-root`.
- Collapsed state: a narrow vertical tab on the right edge, vertically centered, labelled "CD". It is a `<button>` with `aria-expanded`.
- Expanded state: a panel slides in with the cover, the title and one button per service. Each button opens its link in a new tab.
- Starts collapsed. Open or closed state is kept in `sessionStorage`. Escape and a close button collapse it.
- Sets `pointer-events: auto` on itself, because `#fixed-root` has `pointer-events: none`.
- Not rendered on `/media/cd`, where the page already shows the same links (my call).
- Stacking: the MobileMenu dialog (z-index 9999, portalled into `#mobile-menu-root`, which comes after `#fixed-root` in `index.html`) paints above the widget, so no extra work is needed.
- Scale: the widget mounts outside every page, so no FixedLayer passes it `scale`. It computes its own: `innerWidth / 1440` above the 768 breakpoint, `innerWidth / 390` at or below it, updated on resize.
- High contrast, two existing rules in `src/index.css` to work with:
  - `#fixed-root > *` gets a `filter`, which makes that element the containing block for fixed descendants. The widget's outermost element is itself the fixed element; nothing inside it is `position: fixed`.
  - `#fixed-root > div[style*="background-color"]` forces a `#FDFDFD` background. The widget sets its background through a CSS class, not an inline style, and gets its own high-contrast rule.
  - `#fixed-root > * *` filters every descendant too, so filters stack on nested elements such as the cover image. The widget's high-contrast rule sets `filter: none` on its inner elements, as `.controls-container` does.
- UI strings (tab label, close `aria-label`, panel heading) go into `src/translations/common.js`, PL and EN.

### Media "CD" tab

- Route `/media/cd` in `src/App.jsx`, page `src/pages/MediaCd/` (`index.jsx`, `DesktopMediaCd.jsx`, `MobileMediaCd.jsx`).
- Content: cover, title, description, service buttons.
- `MediaCd/index.jsx` renders `MediaFixedLayer` with `activeTab="cd"`, as `MediaRecenzje/index.jsx` does with `"reviews"`.
- Tab order: CD, Zdjęcia, Wideo, Recenzje.
  - Desktop: `TABS` in `src/pages/Media/MediaFixedLayer.jsx` becomes four entries, with a new `{ key: 'cd', to: '/media/cd' }` first, at `left` 185, 405, 625, 845. The same change goes into the hand-written copy in `src/pages/MediaWideo/MediaWideoFixedLayer.jsx`.
  - Mobile: add the entry to `navLinks` in `MobileMedia.jsx`, `MobileMediaWideo.jsx`, `MobileMediaRecenzje.jsx` and the new mobile page. Four labels do not fit at the current `navLinksGap={40}` and `navLinksFontSize={20}` (estimated row of about 404px in a 390px layout). Use a gap of 24 on all four pages; drop the font to 18 only if the measured row still overflows.
- Translations: `common.tabs.cd` in PL and EN, page strings in `src/translations/media.js`.

### Tests (written first, must fail)

- `tests/e2e/pages/media-cd.spec.js`: tab visible and first in order on desktop and mobile, the four mobile tabs fit inside the viewport, page shows the album and its links, `/media` still opens Zdjęcia.
- `tests/e2e/pages/album-widget.spec.js`: widget present on several pages, opens and closes, links have the right targets, the collapsed tab does not overlap the right-side navigation, the widget is not visible above the open mobile menu, the widget is visible in high contrast.
- Existing specs that assert on Media tabs get updated for the fourth tab.

## Constraints

- No Figma design exists for either element. Styling follows the existing Media pages and the Recenzje tab.
- Sanity is not touched.
- No Vercel deploy without the user's confirmation.

Status: approved by the user on 2026-12-18, including album data in a config file, not Sanity.

## Open questions for Jacek

1. Does the CD tab need more than cover, description and links (track list, credits, booklet)?
2. Which side and height for the collapsed tab, if the right edge, vertically centered is not what he pictured?
3. Is the album already released? The Fuga page shows "Listen" for most services and "Pre-Add" only for Apple Music, with no date.

## Left to the builder

- Exact widget dimensions, colors and animation timing, within the existing site style.