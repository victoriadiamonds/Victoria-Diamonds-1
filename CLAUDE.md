# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Static, hand-written HTML/CSS/JS storefront for Victoria Diamonds (UK bespoke diamond jewellery), deployed on Netlify. Netlify publishes `_site/`, which `scripts/build-site.cjs` assembles from an allowlist (root pages, scripts, stylesheets, PDFs, the EVER font, `images/`, `fonts/`, `assets/`, `documents/`), so notes, tests and scripts are never public. A new kind of public file must be added to that allowlist. There is no framework, bundler or package.json at the root. Node 22 (`.nvmrc`) is used only for build scripts and tests.

## Commands

```sh
node scripts/prepare-release.cjs          # release gate: regenerates product HTML, _redirects, _headers, sitemap.xml, then runs tests/seo-release.test.cjs
node --test "tests/*.test.cjs"            # all tests (a bare directory argument does not work on Node 22)
node --test tests/product-pages.test.cjs  # one test file
node --test --test-name-pattern="unique stable links" tests/product-pages.test.cjs   # one test
node scripts/sync-calculator-prices.cjs   # refresh published price snapshot after calculator pricing changes
node scripts/baseline.cjs capture         # before a refactor: record products, generated files, 84 screenshots (.baseline/, gitignored)
node scripts/baseline.cjs compare         # after: must report no differences (needs Google Chrome; --no-screens to skip)
# baseline options: BASELINE_PAGES=a.html,b.html  BASELINE_LANGUAGES=en  BASELINE_VIEWPORTS=mobile  BASELINE_DIR=<dir>  SITE_DIR=_site (serve the built site)
```

- Netlify runs `prepare-release.cjs` as the build command; GitHub Actions (`.github/workflows/seo-checks.yml`) runs it plus the full test suite, and fails if `_redirects`, `_headers` or `sitemap.xml` differ from what's committed. **After adding, removing or renaming a product or public page, run the gate and commit the regenerated files with the source change.**
- `_generated/` is disposable build output (gitignored).
- Checkout tests need the separate **calculator** repo, found by `tests/calculator-root.cjs` at `../calculator` (or `CALCULATOR_ROOT`). Without it they are skipped, not failed (as in CI). Its checkout totals include a 20% selling-price adjustment (`delivery-pricing.js`); compare with `selling()` from that helper, never the raw `computePricing().finalTotal`.
- Expected values in tests should follow a deliberate calculator or site commit; cite it in a comment when updating one. Unconfirmed redesign removals are kept as `todo` tests.

## Architecture

**Product data pipeline (read in this order).** Product data is plain browser scripts that attach globals to `window`. Tests and build scripts load them the same way, by evaluating them in a `vm` context with a stub `window`/`document`:
1. `catalogue-data.js` → `window.VDCatalogueGroups`: display catalogue (names, images, details, historic display prices).
2. `daily-products.js`, `high-note-products.js`, `remaining-products.js`, `mens-products.js`: checkout presets (calculator IDs, diamonds, routes) per collection.
3. `product-registry.js` → `window.VDProducts`: joins the two into the canonical product list with a stable `id`, `mode` (`custom` | `silver` | `enquiry`), collection metadata, URLs (`product.html?item=<id>`, `&lang=zh-HK` for Chinese) and navigation groups. Internal collection keys differ from public names (e.g. `occasionalWear` = High Note, `singleLady` = Aura).
4. `design-rules.js`, `diamond-catalogue.js`, `diamond-prices.js`, `product-schema.js`: public details, starting prices and JSON-LD.

**Product pages.** One template, `product.html`, serves every product. `scripts/generate-product-html.cjs` pre-renders full HTML per product into `_generated/product-pages.mjs`, and the Netlify edge function `netlify/edge-functions/product-seo.js` serves it on `/product.html` so crawlers get the content without running JS. Unknown IDs get a real 404 + noindex. In the browser, `product-page.js` + `daily-checkout.js` mount the checkout on top.

**Pricing and payments are server-owned.** `daily-checkout.js` posts to the external calculator API (`https://calculator-oofl.onrender.com`, overridable via `<meta name="checkout-api">`). The server decides prices, rejects stale totals and creates emailed payment links. Prices in this repo are display snapshots, not authoritative. See `docs/PRODUCT-PAGES.md` for owner-confirmed rules (e.g. Celestia Broche, Éternelle Broche and Lunaria Tiara are appointment-only; never reconcile physical specs from price arithmetic; total carat weights in catalogue data are not per-stone sizes).

**Pages and shared shell.** Each top-level `*.html` is a standalone page. The header and footer (including the cookie banner and WhatsApp button) are written inline between `<!-- vd:header:start/end -->` / `<!-- vd:footer:start/end -->` markers, but their single source is `partials/`: edit there, run `node scripts/sync-partials.cjs`, and the release gate fails if a page drifts. The homepage alone gets the EVER wordmark (`<!-- vd:slot:ever -->`). `shell.js` adds language switching, navigation, the mobile drawer and the cookie choice. Local script and stylesheet references carry `?v=<content hash>`: after changing an asset run `node scripts/stamp-assets.cjs` (the release gate fails on a stale hash). Never hand-edit `?v=`.

**Bilingual (English / Traditional Chinese, `zh-HK`).** Page copy is translated inline: `data-zh="…"` (plus `data-zh-label` / `data-zh-placeholder`), applied by `shell.js` as plain text; scripts use a `t(en, zh)` helper. `translations.js` now only holds Chinese product names (`product-<name>`), read by the product card, catalogue and product page scripts. New copy needs a Chinese translation.

**CSS.** `vd.css` is the consolidated stylesheet linked by almost every page. A few pages also link page-specific sheets (`daily-checkout.css`, `metal-preview.css`, `atelier-feedback.css`, `customisation-process.css`). **Most other `*.css` files at the root, and many root `*.js` files, aren't linked by any HTML page** and are left over from before consolidation. Before editing a file, check it's actually loaded (`grep -l "<file>" *.html`). Some unlinked JS is still loaded by tests, so check `tests/` too before deleting anything.

**SEO.** Canonical URLs keep the `.html` extension (Netlify pretty URLs are disabled), and extensionless aliases 301 to them. Journal articles are static `journal-*.html` pages that the sitemap generator discovers automatically. See `docs/SEARCH-SETUP.md`.

## Project notes

`docs/` (`PRODUCT-PAGES.md`, `SEARCH-SETUP.md`, `RING-UPDATE-NOTES.md`, `ordering-audit-*.md`, `improvement-plan.md`, etc.) records owner decisions and implementation history. Read the relevant note before changing that area.
