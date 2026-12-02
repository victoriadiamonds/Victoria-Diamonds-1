# Victoria Diamonds: Critical Front-End Review & Professionalisation Plan

_Review date: 2026-12-01. Scope: visual design, UX and content as the customer sees them. Code quality is mentioned only where it directly causes visual problems._

Evidence: headless-Chrome renders at 1440px and 390px of `index`, `daily-sparkle`, `aura-collection`, `silver-collection`, `our-story`, `journal`, `faq`, `customisation-process`, `product.html?item=silver_everyday_ring` and `aura-round-solitaire-pendant`, plus a read-through of the HTML, CSS and JS.

---

## 0. The diagnosis in one paragraph

The site doesn't look budget because of any single page. It looks budget because **there is no single design system**. Every page is a stack of patch stylesheets: `index.html` loads **17 CSS files**, including `mobile-home-refresh.css`, `mobile-home-lens.css`, `homepage-priorities.css`, `desktop-storefront.css`, `atelier-theme.css` and `mobile-atelier.css`. Across the CSS there are **653 `!important` declarations, 183 distinct hex colours and about 15 different border-radius values** (0, 4, 8, 12, 14, 16, 18, 20, 24, 26, 28, 30, 999px, 50%). There are **5 different footers** (`site-footer`, `info-footer`, `catalogue-footer`, a Tailwind footer on `customisation-process.html`, and a bare `<footer>` on `product.html`/`journal.html`), and one page (`customisation-process.html`) runs on Tailwind with its own header. Mobile and desktop show different homepages.

The result has every hallmark of a site built prompt by prompt: each section looks fine on its own, but nothing agrees with anything else. On top of that sit **product imagery that is 100% CGI render** ("studio design visualisation" in the alt text), **identical £1,375 prices on almost every ring**, **discount-shop claims** ("55% Off Retail", "63% faster"), **testimonials that cite collections that don't exist**, and **three interruptions on first load** (cookie bar, newsletter modal at 5s, and a diamond-choice modal on product pages).

Fix the foundation first (Priority 0), then brand and imagery (Priority 1), then the page templates (Priority 2), then polish (Priority 3–4). Redesigning individual pages before Priority 0 is done will reproduce the same patchwork.

---

## Priority 0: Foundations (must be done first; everything else depends on it)

### P0.1 Remove the interruption stack on first visit
What a first-time visitor sees today:
- A full-width dark **cookie bar** with 4 pill buttons ("Accept all cookies", "Only essential cookies", "Cookie policy", "Privacy policy") covering the bottom 90px of the hero product grid.
- A **"JOIN THE VICTORIA DIAMONDS COMMUNITY" newsletter modal** that opens automatically 5 seconds after load (`victoria-diamonds.js` ~line 1150, `delay = 5000 - performance.now()`). On a 390px render the modal ran off the right edge of the screen (verify on a real device).
- A second inline newsletter form ("Stay close to the collection") lower on the same page.
- On product pages, a **"Choose your diamonds." modal opens on load**, even for a £79 silver ring, where the "natural diamonds" option just says "By appointment".

Actions:
1. Delete the auto-opening newsletter modal entirely. Keep one newsletter form, in the footer. If a capture pop-up is a business requirement, trigger it only on exit intent or after 50% scroll on a second page view, never on the first page, and never on mobile.
2. Redesign the cookie banner as a small card in the bottom-left corner (max-width 420px on desktop, full-width bottom sheet on mobile). Give it 2 buttons ("Accept all", "Essential only") and one inline "Cookie settings" text link. Remove the policy pill buttons.
3. Remove the on-load "Choose your diamonds" modal from `product-page.js`. Replace it with an inline segmented control ("Lab-grown | Natural") inside the product options. Don't show it at all for silver/fixed-design pieces where natural isn't purchasable online.
4. Done when: loading any page in a fresh session shows no modal, and the cookie card covers no more than about 15% of the viewport.

### P0.2 One design system: tokens and components
Even though code quality is secondary, this item is the root cause of the visual inconsistency, so it has to be fixed.

