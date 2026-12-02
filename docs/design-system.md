# Victoria Diamonds front-end system

One stylesheet, one header, one footer, one product card. Everything below is enforced by `tests/design-system.test.cjs`.

## Layout of the repo
| Path | Purpose |
| --- | --- |
| `styles/tokens.css` | The only place raw colour, type, spacing, radius and motion values live. |
| `styles/base.css` | Reset, typography, buttons, forms, chips, breadcrumb, accordion. |
| `styles/shell.css` | Utility bar, header + mega-menu, mobile drawer, footer, cookie card. |
| `styles/catalogue.css` | Page hero, collection toolbar, product grid and card, enquiry pages, process timeline, newsletter. |
| `styles/product.css` | Product page gallery/panel and the configurator (choices, checkout form). |
| `styles/content.css` | Information, legal, journal, article and FAQ pages. |
| `styles/home.css`, `styles/pages.css` | Homepage; artist page. |
| `vd.css` | **Generated** from `styles/*.css` by `scripts/build-css.cjs`. Never edit directly. |
| `partials/header.html`, `partials/footer.html` | The shared shell. `scripts/sync-shell.cjs` copies them into every page between `<!-- vd:header:start/end -->` and `<!-- vd:footer:start/end -->` markers. |
| `shell.js` | Behaviour for the shell: language, mega-menu, drawer, cookie choice, search hand-off. |
| `fonts/` | Self-hosted Cormorant Garamond and DM Sans (Latin + Latin-ext). |

## Rules
- Colours come from tokens. `--gold` is for rules and active states; text in gold uses `--gold-ink`.
- Square edges everywhere. The only pill shapes are filter chips (`--r-pill`) and circular icon buttons.
- One hero (`.page-hero`), one toolbar (`.showcase-toolbar`), one card (`.vd-card`), one split block (`.split`).
- Studio renders on white sit on `--ivory-2` with `mix-blend-mode: multiply`. Photographs and concept art with their own backdrop use `.vd-card--photo` / `.gallery--photo` / `.page-hero__media--photo`.
- No modal opens by itself. The cookie choice is a small card, bottom-left.
- New text uses `data-zh="…"` for Traditional Chinese; `shell.js` swaps it. Older `data-i18n` keys still resolve through `translations.js`.

## Release
`node scripts/prepare-release.cjs` rebuilds `vd.css`, syncs the shell, normalises tag order, regenerates product pages / redirects / headers / sitemap, builds `dist/` (the only folder Netlify publishes) and runs the SEO checks. CI fails if the result differs from what is committed.

## Adding a page
1. Copy a page of the same kind (collection, article, information page).
2. Keep the two marker comments for header and footer; run `node scripts/sync-shell.cjs`.
3. Link only `vd.css` (plus `atelier-feedback.css` if the page shows wait states).
