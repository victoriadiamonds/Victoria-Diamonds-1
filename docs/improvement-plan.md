# Improvement plan: website + calculator

Status: **Phase 0 done (branch `phase-0/safety-net`), 2026-12-31.** Later phases are proposed.
Scope: `Victoria-Diamonds-1` (this repo) and `../calculator`.
Principles: **no visible UI change** unless a step says so; unify and refactor existing work; in the calculator, change as few internals as possible and focus on correctness and privacy.

Every phase ships on its own branch and pull request, and must leave tests and the release gate green. The phases are ordered by business risk, highest first.

---

## Findings this plan is based on

**Calculator (`../calculator`, Express on Render, `calculator-oofl.onrender.com`)**
1. Both GitHub repos are **public**: `victoriadiamonds/calculator` holds the full pricing engine (package matrices, diamond costs, tiers), and `victoriadiamonds/Victoria-Diamonds-1` holds the business notes.
2. The **staff calculator UI** (`index.html`, 150 KB) is served to anyone at the Render root. It embeds the pricing tables and the discount, profit-margin and design-fee controls.
3. Render also serves `natural-diamonds-data.js` publicly. Its header names the owner's source workbook and the supplier price list, and states the 10% reduction.
4. **The staff UI keeps its own copies of the pricing tables.** It holds inline copies of `PRODUCTS_BY_COLLECTION`, `DIAMOND_CARATS`, `TIERS`, `TIER_TO_PACKAGE`, `TYPE_LABELS` and `COLLECTION_TIERS`. Diamond and package prices agree, and the staff quote adds the 20% adjustment correctly (`computeSellingQuote`). However, a rough scan suggests the inline product list lacks the 10 Forever Bond bands (`874be58` / `eafa946`). Phase 0's parity test covers Daily Sparkle only; Phase 1c widens it to every collection before acting on this.
5. The staff UI's card-payment path calls `POST /create-payment-intent`, which **no longer exists** on the server (removed in `a69aa10`), so it always fails. `test-server.js` still tests that route.
6. CORS and CSP still allow `victoriadiamonds.github.io`, an old origin.
7. No CI. Orders are held in process memory, so a restart loses receipt lookups (already documented in `SECURITY.md`).
8. A secret scan of the working tree and of `.env` history found nothing committed.

**Website**
1. Website tests require the calculator at `../../calculator`, but it lives at `../calculator`, so 16 test files can't run.
2. Node isn't installed on this machine, so no test or the release gate can run locally.
3. **Dead code:** 29 of 34 root `.css` files and ~24 root `.js` files aren't linked by any page (`vd.css` is the consolidated sheet). Some unlinked JS is still loaded by tests.
4. The header and footer are copy-pasted into ~58 pages (5.6 KB + 6.3 KB each). Only 2 header variants exist, so this is consistent today but has to be edited by hand. `shell.js` mentions `partials/*.html`, which doesn't exist.
5. Cache-busting `?v=` values are hand-typed and inconsistent. `index.html` loads `daily-products.js`, `high-note-products.js`, `remaining-products.js`, `mens-products.js`, `design-rules.js` and `diamond-prices.js` **without** a version, so returning visitors can see stale product data or prices after a release.
6. `product-registry.js` joins five data files by product name, with three spellings of the same collection (`occasionalWear` / `occasionWear` / `high-note`).
7. Two translation systems: inline `data-zh` and the older `data-i18n` + `translations.js` (36 KB, loaded on most pages).
8. `images/` is 301 MB across 1,084 files: 221 MB PNG/JPG and 79 MB WebP. Single images go up to 3.6 MB. About 540 files (227 MB) aren't referenced by name anywhere, though some may be built from names in JS. `three.min.js` is 600 KB and used only on `customisation-process.html`.
9. SEO is already strong: every page has a description and canonical, product pages are pre-rendered at the edge, and the sitemap and redirects are generated and checked in CI. About 20 images lack `width`/`height`.
10. `TODO.md` is fully ticked and refers to a deleted page. Thirteen notes files sit at the root.

---

## Phase 0: Safety net — done

What was done (7 commits on `phase-0/safety-net`):
- Node 22.24.0 installed from the official nodejs.org package in `~/.local/node22` (no Homebrew build), and calculator dependencies installed. The calculator's own suite passes (45/45).
- Website tests now find the calculator at `../calculator` through `tests/calculator-root.cjs`, and skip with a clear reason when it is absent. **Website suite: 90 pass, 0 fail, 2 todo** (41 pass and 17 skipped without the calculator). CI now runs the whole suite.
- 36 stale tests were updated. Each update cites the deliberate commit behind it: the 20% selling-price adjustment (`92c0620`), Prism hue pricing (`2487db1`), natural halo accents (`319cff8`), pendants at Atelier (`3912d8f`), UK-only delivery (`32edfe5`), and the December redesign (`8e51042`).
- `scripts/baseline.cjs` records the product registry, generated files and 84 screenshots, and its comparison is deterministic.