1. Create `styles/tokens.css` with CSS custom properties only:
   - **Colour (max ~10 tokens):** `--ivory` (page bg), `--ivory-2` (alt section bg), `--ink` (text), `--ink-2` (secondary text, must pass 4.5:1 on ivory), `--line` (hairlines), `--gold` (single accent, muted and used sparingly), `--gold-ink` (gold text at accessible contrast), `--white`, `--danger`, `--success`. No other hex values allowed anywhere.
   - **Type scale:** `--fs-display` (56–64px), `--fs-h1` (44), `--fs-h2` (32), `--fs-h3` (24), `--fs-h4` (19), `--fs-body` (16), `--fs-small` (14), `--fs-micro` (12). Use fluid `clamp()` for display/h1/h2. Line heights: 1.1 for display, 1.2 for headings, 1.6 for body.
   - **Spacing:** a 4/8-based scale (`--s-1`=4 … `--s-10`=128). Section vertical rhythm: 96px on desktop, 64px on mobile, the same on every page.
   - **Radius:** pick ONE philosophy. Recommended for luxury: `--r-0: 0` for cards, images, inputs and modals; `--r-pill: 999px` only for filter chips. Delete every 12/14/16/18/20/24/26/28/30px radius.
   - **Shadow:** none, or one very subtle shadow for the bag drawer and menus. Remove all glow and skeuomorphic shadows (the "Silver" button, the customisation dial).
   - **Motion:** `--ease: cubic-bezier(.2,.7,.2,1)`, durations 150/250/400ms.
2. Create `styles/components.css` with exactly one implementation each of: button (primary, secondary, text-link), input/select, chip, product card, section header, accordion, breadcrumb, modal/drawer, badge, price.
3. Create `styles/layout.css` with the container (max-width 1320px, 24px gutters on mobile, 48px on desktop) and a 12-column grid.
4. Migrate page by page, then **delete** the patch files: `atelier-theme.css`, `atelier-feedback.css`, `desktop-storefront.css`, `desktop-collection-layout.css`, `homepage-priorities.css`, `mobile-atelier.css`, `mobile-browsing.css`, `mobile-home-lens.css`, `mobile-home-refresh.css`, `shopping-navigation.css`, `collection-heroes.css`, `collection-showcase.css`, `editorial-storefront.css`, `corporate-mobile-spacing.css`, `silver-studio.css` and the matching `*.js` files that only exist to patch layout (`mobile-home-lens.js`, `mobile-atelier.js`, `desktop-storefront.js`, `atelier-theme.js`, `mobile-browsing.js`). Fold anything still needed into the component files.
5. Target: **≤ 4 stylesheets per page** (tokens, base+layout, components, page-specific if truly needed), **zero `!important`** outside utility overrides, **zero hard-coded hex values** outside `tokens.css`.
6. Remove stray fonts: `Arial` (≈20 occurrences), `Montserrat`, `Georgia`. Only Cormorant Garamond and DM Sans remain.

### P0.3 One header and one footer, rendered as static HTML
- The header is injected by `storefront-header.js`, with a hack that adds `vd-header-starting` and removes it after 1000ms. That's a visible layout flash. `customisation-process.html` has a completely different header (a gold-bordered EN select box and a "Contact our atelier" pill).
- There are 5 footer variants. `faq`, `our-story` and `product` use a one-line link footer; the homepage has a large dark footer; `customisation-process` uses a Tailwind footer.

Actions:
1. Write the header and footer once as HTML partials (`partials/header.html`, `partials/footer.html`). Add a step to `scripts/prepare-release.cjs` that injects them into every page at build time (the repo already has Node build scripts, so no framework is needed). No JS-built navigation, no start-up animation class.
2. Every one of the 59 HTML pages gets the identical header and footer, including legal pages, journal articles and the customisation process page.
3. Done when every page's header and footer are byte-identical after build, and nothing visibly shifts on load.

### P0.4 One responsive layout, not separate mobile and desktop sites
On the 390px render, the homepage drops the desktop H1 ("Bespoke Diamond Jewellery, Designed in London") and shows a different hero ("Jewellery, made for you."). It also adds stray links ("Our story", "Reviews", "About & help") and an almost-empty footer ("© 2026 Victoria Diamonds", "Explore collections ↑", two icons). It's a different page.
1. Build every template mobile-first with the same content order on all widths; only the layout changes.
2. Test at 375, 390, 768, 1024, 1280 and 1440px. Check for horizontal overflow: the 390px renders showed content clipped on the right (header "Silver" pill, product cards, testimonials, cookie buttons). Confirm in Chrome DevTools device mode with `document.documentElement.scrollWidth > innerWidth`, and fix the root cause. Don't paper over it with `overflow-x:hidden`.

### P0.5 Stop publishing internal files
`netlify.toml` publishes `"."`, the repo root. That makes `TODO.md`, `ADDITIONAL-COLLECTIONS.md`, `DAILY-CHECKOUT.md`, `HIGH-NOTE-CHECKOUT.md`, `MOBILE-UX-UPDATE-2026-10-21.md`, `PRODUCT-PAGES.md`, `PRODUCT-PHOTOGRAPHY.md`, `RING-UPDATE-NOTES.md`, `SEARCH-SETUP.md`, `JOURNAL-GUIDES-NOTES.md`, `Untitled-1.txt`, `test_modals.js`, `docs/`, `tests/`, `scripts/`, `revised-collections.json` and similar files publicly reachable.
1. Move the site into a `site/` (or `public/`) folder, or have `prepare-release.cjs` copy only the shipping files into `dist/`, and publish that.
2. Delete `Untitled-1.txt` and `test_modals.js` from the repo.

