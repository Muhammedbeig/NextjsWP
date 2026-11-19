# Import all Starbucks Menu USA pages through the admin and publish them in the browser

- Found: 2026-11-19, user answers Q2/Q17: import every Elementor page, production ready, and publish all pages from the admin panel in the browser so the panel itself gets tested
- Depends on: `builder-pages-screen-visual-editor` (done), `site-speed-seo-foundation` (done)
- Related: `templates-starbucks-homepage-import`, `templates-json-v2-import-export`

## Problem

Only the homepage is on the CMS. `C:\Users\Muham\starbucksmenuusa.com` has 58 more finished pages (`Starbucks-*-Article.md` + `-SEO.json`, photos under `assets/<page>/`), each also packed as `Starbucks-*-Package.zip` (article, SEO, size prices, the photos it uses, plus research files).

## Context

Converter already built and tested (commit with this plan): `src/importers/starbucks/page.ts` turns any article into blocks (hero; photo-card sections → product grids with notes and comparison tables; "…?" sections → FAQ; the rest → text with tables). A test converts all 58 exports into valid blocks with unique URLs taken from `canonical_intent_owner`.

## Cause

Not a bug: there is no admin screen to import a page package yet.

## Change

1. `POST /api/page-import` (Admin/Editor, same-origin): accepts one `Starbucks-*-Package.zip` (≤ 60 MB, entry and size limits like site packages). Reads only `*-Article.md`, `*-SEO.json` and the images the article references (`assets/…`), ignoring research files. Images: path-checked, resized to 900 px wide JPEG with sharp into `uploads/starbucks/` (same names as the homepage import, so shared photos are stored once), width/height recorded. Creates the page as a **draft** (`Page.draft` + DRAFT status) at its canonical URL; if that URL exists, replaces that page's draft. Returns the editor link.
2. Pages screen: "Import page package" button (multiple files allowed, uploaded one by one with progress and per-file result).
3. Internal links: `/starbucks-…-menu/` style links in articles become `/starbucks-…-menu` (no trailing slash) to match page URLs.
4. Tests: the route's package reader (only article/SEO/assets read, path traversal refused, a page with missing image fails cleanly).

## Verify

1. Lint, typecheck, tests, build, plans check.
2. Browser: import all 58 packages from the Pages screen; every one listed as Draft with the right URL; open a few in the editor (Coffee, Secret Menu, Nutrition, About), make one test edit each and undo; publish every page with the Publish button in the editor or a "Publish" action on the list; each URL returns 200, appears in `/sitemap.xml`, has WebPage + BreadcrumbList (+ Menu/FAQ where present) and no edit markers; spot-check images at 375 px.
3. Report the import time per package and the total upload size.

## Fixed

Not yet.

## Report

Not started.
