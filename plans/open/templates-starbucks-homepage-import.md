# Set up the Starbucks Menu USA homepage on the CMS

- Found: 2026-11-18, the user asked to set up the starbucksmenuusa.com homepage on this CMS with the Stitch design and the Elementor page's content
- Depends on: `theme-tokens-and-site-parts` (done in commit fafe9aa)
- Related: `builder-nested-block-page-builder`, `templates-json-v2-import-export`, `collections-data-blocks-and-filters`

## Problem

User's words: "setup its: C:\Users\Muham\starbucksmenuusa.com homepage for this website and run it .. content must be all that we have in elementor page but our design must be as attached .. dont remove extra sections as like attached in image just correct their prices and dates as needed".

- Design: the Stitch export `stitch_starbucks_usa_menu_guide (1).zip` (code.html, screen.png, DESIGN.md). It is the same page as our reference template ([spec/examples/menu-price-guide.template.json](../../spec/examples/menu-price-guide.template.json)): hero with search and chips, cup-size guide, most-searched drinks, categories, multi-size price matrix, add-ins, city prices, FAQ, brand footer.
- Content: the Elementor homepage in `C:\Users\Muham\starbucksmenuusa.com` (`Starbucks-Homepage-Elementor.json` and its text export `Starbucks-Homepage-Article.md`, `-SEO.json`, `-Size-Prices.json`, photos in `assets/homepage/`): 75 product cards in 14 menu sections with every offered size and an Avg US Price, comparison tables, category price ranges, add-in costs, a price illustration, guide text, 8 FAQs and sources.

## Context

- Repo at commit fafe9aa. The CMS has posts, theme, header/footer and menus, but no pages or blocks yet (M4); the page builder UI, collections and template import are later milestones.
- That project's AGENTS.md (17 October 2026) records the price conventions: every price is a plain amount under "Avg US Price" (a planning guide, not a measured national average or live quote); 2026 replaces the reference's mistaken 2025; standard non-dairy milk has no extra charge; the city bars are illustrative, not a city survey; the FAQ heading is "Starbucks Menu With Prices Frequently Asked Questions". Its files are read-only source material here.
- Elementor anchors: starbucks-menu, hot-coffee, iced-coffee, matcha-chai, tea, refreshers, energy, frappuccino, protein, chocolate-more, breakfast, bakery, lunch, treats, seasonal, menu-category-prices, customization-prices, regional-prices, sizes, price-guide, offers, print, faq, choose-order.

## Cause

Not a bug: the CMS can't hold a page yet, and the design's extra sections carry 2025 dates and prices that disagree with the Elementor content.

## Change

Decisions:

- **Pages (a slice of M4)**: `Page` model (title, slug, blocks JSON, status, publishedAt, seo) in migration `pages`; `Setting["site"].homepage` (page slug) makes `/` render that page (latest posts otherwise); `/[...slug]` renders other published pages; `/admin/pages` lists pages with view and set-as-homepage. The visual page builder stays in `builder-nested-block-page-builder`.
- **Blocks** (`src/blocks/`, zod schema + server renderer each, all fields typed; no HTML/CSS/JS strings): `hero`, `sizeGuide`, `productGrid`, `categoryGrid`, `dataTable`, `priceCards`, `barChart`, `richText` (TipTap JSON through the existing sanitizing renderer), `faq` (with FAQPage JSON-LD). Every block shares a section header (anchor, eyebrow, icon, title, intro, tinted background). Product items live inline in the block for now; binding them to a collection is `collections-data-blocks-and-filters`.
- **Interactions** (small client islands, declared by block props): the hero search + chips filter all product cards on the page by name and menu group and show a live count (also reads `?q=` so the header search can target the homepage); the most-searched grid sorts by popularity, price or calories; the price matrix filters by department.
- **Header search target**: `header.search.action` (a safe link, default `/search`).
- **Theme utilities**: Tailwind colors mapped to Material tokens with role fallbacks (`bg-surface-low`, `text-primary`, `bg-primary-fixed`, …) so blocks match the design under the reference theme and still work under any theme.
- **Importer** `scripts/starbucks/import-homepage.ts` (`npm run import:starbucks -- <folder>`): parses the Article export and Size-Prices data, re-encodes the referenced photos into `uploads/starbucks/`, builds and validates the page blocks, upserts the `home` page as published, sets the theme (the reference/Stitch theme), site identity, header, footer and menus, and makes the page the homepage. Re-running replaces the same page and files.
- **Content mapping**: every Elementor section, card, table, paragraph, FAQ and source is kept, in Elementor order, inside the Stitch design. The design's extra sections stay: hero stats/search/chips, cup-size guide (Elementor's "Starbucks cup sizes" text joins it, anchor `sizes`), most-searched drinks, and the 2026 multi-size price matrix.
- **Corrections**: 2025 → 2026 everywhere; extra-section prices come from the Elementor cards (size-guide ranges are computed from all drink cards per size; matrix and most-searched cards use the matching items); plant-based milk $0.00; "Verified US Store Averages" / "US National Avg" / "sampled regional averages" wording becomes the Avg US Price convention; city chart uses Elementor's illustration values with percentages computed from its baseline; item count 75; no caffeine or diet badges that the content doesn't supply; no account avatar.