---

## Priority 1: Brand identity and imagery (the biggest jump in perceived quality)

### P1.1 Logo and wordmark
Today the logo is live text, "Victoria" in gold and "Diamonds" in black, with a 9px tagline "Lab-grown & Natural Diamonds" underneath. Two-tone text logos with tiny taglines are a classic template look. A "VD" monogram exists, but only baked into a promotional image on the homepage.
1. Commission or produce a proper **SVG wordmark**: one colour (ink), with letter-spacing tuned optically. Make a monogram version (VD) for favicon, social avatar and small placements.
2. Remove the tagline from the header lockup. Say "Lab-grown & natural diamonds" in the hero copy or trust bar instead.
3. Regenerate `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` and OG images from the monogram.

### P1.2 Header navigation
Current header: Back button · logo · Collections ▾ · Corporate gifts · Customisation Process · Discovery ▾ · Book appointment (underlined) · native `EN ▾` select · Instagram icon · WhatsApp icon · a glossy metallic **"Silver" pill**.
Problems: the "Back" button (browsers already have one, and no premium site does this), the skeuomorphic "Silver" button that looks like a 2010 iOS control, a native `<select>` for language, social icons in the primary nav, and "Customisation Process" / "Corporate gifts" as top-level items.
1. Remove the "Back" button from every page (`page-back.js`, `page-back.css`). Use breadcrumbs on collection, product and article pages.
2. Remove the "Silver" pill. Silver goes inside the shop menu (see P1.5).
3. New IA, suggested: **Engagement Rings · Fine Jewellery ▾ · Bespoke · Collections ▾ · Journal**, with icons on the right for Search, Appointment (calendar icon plus "Book" label) and Bag. Language becomes a quiet text toggle "EN / 中文" in the top utility bar or footer, not a native select.
4. Move Instagram and WhatsApp to the footer. Keep WhatsApp reachable as a contact option on product pages and the contact block.
5. Build a proper **mega-menu** for Fine Jewellery: columns by category (Rings, Earrings, Necklaces & Pendants, Bracelets, Men's), by metal, and by price band, plus one editorial image tile. Plain text lists in a dropdown read as cheap.
6. Add a thin top announcement bar for a single message, e.g. "Complimentary insured UK delivery · Hatton Garden atelier". Use only claims you can stand behind.
7. Make the header sticky with a slim condensed state on scroll, a white/ivory background and a 1px hairline.

### P1.3 Colour and visual tone
- The page backgrounds use several near-identical creams (`#f7f4ee`-ish, `#fffbf4`-ish, beige-pink panels). Product renders sit on **pure white** squares inside **cream cards with 1px borders**, a box in a box in a box.
- The Christmas banner is a saturated burgundy/oxblood block with a different italic display style. It overpowers the page and doesn't belong to the palette.
- The collection hero subtitles ("Effortless elegance…", "Selected pieces from the Aura Collection…") are in a low-contrast pinkish beige that likely fails WCAG AA.
- Footer column headings are gold and "Visit & connect" links are orange-gold, while body links are ink. The diagonal light-ray shading on the dark footer is a decorative template effect.

Actions:
1. Pick ONE page background (ivory) and ONE alternate section background. Product imagery backgrounds must match the card background exactly (see P1.4).
2. Restyle seasonal campaigns (Christmas) inside the palette: an ivory or ink background, a seasonal photograph, standard type. The season comes from the photo, not from a red block.
3. Gold is for small accents only (active nav underline, a rule, an eyebrow). Never for body links or whole headings in the footer.
4. Plain ink footer, or ivory with a top hairline. Remove the ray gradient.
5. Run every text/background pair through a contrast checker; fix anything under 4.5:1.

### P1.4 Product imagery (the #1 "budget" signal)
Every product image is a CGI render (the alt text literally says "studio design visualisation"). Renders are fine, but here:
- every ring is shown from the same front angle, in the same yellow gold, at the same scale, on pure white
- there's only one image per product (the PDP says "Select the photograph to view it in full. Original design shown.")
- there's no on-hand, on-model or lifestyle photography for products
- collection heroes are renders on a grey gradient that clashes with the cream page (Daily Sparkle, Aura, Silver)
- `images/` is **295 MB**, with **151 PNGs**, several **2–3.7 MB** (`77.png`, `4.png`, `80.png`, `victoria-diamonds-hero-02.png`, `hideo-link-charm-worn.png`), and many files named just by number (`10.png` … `80.png`)

Actions:
1. **Per product, minimum 4 images:** front (hero), 45° three-quarter, side profile (shows setting height), and on-hand/on-model (render composite or real photo). Ideally add a 360° spin or 5–8 second video for hero products.
2. **Consistent art direction:** identical background colour (match `--ivory` or use a soft neutral studio grey, but the same everywhere), identical crop and product scale (the product fills ~65–70% of frame width), identical light direction and soft contact shadow. Re-export all renders to that spec.
3. **Metal variants:** render yellow, white and rose for every design so cards can show metal swatches that swap the image.
4. **Lifestyle and atelier photography:** commission one real shoot of hands, models, the Hatton Garden workshop, the bench, loupe and tools, and the design consultation. Use it for the homepage hero, collection heroes, Our Story, the Bespoke page and the appointment block. Real photos of real people at the real bench are what separate a jeweller from a dropshipper.
5. **Pipeline:** convert everything to AVIF and WebP with `srcset` sizes (480/800/1200/1600/2400), give every `<img>` `width`/`height`, lazy-load below the fold, and `fetchpriority="high"` on the hero. Rename files descriptively (`aurelia-ring-yellow-front.avif`). Delete unused images.

### P1.5 Brand positioning and information architecture
The site sells £79 sterling-silver pet charms ("Furmom and Furbaby") next to £1,375+ bespoke diamond engagement rings. Silver has a glossy button in the main header and "Christmas in Sterling 925 Silver" chips. There are ~13 collections (Daily Sparkle, High Note, Forever Bond, Aura, Prism, Halo Ring Collection, Keepsake, Pet Lover, Christmas, Silver, Men's, White Diamond, Tennis) with overlapping meanings. Collection names don't tell the customer what's inside.
1. Decide the hierarchy: **fine diamond jewellery is the brand**; silver is a secondary line. Present silver as a clearly separate sub-line ("Victoria Silver") in its own menu column or footer, never in the primary header button.
2. Reduce public collections to **3–5 signature collections** with real stories, each with an editorial hero image and 2–3 sentences. Fold the rest into category pages (Engagement Rings, Wedding & Eternity, Earrings, Necklaces, Bracelets, Men's).
3. Primary shopping is **by category**, filtered by shape, metal, price and setting style. Collections are a secondary, editorial way in.

---

## Priority 2: Page templates

### P2.1 Homepage: rebuild from scratch
Current desktop order: SEO H1 + paragraph + "VIEW ALL COLLECTIONS" + a search icon box + a "Filters" box → orphan eyebrow "HANDCRAFTED JEWELLERY COLLECTIONS" → "Start with a piece" chips + 4-card carousel (four rings, all £1,375.00) → "Browse by jewellery type" (a second set of the same chips) → "Discover your style" text list beside a composite promo image with "55% Off Retail / 5-Week Turnaround / Direct Designer Access / Certified & Conflict-Free" → burgundy Christmas banner → testimonials → appointment block with an embedded Google Map → a second newsletter form → dark footer.

Problems: **there is no hero or brand moment at all**; the first thing is a filter bar. Navigation is duplicated (chips twice, "View all collections" plus "View all pieces"). A text-in-image promo tile carries the key value props, so it isn't readable, translatable or crawlable. The claims "55% off retail" and "63% faster than typical custom jewellers" sound like a discount outlet. They're also comparative claims the UK CAP Code requires you to substantiate.

New structure, top to bottom:
1. **Hero:** full-bleed lifestyle photograph or short muted video loop (hands, ring, natural light). One line of display type ("Fine diamond jewellery, made in Hatton Garden"), one sentence, two CTAs ("Shop engagement rings" primary, "Book an appointment" secondary). Height ~80vh desktop, ~70vh mobile.
2. **Trust bar:** 3–4 icon-less, true, short statements in small caps: "IGI-certified diamonds · Handmade in Hatton Garden · Complimentary insured delivery · Lifetime care". Replace the percentages.
3. **Shop by category:** 5–6 photographic tiles (Engagement Rings, Wedding & Eternity, Earrings, Necklaces, Bracelets, Men's). Real images, not chips.
4. **Bestsellers:** one product carousel with the new card (P2.2), 8 items, varied prices and metals.
5. **Signature collection feature:** a 50/50 editorial split, large image, 3 lines of copy, one CTA. Max 2 of these.
6. **Bespoke:** "From sketch to finished piece", 3 steps with real photos (consultation → CAD → bench), and a CTA to book.
7. **Reviews:** a verified source (Google reviews or Trustpilot) with aggregate rating and count, 3 quotes. See P3.2 on the current testimonials.
8. **Journal:** 3 latest guides with cover images.
9. **Visit the atelier:** a photo of the actual space, address, hours, "Book appointment". Replace the live Google Maps iframe (it rendered with a white loading box over the map) with a styled static map image linking to Google Maps.
10. **Footer** (P2.7), with the single newsletter form.

Delete: the search/Filters controls at the top, the duplicated chip rows, "Discover your style", the composite promo image, the orphan eyebrow, the second newsletter block, the burgundy banner (replace with a seasonal edit tile in step 5 during the season).

### P2.2 Product card
Current card, top to bottom: bordered box → white image square on cream → pill badge "Customise online" → gold eyebrow "RINGS" (redundant under a "Rings" heading) → name in serif → "Centre stone · 1.00 ct" → hairline → "FROM · LAB-GROWN DIAMONDS" micro-caps → price → hairline → underlined "View & customise". That's eight levels of hierarchy in one card.

New card:
1. No border, no card background. The image sits directly on the page, 4:5 or 1:1 ratio, background matching the page.
2. Hover: swap to the 2nd image (three-quarter or on-hand), 250ms crossfade. Optional "Quick view" isn't needed.
3. Below: **Name** (serif, 19px) → **"From £1,375"** (sans, 14px, ink-2) → **metal swatches** (3 small circles: yellow, white, rose; clicking one swaps the image).
4. Optional single badge, top-left on the image, only when meaningful ("New", "Bestseller", "Made to order"). Not on every card.
5. The whole card is one link. Remove "View & customise" and "View & buy".
6. **Don't open product pages in a new tab.** Remove that behaviour and the "Select a piece to open in a new tab." helper text.
7. Pricing format everywhere: `£1,375`. No `.00` (homepage currently shows `£1,375.00`), and no trailing "GBP" (PDP shows `£79.00 GBP`).
8. **Prices:** nearly every ring shows exactly £1,375, which reads as placeholder data. Show the real lowest configurable price per design. If the price is the same because the default spec is the same, choose a default spec that reflects each design's actual starting point, or order the grid so identical prices don't sit next to each other.

### P2.3 Collection / category listing page
Current: a grey-gradient render hero, a row of boxed count chips ("Rings 17", "Necklaces 6"…), then a "FIND A PIECE" search input + a "CATEGORY" select (which duplicates the chips) + "SORT" select, then grouped sections ("Rings", "Necklaces") each with a heading and hairline.

1. **Hero:** an editorial image (lifestyle or styled still life), title and 1–2 lines. ~45vh desktop. Or a compact title-only header for pure category pages.
2. **Toolbar:** sticky on scroll. Left: filter buttons (Category, Shape, Metal, Price, Setting) as dropdowns on desktop, opening a full-screen filter sheet on mobile. Right: item count + Sort. Remove the free-text search from the listing; use the global search instead. Remove the chip row or keep it as the only category control, not both.
3. Grid: 4 columns ≥1280px, 3 at ≥1024px, 2 on tablet and mobile. Gap 24px desktop, 12px mobile. Not one product per row on mobile.
4. Don't split the grid into category sub-sections with headings by default; that's what filters are for. Use a flat grid sorted by "Featured".
5. Insert 1 editorial tile (a lifestyle image spanning 2 columns) after row 2 to break the catalogue feel.
6. Pagination: "Load more" with a count ("Showing 24 of 43").
7. Add breadcrumbs above the title.

### P2.4 Product detail page (PDP)
Current state:
- **Bespoke enquiry PDPs** (`aura-*-pendant.html`, `aura-*-studs.html`): eyebrow, title, 2 sentences, an "Enquire about this design" button, one image, caption "Design concept. Final specifications are agreed with the atelier." **Nothing else.** It looks unfinished.
- **Fixed-design PDP** (silver): one image with a caption, title, `£79.00 GBP`, an empty bordered row, "Choose your diamonds / Change diamond type", then **"Order your piece" with a full checkout form (Full name, Email…) directly on the product page**. "Total due £94.80" appears above the fold with no visible breakdown against the £79 headline price. The diamond modal fires on load (see P0.1).
- In my local render, `product.html?item=ds_s_aurelia` (an ID taken from the sitemap) showed "Let's find your piece. This piece could not be found." This may be a file:// loading artefact, but **verify every sitemap URL resolves on the live site**.

Target PDP layout (desktop 2 columns ~58/42, mobile stacked):
- **Left:** gallery with 4–6 images plus video, vertical thumbnails on desktop and swipe with dots on mobile, click to open a full-screen zoom. No caption text under the image.
- **Right (sticky on desktop):**
  1. Breadcrumb (above both columns)
  2. Name (h1, serif)
  3. Price ("From £1,375", which updates live as options change), plus a short line like "Made to order in 4–5 weeks"
  4. **Metal:** swatch selector (Yellow, White, Rose, Platinum) that swaps gallery images
  5. **Diamond:** segmented "Lab-grown | Natural", then carat as chips (0.5 / 0.75 / 1.0 / 1.5 / 2.0), plus optional colour and clarity
  6. **Ring size:** select plus a "Size guide" link that opens a drawer (the content exists in `journal-uk-ring-size-guide.html`)
  7. **Primary CTA:** "Add to bag" for fixed items, or "Request this design" for bespoke. Secondary: "Book an appointment" / "Ask on WhatsApp"
  8. **Trust row:** 3 short items with fine-line icons (Complimentary insured delivery · IGI certificate · 30-day returns or what's actually true)
  9. **Accordions:** Details & dimensions · The diamond · Delivery & returns · Care & warranty
- **Below the fold:** a "Crafted in Hatton Garden" story band with a real photo, "Complete the look" (3–4 related cards), reviews for the product if available, recently viewed.
- **Checkout must move off the PDP.** Introduce a **bag drawer** (slide-in from the right: line items, subtotal, "Checkout") and a dedicated checkout page or step (contact → delivery → payment). Show delivery cost as an explicit line before the total. A name and email form on the product page is the single most "not a real shop" pattern on the site.
- Bespoke enquiry PDPs use the same template, with the CTA becoming an enquiry drawer (name, email, phone, preferred contact, message, prefilled with the product).

### P2.5 Our Story / Craftsmanship
- The URL is `our-story.html`, but the `<title>` and breadcrumb say "Craftsmanship".
- One cropped ring image with large side gutters and a caption, then three text sections in a narrow column, then a minimal footer. No people, no workshop, no founders, no dates.
1. Rename consistently ("Our Story").
2. Add a full-bleed hero photo of the workshop or founder at the bench, then a narrative structured as a timeline (Hong Kong origins → London atelier), portraits with names and roles, 3–4 craft photos (casting, setting, polishing, the loupe check), and the address with a photo of the door or interior.
3. Resolve the contradictions in P3.1 before writing the copy.

### P2.6 Customisation process page
`customisation-process.html` is a separate mini-site: Tailwind (`assets/customisation/tailwind.js`), its own header, a "Back" button under the header, a large empty area above the content in my render, a skeuomorphic black dial with numbered orbit buttons, monospace "STEP 01" labels, and its own footer.
1. Rebuild in the shared design system and delete the Tailwind assets.
2. Present the 8 stages (Design → Quote → Deposit → CAD approval → Production → Quality check → Remaining payment → Delivery) as a clean vertical timeline. Each stage gets a number, title, 2 lines and a real photo or CAD image, with "Typical timing" for each. Add an FAQ strip and a single "Book a design consultation" CTA.
3. Consider merging it into a **Bespoke** landing page (hero, why bespoke, process, portfolio of past commissions, pricing guidance, testimonials, book).

### P2.7 Footer
1. One footer everywhere: newsletter (one line plus field) → 4 link columns (Shop · Bespoke · Customer care · About) → address, hours, phone, email → social icons → bottom bar with © year, legal links, payment method marks, language toggle.
2. Fix the bug where "Halo Ring Collection" and "Tennis Collection" render glued together as **"Halo Ring CollectionTennis Collection"** (adjacent `<a>` elements with no separator or block display).
3. Rename "Blogs" to "Journal" and "Jewelry Care" to "Jewellery Care".
4. The left column currently shows only "Victoria" (truncated logo) plus a "Family-owned atelier since 1987" claim; see P3.1.

### P2.8 FAQ, legal and information pages
- The FAQ H1 is DM Sans bold while every other H1 is Cormorant; accordions use the browser default ▶ triangle.
1. Shared "info page" template: breadcrumb, serif H1, intro, left sticky in-page nav for sections (desktop), content column max 720px.
2. Accordion component: full-width rows, question in sans 17px, a +/− icon on the right, animated height, `aria-expanded`.
3. Apply it to FAQ, Returns, Privacy, Cookie, Our Guarantee, Jewellery Care, Repairs & Maintenance, IGI Certificate.

### P2.9 Journal
The index structure is reasonable. To finish it:
1. Every article needs a real, consistent cover image (same aspect ratio, same art direction). Several covers reuse product renders, e.g. `mens_atlas_band.webp` as the "ring size" cover.
2. Add a featured (large) first article, category filter tabs, read time, and an updated date.
3. Article template: max 680px text column, proper typographic scale, pull quotes, inline product cards linking to relevant pieces, author block, related articles, and a CTA band to book an appointment.

### P2.10 Remaining pages
Run every remaining page (`corporate-collaborations`, `artist`, `newsletter`, `view-catalogue`, `sample-certificate`, `igi-certificate`, `aura-design-preview`, all collection pages) through the new templates. Delete or `noindex` anything that's an internal preview (`aura-design-preview.html`?). Add a styled **404 page**.

---

## Priority 3: Content, copy and trust

### P3.1 Make the heritage story consistent and true
The site currently says, in different places:
- "Handcrafted gold jewelry of exceptional quality and timeless elegance. **Family-owned atelier since 1987**." (homepage footer)
- "**More than 20 years** in jewellery. From Hong Kong to London." (Our Story H1)
- "**Established in Hong Kong**…" (Our Story)
- A testimonial: "**Three generations** of my family have now worn pieces from Victoria Diamonds."

These can't all be true (1987 is almost 40 years). Pick the accurate version and use it everywhere. Inconsistent heritage claims are the fastest way to lose a diamond buyer's trust.

### P3.2 Testimonials
The three homepage testimonials are attributed to "Christy C. – **Bridal Collection**", "Michael T. – **Custom Design**" and "Eleanor M. – **Heritage Collection**". "Bridal Collection" and "Heritage Collection" **don't exist anywhere else on the site**. Each one has a templated "Reply from Victoria Diamonds". To a shopper these read as fabricated. If they aren't verbatim reviews from real customers, publishing them is also a legal risk under the UK DMCC Act 2024 (fake reviews are banned).
1. Replace them with verified reviews from Google Business Profile or Trustpilot. Embed or quote them with source, date and star rating, and show the aggregate ("4.9 ★ from 63 Google reviews").
2. Keep the genuine photo review (Hideo U., Link Charm Bracelet), which is the most credible element on the page, but restyle it in the review component.
3. Remove the templated brand replies from the homepage.

### P3.3 Remove discount-shop language
- "55% Off Retail", "Direct-to-consumer pricing with zero retail markup", "Delivered 63% faster than typical custom jewellers" (in `index.html` and `translations.js`). Luxury brands don't lead with percentage-off messaging. Replace with craft, certification and service promises you can evidence.
- Remove "FULL PRICE" micro-labels on silver cards; they imply a sale.

### P3.4 Language and spelling
- This is a UK business, so use British English everywhere. Fix "Jewelry Care" (24+ links), `Jewelry-Care.pdf`, "jewelers", "jewelry" in the WhatsApp prefill text, and "Customer reviews" vs "Treasured by Many" naming.
- Tone: replace generic AI-sounding lines ("Effortless elegance for every day—refined pieces that bring a touch of brilliance to your rhythm", "A little knowledge. A more personal choice.", "Treasured by Many") with specific, concrete copy: materials, process, people, place. Specific copy is the strongest anti-"vibe-coded" signal after photography.
- Cut eyebrow labels. Almost every section has an uppercase gold eyebrow ("CLIENT STORIES", "VISIT OUR ATELIER", "DISCOVER VICTORIA", "THE VICTORIA DIAMONDS JOURNAL", "AURA · BESPOKE ENQUIRY", "A SILVER SUBCOLLECTION"). Using one on every block is a template tell. Keep them on at most 2–3 sections per page.
- Headline case: choose sentence case everywhere. Remove all-caps serif headings ("JOIN THE VICTORIA DIAMONDS COMMUNITY").
- Product names: make naming conventions consistent ("Aurelia Ring" vs "Curved Chevron Pavé Band" vs "Everyday Silver Ring"). Descriptive or named, not both.

### P3.5 Trust signals a jeweller is expected to show
- IGI certificate example (exists: `sample-certificate.html`), linked from every diamond PDP.
- Hallmarking (UK Assay Office) statement.
- Clear delivery, returns and resizing summary on PDPs.
- Payment methods in the footer.
- Real address with photos, Companies House number and VAT number in the footer.
- Press mentions or awards if any. If none, leave the section out; don't fake it.

---

## Priority 4: Polish, accessibility and performance

### P4.1 Interaction polish
1. Hover/focus states for every interactive element: links underline-on-hover with an animated offset, buttons darken 6%, cards swap image.
2. Visible keyboard focus ring (2px ink outline, 2px offset) on everything.
3. Consistent transitions (150–250ms, one easing curve). Remove the header start-up animation.
4. Skeleton or blurred placeholders (LQIP) for images instead of empty grey boxes.
5. Drawers (bag, filters, size guide, enquiry) slide from the right on desktop and from the bottom on mobile, with focus trap, Esc to close and scroll lock.
6. Form polish: floating or top-aligned labels, inline validation, a proper success state.

### P4.2 Accessibility
1. Contrast: fix the pink-beige subtitles and gold-on-ivory small text.
2. All modals/drawers: `role="dialog"`, `aria-modal`, labelled title, focus return.
3. Product swatches: buttons with `aria-label="Yellow gold"` and `aria-pressed`.
4. Alt text: shorten. The current alts append "— studio design visualisation, Victoria Diamonds London" to every image; drop the boilerplate.
5. Respect `prefers-reduced-motion`.

### P4.3 Performance (perceived quality)
1. The homepage loads ~17 CSS files and ~20 JS files, including `diamond-catalogue.js` (392 KB), `catalogue-data.js` (134 KB) and `remaining-products.js` (61 KB). `translations.js` and `victoria-diamonds.js` are render-blocking (no `defer`). Load catalogue data only on pages that need it, defer all scripts, and bundle/minify in `prepare-release.cjs` (esbuild is a single dependency).
2. Fonts: the Google Fonts request pulls 10 weight/style combinations. Self-host 2 families × 2–3 weights as WOFF2 with `font-display: swap`, and preload the two used above the fold.
3. Images: see P1.4.5. Target LCP < 2.0s on 4G mobile and CLS < 0.05.
4. Automate cache-busting (content hashes at build) instead of hand-written `?v=20261124necklacequotes` strings.

---

## Execution guide for the implementing session

1. **Before starting:** the working tree has ~60 modified, uncommitted files. Commit or stash them first and work on a branch (`redesign/foundation`).
2. **Order:** P0.5 → P0.2 (tokens and components) → P0.3 (header/footer partials) → P0.1 → P0.4, then P2.2 card → P2.3 listing → P2.4 PDP → P2.1 homepage → P2.5–P2.10, then P1 content items as assets arrive, then P3 and P4. P1.1 (logo), P1.4 (photography) and P3.1/P3.2 (true story, real reviews) **need input from the business owner**; build the templates with clearly marked placeholders and list what's needed.
3. **Visual verification after every step.** Render with headless Chrome at 390 and 1440px. Use `--virtual-time-budget` under 5000ms until P0.1 removes the timed popup. Note that lazy images may not load in headless captures. Compare before and after screenshots.
4. **Tests:** run `node --test tests/` after each phase. Many tests assert on current markup and copy (product pages, checkout, SEO), so update them deliberately, not by deleting assertions.
5. **Definition of done (whole project):**
   - ≤ 4 stylesheets per page, 0 `!important` in component CSS, all colours from tokens
   - one header and one footer, byte-identical on all pages
   - no auto-opening modal anywhere
   - no horizontal scroll at 375px on any page
   - every product has ≥ 3 images with a consistent background
   - no unverifiable claims, no unverifiable testimonials, one consistent heritage story
   - British English throughout
   - Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95
   - internal files not publicly served

### What "less vibe-coded" concretely means here (checklist)
- [ ] No eyebrow label on every section
- [ ] No pill badges on every card
- [ ] No identical prices across a grid
- [ ] No percentages in marketing claims
- [ ] No glossy/skeuomorphic buttons, glows, gradient dials or ray-light footers
- [ ] No mixed radii; one radius philosophy
- [ ] No different header, footer or layout per page
- [ ] No mobile-only or desktop-only content forks
- [ ] No "Back" buttons
- [ ] No generic aspirational copy; every sentence says something specific
- [ ] Real photographs of real people, place and process
- [ ] Fewer, larger, calmer sections with generous whitespace

---

## Implementation status (2 December 2026, branch `redesign/foundation`)

| Item | Status |
| --- | --- |
| P0.1 Interruptions | Done. No auto-opening newsletter modal; diamond-type pop-up on product pages replaced by an inline Lab-grown / Natural selector; cookie banner is a small two-button card. |
| P0.2 Design system | Done. 17 stylesheets per page → 1 (`vd.css`). `!important` 653 → 20, raw hex 183 → tokens (metal/gem swatches excepted), radii → square + pill. |
| P0.3 Header / footer | Done. Static partials synced into all 60 pages; 5 footer variants → 1; Tailwind customisation page rebuilt. |
| P0.4 One responsive layout | Done. Homepage and corporate page no longer ship separate mobile and desktop copies. Checked at 320, 390, 768, 1024, 1440 px: no horizontal scroll. |
| P0.5 Internal files | Done. Netlify publishes `dist/` only; notes moved to `docs/notes/`; unreferenced images stay out of `dist/`. |
| P1.2 Navigation | Done (own design): Engagement rings · Fine jewellery ▾ · Collections ▾ · Bespoke ▾ · Journal, search and Book. Back buttons and the glossy Silver pill removed; silver lives in the Collections menu. |
| P1.3 Colour / tone | Done. One ivory palette; seasonal banner restyled inside it; contrast audited on key pages. |
| P2.1 – P2.10 Templates | Done: homepage, product card, collection pages, catalogue, product page, Our Story, process timeline, footer, FAQ/legal, journal, 404. |
| P4 Polish | Done: focus states, reduced motion, self-hosted fonts, deferred scripts, hashed `vd.css`/`shell.js`, PNG → WebP for the heaviest images. |
| P1.1 Logo, P1.4 photography | **Needs you.** Wordmark is restyled text; every product still uses CGI renders on one backdrop. |
| P3 Copy and claims | **Left as is by decision.** Heritage statements (1987 / 20 years / three generations), "55% off", "63% faster" and the three templated testimonials remain and should be confirmed. |
| Bag / basket | Not built. Checkout still happens on each product page against the existing calculator. |
