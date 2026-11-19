# Fast, cached public pages and automatic SEO (sitemap, robots, structured data)

- Found: 2026-11-19, the user's answers Q2/Q8/Q12/Q13/Q15: "production ready … advanced perfect schemas, sitemap, robots, cache just like LiteSpeed in WordPress (only if Next.js needs it)", "keep it lightweight" (Hostinger inode limit)
- Depends on: `ops-mysql-and-hostinger-deploy` (in progress, same working tree)
- Related: `site-polish-media-seo-search`, `templates-starbucks-homepage-import`, `builder-nested-block-page-builder`

## Problem

- Public pages render on every visit: `/` and `/authors` call `connection()`, `/[...slug]` has no cache settings (`src/app/(site)/page.tsx:16,23`, `authors/page.tsx:10`). On Hostinger's limited CPU every visit runs all database queries.
- No `/sitemap.xml` or `/robots.txt`.
- Structured data: only `FAQPage` (in `src/blocks/Faq.tsx`) and the post/author JSON-LD from M2; no WebSite/Organization, breadcrumbs or menu data; no way to turn types off or add your own.
- Product photos are served at full size to every screen (`<img>` in `src/blocks/ProductGrid.tsx`).
- Each Hostinger site would keep ~42k dependency files (inode budget: ~346k free on the user's plan).

## Context

Commit `7841e38` plus uncommitted MySQL and Site tools work. Every admin save already calls `revalidatePath("/", "layout")`, which clears all cached public pages. Next.js 16 without `cacheComponents`: route segment `revalidate` + `generateStaticParams` give cached (ISR) pages. LiteSpeed Cache's job (full-page cache, purge on edit, image optimization) is covered by Next.js itself, so no extra cache layer or plugin is added.

## Cause

Not a bug: these were planned for M7 and pulled forward by the user.

## Change

1. **Cached pages**: `/`, `/[...slug]` (empty `generateStaticParams`, rendered on first visit then cached) and `/authors` drop `connection()` and get `revalidate = 300`; posts keep 60 s (scheduled posts go live within a minute). Saves already purge everything. Archives with `?page=` stay dynamic (cheap list queries). The setup screen and Site tools installs also purge.
2. **Images**: `next.config.ts` `images` with `localPatterns` for `/uploads/**`, WebP only (AVIF costs CPU), a short list of widths, long cache TTL. Product cards use `next/image` with `sizes` matching the grid, so phones get small files; the blurred fill copy uses a 64-px version. Block images get optional `width`/`height` (the importer records them) to avoid layout shift.
3. **sitemap.xml** (`src/app/sitemap.ts`): home, published pages (homepage slug not duplicated), published posts, `/blog`, categories and tags that have public posts, `/authors` and author pages; `lastModified` from `updatedAt`; skips `noindex` items. **robots.txt** (`src/app/robots.ts`): allow all except `/admin`, `/setup`, `/api`, `/search`; links the sitemap.
4. **Structured data** (`src/seo/`): one `@graph` per page built from the page and its blocks:
   - `WebSite` (with `SearchAction` to the site search) and `Organization` on the homepage, from site settings (new optional `site.organization`: type Organization/LocalBusiness/Restaurant/NewsMediaOrganization, name, logo, `sameAs` links).
   - `BreadcrumbList` on every page except the homepage.
   - `FAQPage` from faq blocks (moved out of `Faq.tsx` into the page graph).
   - `Menu` → `MenuSection` → `MenuItem` (name, description, image, calories as `NutritionInformation`) from product grids. **No `Offer` prices and no ratings**: the prices are estimates shown on the page as "Avg US Price", and an Offer would claim the site sells the item.
   - Per-page `seo.structuredData`: switches for each automatic type (all on by default) and `custom` JSON-LD objects (admin-entered data: valid JSON objects with a schema.org `@context` and `@type`, ≤ 20 KB each, escaped by `jsonLd()`). The editing UI comes with the Pages screen.
5. **Lightweight build**: `build` = `prisma migrate deploy && next build && node scripts/ops/post-build.mjs`. When `PRUNE_AFTER_BUILD=1` (set on Hostinger only) the script runs `npm prune --omit=dev` and deletes `.next/cache`, printing file counts before/after. Locally it does nothing. AGENTS.md gets a dependency budget rule.
6. **Tests**: sitemap/graph builders are pure (`src/seo/*.ts`) and tested: breadcrumbs for nested slugs, menu data without offers, FAQ, switches turning types off, custom JSON-LD rejecting non-objects / missing schema.org context / oversize.

## Verify

1. Lint, typecheck, tests, build, `node plans/check.mjs`.
2. With the production server (`npm run build && npm start` on the MariaDB dev database): the second request to `/` and a page is served from cache (`x-nextjs-cache: HIT`); after saving a theme change in the admin the next request shows the change.
3. `/sitemap.xml` lists home, pages, posts, archives, authors with absolute URLs; `/robots.txt` disallows admin/setup/api/search and links the sitemap.
4. Homepage source has one JSON-LD `@graph` with WebSite, Organization, FAQPage and Menu (75 MenuItems, no `offers`); Google's Rich Results Test isn't reachable locally, so the JSON is checked by the tests and by parsing it in the browser.
5. Product images: the browser loads `/_next/image?url=/uploads/starbucks/…&w=…` WebP files smaller than the originals at 375 px.
6. `PRUNE_AFTER_BUILD=1` is not run locally (it would remove dev tools); its effect is measured on the first Hostinger deploy.

## Fixed

2026-11-19, in the commit that carries this report. Not pushed: the repo has no remote.

## Report

2026-11-19, done; the prune step is measured on the first Hostinger deploy.

Differences from Change: a page whose slug is the homepage permanently redirects to `/` (no duplicate URL); the hero note limit went from 300 to 1,000 characters for real page disclaimers.

Verify:
1. Lint, typecheck, 80 tests (graph: homepage/inner types, breadcrumbs, menu without offers/prices/ratings, switches, custom JSON-LD rejections), build, plans check pass.
2. Production server (`next start -p 3001`): `/`, `/authors`, `/sitemap.xml` all `x-nextjs-cache: HIT`; build output shows `/` and `/authors` revalidating every 5 min, `/sitemap.xml` 1 h, `/[...slug]` and `/blog/[slug]` cached on first visit. Admin saves were seen on the live site immediately in dev (publish test in `builder-pages-screen-visual-editor`).
3. `/sitemap.xml`: home, blog, post, category, tag, authors and 3 author pages, absolute URLs. `/robots.txt`: disallows `/admin`, `/setup`, `/api/`, `/search`, links the sitemap.
4. Homepage JSON-LD `@graph`: WebSite, Organization, WebPage, FAQPage, Menu with 75 MenuItems; no `offers`.
5. Card photos load from `/_next/image?url=/uploads/starbucks/…&w=480&q=75`; a 480-px copy is 6.5 KB.
6. Prune not run locally (would remove dev tools); the build log prints "PRUNE_AFTER_BUILD is not 1".

Seen, not fixed here: the homepage HTML is ~963 KB uncompressed (75 cards + the page data Next.js embeds). Hostinger compresses responses; slimming it is a follow-up.