## Verify

1. `npm run db:migrate -- --name pages`; `npm run import:starbucks -- "C:\Users\Muham\starbucksmenuusa.com"` reports 75 cards, the section count and the image count with no validation errors.
2. Lint, typecheck, tests (block schemas reject unsafe values; the Article parser reads every card with its sizes), build and `node plans/check.mjs` pass.
3. Browser at `/`, 1280 px and 375 px: every design section is present in order with 2026 dates; the 14 menu sections show all 75 cards with photos and size prices matching the Article export; the hero search ("latte") and chips filter cards with a correct count; matrix filter and sort work; FAQ opens; all Elementor anchors resolve; no console errors.

## Fixed

2026-11-19, in the commit that carries this report (trailer `Plan: templates-starbucks-homepage-import`). Not pushed: the repo has no remote.

## Report

2026-11-19, done.

Mid-task the user added: "the website must be responsive for all devices like mobile, tab, desktop … it should also have a mobile nav". Handled here (see the changes below).

Differences from Change, and why:
- No `/admin/pages` list yet: the homepage is set by the importer. Pages admin belongs with the page builder (`builder-nested-block-page-builder`).
- Icons used by page blocks are stored in `Setting["icons"]` by the importer so the subset icon font includes them; the page builder should keep it up to date when it saves.
- Mobile nav: the header's `<details>` drawer became `MobileNav` (button with open/close icon, `aria-expanded`, closes on link tap, Escape or outside tap) and now shows below `lg` instead of `md`, because at 768 px the inline menu and search didn't fit. The main bar sits above the sub-nav so the panel covers it. The announcement bar no longer sticks, so the pinned header on a phone is 134 px instead of 178 px.
- Category pills got a thin outline so they read as tappable on a white header; section links (`/#…`) are never marked "current".
- Fixed `src/site-parts/schema.ts`: an earlier PowerShell rewrite had turned `…` and `§` into mojibake (note added to AGENTS.md).

Verify results:
1. Migration `pages` applied. Import printed: 26 blocks, 14 menu sections, 75 cards, 75 photos; no validation errors.
2. Lint, typecheck, tests (51 in 14 files: Markdown reader, menu section parser, block schemas rejecting `javascript:` links/images and unknown fields, and the real export giving 75 priced cards, valid blocks/site, no "2025", plant-based milk $0.00), build and `node plans/check.mjs` pass.
3. Browser, 1280 px: every design section in order with 2026 dates; all 26 anchors exist (the 24 Elementor ones plus `most-searched`, `price-matrix`); 15 product grids (most-searched 6 + 14 menu sections, 75 cards) and all 75 photos return 200 image/jpeg; search "latte" → "10 of 75", only matching sections shown; FAQ has 8 questions with FAQPage JSON-LD. 768 px: menu button shows, category cards in 2 columns, price matrix scrolls inside its frame, no page side-scroll. 375 px: no page side-scroll, hero stacks, mobile menu opens over the page and tapping "Frappuccino" jumps to `#frappuccino` below the sticky header and closes the menu.
- Sort: price → Vanilla Sweet Cream Cold Brew $5.39 first … Iced Brown Sugar Oatmilk Shaken Espresso $7.57 last; calories → Strawberry Açaí Refresher 90 first. Matrix filter "Frappuccino" → only the two Frappuccino rows.
- Not checked: real phones (emulated widths only).

Follow-up 2026-11-19 (user: images must not be cropped; the admin must adjust all images at once, not one by one):
- Cause of the grey side bars: all 75 photos are 900×900 but the card frame was 4:3 with `object-contain`.
- Added `theme.images.card` (frame shape incl. the photo's own shape, whole-photo vs fill, alignment, empty-space fill as a color or a blurred copy, background, padding, corners, zoom), emitted as theme CSS for `.card-media` so it applies to every card and previews live. Admin: Appearance → Images, with four one-click presets, and a "Home – product cards" preview page. The importer keeps image settings already chosen there.
- Verified: homepage cards now show square frames with the photo filling them (no bars, nothing cropped); in the admin, the "blurred fill" preset changed the preview to 4:3 + blur at once (then discarded). Theme tests cover injection rejection and the generated CSS; lint, typecheck, 53 tests and build pass.
