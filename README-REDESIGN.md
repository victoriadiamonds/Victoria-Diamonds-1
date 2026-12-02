# Front-end redesign: what changed

Branch: `redesign/foundation` (all work is uncommitted; nothing has been pushed).
Origin: the critical review in `docs/frontend-professional-review.md`, which also holds a status table for each recommendation.

Scope: design, layout and structure only. **All copy and claims were left untouched** (heritage claims, "55% off", "63% faster", templated testimonials). Logo and photography need external input and are not changed.

---

## 1. Summary

| Area | Before | After |
|---|---|---|
| CSS | ~30 overlapping files (victoria-diamonds, atelier-theme, desktop-storefront, mobile-atelier, and others) | One tokenised design system in `styles/*.css`, bundled to `vd.css` |
| Header / footer | Injected by several JS files, different on each page | Static partials synced into every page |
| Navigation | Inconsistent per page | One mega-menu (desktop) and drawer (mobile) |
| Product card | Opened in a new tab, mixed styles | One `vd-card` component everywhere |
| Collection / product / banner pages | Each styled differently | Unified `.page-hero` and shared grid |
| Fonts | External | Self-hosted Cormorant Garamond + DM Sans (`fonts/`) |
| Images | 35 heavy PNGs | Converted to WebP, references updated |
| Deploy | Repo root published | Built `dist/` published |

---

## 2. Design system

- **Tokens** (`styles/tokens.css`): ivory palette (`#fbf8f3`), ink, gold / gold-ink, spacing, radii and type scale.
- **Shape**: square corners everywhere except chips (`--r-pill`).
- **Studio renders**: white-background images use `mix-blend-mode: multiply` over `--ivory-2`. Images with their own backdrop use `.vd-card--photo`, `.gallery--photo` and `.page-hero__media--photo`.
- **Files**: `tokens`, `base`, `shell`, `catalogue`, `product`, `content`, `home`, `pages` (artist) and `fonts`, bundled by `scripts/build-css.cjs` into `vd.css`.
- Documentation: `docs/design-system.md`.

## 3. Shared shell

- `partials/header.html` and `partials/footer.html` are copied into every page between `<!-- vd:header:start/end -->` and `<!-- vd:footer:start/end -->` markers by `scripts/sync-shell.cjs`. The script also updates the `vd.css?v=` and `shell.js?v=` cache-busting hashes.
- `shell.js` provides:
  - EN / zh-HK language switching (`data-zh`, `data-zh-label`, `data-zh-placeholder`, `data-i18n`)
  - mega-menu with hover, keyboard and Escape handling
  - mobile drawer with focus trap
  - cookie card (essential / all, stored in `vdCookieConsent`)
  - search hand-off to `view-catalogue.html?search=1`
  - skip-link target and `aria-current` for the current page
- The footer includes the cookie card, WhatsApp button and a "Download catalogue" link.

## 4. Pages

- **Homepage** (`index.html`, `home.js`): new dark hero, benefits row, category tiles, featured product rail, collection tiles, bespoke / story / craft sections, Christmas band, reviews, journal teasers and visit block. It has a single `<h1>`.
- **All pieces** (`view-catalogue.html`, `catalogue-page.js`): one filterable grid built from the product registry. Filters are type, collection, price, search and sort, stored in the URL (`?type=&collection=&q=&max=`).
- **Collections**: every collection page uses `.page-hero`, `#collectionHost` and `.collection-note`. This includes prism, white diamond, aura and the other collection pages.
- **Product page** (`product.html`, `product-page.js`): moved to the shell. Breadcrumbs no longer contain literal slashes. The page reloads on language change.
- **Customisation process**: restored the original interactive eight-stage dial with the 3D jeweller's loupe (`customisation-process.js`, `three.min.js`), inside the new header, footer and colours. The Tailwind runtime is gone: the utility classes it generated are baked into a scoped `customisation-process.css`. The loupe shows a single oval diamond; the cut-comparison controls were removed. The language follows the site toggle.
- **Content pages**: info, legal, journal and FAQ pages, plus corporate and newsletter, are migrated to the shell and `content.css`.
- **`404.html`** added.
- **Product cards** (`product-cards.js`): `a.vd-card` with image, name, meta and "From £…". They open in the same tab.
- **Natural / lab-grown choice** (`natural-shopping.js`): the modal is replaced by an inline toggle. It defaults to lab-grown and is hidden for enquiry-only pieces.
- **Loading** (`atelier-feedback.*`): the page-load overlay is replaced by a plain spinner.

## 5. Build and deploy

- `scripts/build-dist.cjs` copies the site into `dist/` and checks that every local reference exists. `netlify.toml` now sets `publish = "dist"`.
- `scripts/prepare-release.cjs` now runs, in order: sync-shell, normalise-html, the generators, build-dist, then the SEO tests.
- `scripts/normalise-html.cjs` enforces a consistent attribute order and bare boolean and `data-*` attributes.
- `.gitignore` now ignores `dist/`.
- `.github/workflows/seo-checks.yml` now checks `git diff --exit-code -- vd.css '*.html' _redirects _headers sitemap.xml`.
- `scripts/generate-seo-routing.cjs` finds canonical links regardless of attribute order. `scripts/generate-product-html.cjs` uses the new breadcrumb.

## 6. Removed

- About 30 legacy CSS files and about 23 legacy JS files (storefront header, desktop-storefront, atelier-theme, mobile-atelier, page-back, landing-page, per-collection scripts and others).
- `assets/` (the old Tailwind / three.js process page).
- Stray files: `Untitled-1.txt`, `TODO.md`, `MOBILE-UX-UPDATE-2026-10-21.md`, `test_modals.js`.
- `tests/page-back.test.cjs` and `tests/newsletter-state.test.cjs`, which covered removed features.
- Internal notes moved to `docs/notes/`.

## 7. Tests and verification

- Baseline before the work: 34 tests passing.
- Now: 55 tests, 31 pass and 24 fail. All 24 failures need the sibling `~/Desktop/calculator` repo, which isn't present here. The baseline had 25 such failures.
- 8 tests for removed features were deleted. 4 tests were added in `tests/design-system.test.cjs`.
- `node scripts/prepare-release.cjs` passes (SEO tests 4/4).
- Checked in headless Chrome: 66 page variants at 390 px and 1440 px, plus 320, 768 and 1024 px spot checks. There were no JS errors, horizontal scroll, stray modals or broken images. zh-HK rendering and contrast were also checked.

## 8. Known limitations

- **Safari / Firefox not tested.** I only rendered in Chrome. The `upgrade-insecure-requests` CSP directive was removed from `index.html` and `newsletter.html` after a "malformed page" report on the local preview.
- Product pages show "We could not confirm the price" locally because the price service is unreachable.
- There is no bag or basket.
- The product page loads about 758 KB of JS, of which `diamond-catalogue.js` is 392 KB.
- `Catalogue.pdf` is 70 MB. It is still linked from the footer.
- Logo and photography are unchanged and need your input.
- Heritage claims and testimonials are unchanged by decision.

## 9. Before merging

1. Check a Netlify deploy preview. The publish directory changed to `dist/`.
2. View it on a real phone.
3. Review copy and claims.
4. Commit and open a PR. Nothing is committed yet.

## 10. Preview locally

```sh
node scripts/prepare-release.cjs      # rebuild dist/ and run SEO tests
cd dist && python3 -m http.server 8080 --bind 127.0.0.1
```

Then open http://127.0.0.1:8080/index.html. Use a server, because `file://` won't work.