Real bugs the revived tests found, both fixed:
- **Oval Rivière** offered 0.25–1.00 ct sizes that checkout rejects. The cause was a duplicate tennis schedule in `product-registry.js`.
- **The ten new Forever Bond bands** had no published starting price, so their structured data had no offer (fixed with `sync-calculator-prices.cjs`).

Needs the owner's confirmation (kept as `todo` tests):
- The December redesign removed the **Back control** from every page; `page-back.js` is now unused.
- It also removed the **For Furmom / For Furbaby** sections from the pet-lover page.

Original checklist:

- [x] Install Node 22, run `npm ci` in `../calculator`.
- [x] Fix the calculator path in the website tests (`../../calculator` → `../calculator`). Make the dependent tests **skip with a clear message**, rather than fail, when the calculator isn't present (CI, and once the calculator repo is private).
- [x] Record baselines: both test suites, the release gate output, and the `VDProducts` output as a JSON snapshot.
- [x] Add a **visual regression baseline**: screenshots of ~12 representative pages (home, one collection of each kind, product page in each mode, journal, a policy page) at mobile and desktop widths, in EN and zh-HK. Later phases must reproduce these pixel-for-pixel, which is how "minimal UI change" gets verified.

## Phase 1: Calculator privacy and correctness (highest business value)

**1a. Make the source private.** This is your action: I can't change repo visibility or sharing.
- Make `victoriadiamonds/calculator` private. Reconnect Render to the private repo (GitHub app access) and confirm a deploy still builds.
- Recommended: make `victoriadiamonds/Victoria-Diamonds-1` private too. Netlify deploys private repos on the free plan; the live site is unaffected.
- Note: going private doesn't remove copies already cloned or cached. The pricing tables have been public, so consider them seen.

**1b. Serve the staff calculator from Cloudflare Pages behind Cloudflare Access** (same pattern as `../tsume`).
- *Why not GitHub Pages:* `victoriadiamonds` is a personal account. GitHub Pages access control needs an Enterprise Cloud organization; otherwise Pages sites are always public, even from private repos.
- *Why not move the whole calculator to Cloudflare:* the server uses Express, pdfkit, axios and in-memory orders. Moving it to Workers would be a rewrite, which goes against "change as little internals as possible". **The API stays on Render** because the public storefront needs it. **Only the staff UI moves.**
- Steps:
  - [ ] Add `tools/deploy-staff.(sh|cjs)`. It copies `index.html`, `style.css`, `ever-shop.js`, `natural-selector.js`, `natural-diamonds-data.js`, `prism-controls.js` and `receipt-logo.png` into `dist/staff/`, writes a `_headers` file with a static CSP (no nonce needed), and deploys with `npx wrangler pages deploy` (plus a `--zip` option for drag-and-drop, as in tsume). It deploys a placeholder first; you enable Access (allow-list your staff emails, covering both `*.pages.dev` and preview URLs) **before** the real upload.
  - [ ] The staff UI's relative `fetch('/…')` calls switch to an API base read from `<meta name="calculator-api">`, the same pattern the website uses.
  - [ ] Server: add the Pages origin to CORS and `frame-ancestors`; drop `victoriadiamonds.github.io`.
  - [ ] Server: stop serving the staff UI at `/` and stop serving `natural-diamonds-data.js`. `/` returns a minimal page; `/health` and all storefront routes are unchanged. The storefront never loads that file; it uses the API.
  - Free tier: Cloudflare Zero Trust allows up to 50 users at no cost.
- *Optional, later:* staff discounts and margins are currently rejected by the server on purpose, pending "an authenticated staff workflow" (`SECURITY.md`). Cloudflare Access issues a signed JWT that the Render server could verify to allow staff-only adjustments. That's a server change, so it's listed here as a choice, not part of the plan.

**1c. One source of pricing truth.**
- [ ] A build step generates `dist/staff/pricing-data.js` from `pricing.js` and the JSON rule files. The inline copies in `index.html` are removed. This fixes the drift in finding 4 permanently, and `pricing.js` itself doesn't change.
- [ ] A parity test: the staff UI and `quoteDaily` produce the same total for every product × metal combination. (Phase 0 revived this for Daily Sparkle; extend it to every collection.)
- [ ] Remove the duplicate tennis option schedule in `product-registry.js` / `remaining-products.js`, the root cause of the Oval Rivière bug, as part of 2d.

**1d. Correctness fixes (small).**
- [ ] Remove or repair the dead `/create-payment-intent` card path (see Decisions), and delete `test-server.js`, which tests it.
- [ ] Remove `files2.zip`, an old July copy of the app.
- [ ] Add GitHub Actions running `npm test` + `npm run audit:security` on push.
- Order persistence (in-memory orders) stays a **documented known risk**. Fixing it is an internals change, so it's left to a separate decision.

## Phase 2: Website maintainability (unify and refactor, no visual change)

- [ ] **2a. Remove dead files.** For each unlinked `.css`/`.js`, check pages, tests, scripts and dynamic loads, then delete. Same for `test_modals.js`, `Untitled-1.txt` and the stale `TODO.md`. Expected: about 50 files gone, nothing visible changes.
- [ ] **2b. Single-source header and footer.** Create `partials/header.html`, `partials/header-<variant>.html` and `partials/footer.html`, plus `scripts/sync-partials.cjs`. Pages keep their inline copy, so there's still no runtime include and no SEO or JS cost, but the release gate rewrites the copies from the partials and a test fails if a page drifts. This makes `shell.js`'s comment true.
- [ ] **2c. Automatic cache-busting.** `prepare-release` stamps every local `<script>`/`<link>` with a content hash and replaces the hand-typed `?v=`. This fixes the unversioned product data on the homepage (finding 5).
- [ ] **2d. Product registry cleanup.** Collection aliases (internal key ↔ calculator key ↔ route ↔ page) go into one table that `product-registry.js`, the generators and the tests all read. The output must match the Phase 0 `VDProducts` snapshot exactly.
- [ ] **2e. One translation mechanism.** Move `data-i18n` keys to inline `data-zh` page by page, then drop `translations.js` from pages that no longer need it. Verified by the zh-HK screenshots.
- [ ] **2f. Tidy notes.** Move the root `*.md` notes into `docs/` and update the links in `CLAUDE.md`.

## Phase 3: Performance (no visual change)

- [ ] **3a. Images.** List the files that really are unused: by name, plus names built in JS (metal previews and the like), checked by crawling the built site. Move confirmed orphans out of the deployed folder; Git history keeps them.
- [ ] **3b. Recompress.** Recompress the largest PNG/JPG product and hero images at the same size (WebP, or tuned PNG/JPEG), checked visually. Target: roughly halve `images/`.
- [ ] **3c. Load `three.min.js` lazily** on `customisation-process.html`.
- [ ] **3d. Optional: split the catalogue data.** Collection pages load ~330 KB of raw JS, including the whole catalogue (`catalogue-data.js` alone is 135 KB). Measure first and decide after 2d.
- Not planned: rewriting Git history to shrink `.git` (561 MB). It's disruptive, and the history may be useful.

## Phase 4: SEO (already strong, small items)

- [ ] Add `width`/`height` to the ~20 images missing them, to prevent layout shift. No visual change.
- [ ] Check `aura-design-preview.html` and the Aura single-design pages: are they meant to be indexed?
- [ ] Re-run the release gate; it already enforces canonicals, sitemap and redirects.

## Phase 5: Mobile, conversion, consistency (audit and defect fixes only)

- [ ] Use the Phase 0 screenshots to look for overflow, overlap, tap-target and broken-link defects at 360–430 px, and fix only real defects.
- [ ] **Checkout correctness:** with the calculator present, run the existing quote/payment tests for every collection route against the real `quoteDaily`. Add an end-to-end smoke test against the local preview with payments blocked.
- [ ] **Consistency inside `vd.css`:** remove duplicate and overridden rules and gather repeated colours and spacing into custom properties. The pixel comparison must match.

---

## Order and size

| Phase | Size | Ships independently | Visible change |
|---|---|---|---|
| 0 Safety net | S | yes | none |
| 1 Calculator privacy and correctness | M | 1a → 1b → 1c/1d | staff tool moves URL |
| 2 Maintainability | L (6 PRs) | each sub-step | none |
| 3 Performance | M | each sub-step | none |
| 4 SEO | S | yes | none |
| 5 Audit and defects | M | yes | defect fixes only |

## Decisions needed from you

1. **Install Node 22 via Homebrew** on this machine? This is needed for everything else.
2. **Make both repos private** (you do this on GitHub), or just the calculator?
3. **Cloudflare:** do you have an account already (as used for tsume)? Which staff emails get access to the staff calculator?
4. **Staff card payment** (`/create-payment-intent`, currently broken): remove it from the staff tool and keep payment links only (recommended, smallest change), or restore the route?
5. **Staff discounts and margins via the Cloudflare Access JWT**: in scope now, or later?
