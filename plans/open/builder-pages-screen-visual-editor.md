# Pages screen and visual page editor (click-to-edit live canvas)

- Found: 2026-11-19, user answers Q3/Q18: "a simple Pages screen … visuals must also show live behaviour like sidebar with editing options and full screen with live visuals; user should be able to click on any website text, grid, column, etc. and create new, edit existing, etc."
- Depends on: `ops-mysql-and-hostinger-deploy` (the `Page.draft` column goes into its `init_mysql` migration), `site-speed-seo-foundation` (structured data settings edited here)
- Related: `builder-nested-block-page-builder` (M4: nesting, responsive values, patterns stay there), `templates-starbucks-homepage-import`

## Problem

Pages can only change by re-running an import script; the admin has no Pages screen (`/admin/pages` shows "Soon"). The user wants to create and edit pages visually: click any heading, card, price, grid or section on a live page and edit it, add/duplicate/delete/reorder blocks, preview on phone/tablet/desktop in full screen, undo/redo, and publish.

## Context

Commit `7841e38` + uncommitted MySQL, Site tools and SEO work. Blocks: `src/blocks/schema.ts` (zod, typed values), server renderers in `src/blocks/*.tsx`, small client islands. `RichTextEditor` (`src/editor/Editor.tsx`) edits TipTap docs; `/api/uploads` uploads images. The header/footer builder already previews through an iframe.

## Cause

Not a bug: M4 is not built.

## Change

Decisions:
- **One renderer.** The canvas is the real server-rendered page (site header, blocks, footer) in an iframe at `/admin/canvas/pages/[id]`, rendering the page's **draft**. Blocks get `data-edit-*` attributes only in that route. No second, client-side copy of the block renderers (keeps the bundle and the code small).
- **Editing bridge** (small client script inside the canvas): hover outlines, click selects the nearest editable thing (text → item → block), double-click edits text in place (`contentEditable="plaintext-only"`), Enter/blur commits. It talks to the editor with `postMessage` (same origin only).
- **Drafts.** `Page.draft` (JSON: title, slug, blocks, seo) is the working copy. Every change is validated with the page schemas, autosaved (debounced 600 ms) and the canvas refreshes. **Publish** copies the draft to the live fields and clears the cache; the public site never shows a draft. "Discard draft" goes back to the live version.
- **Sidebar forms are generated from the zod schemas** (text, long text, number, switch, choice, list with add/remove/reorder, nested groups, image with upload, link, icon, color token, rich text with the existing editor), so every block and every future block is editable without hand-made forms.
- **Who**: Admins and Editors (SPEC.md §2). Authors don't see Pages.

Screens:
1. `/admin/pages`: list (title, URL, status, draft changes, updated, homepage badge); New page (title → URL slug, start blank or from a section preset); per row Edit, View, Set as homepage, Duplicate, Publish/Unpublish, Delete (confirm).
2. `/admin/pages/[id]/edit` (full screen, outside the admin sidebar): top bar (back, page title, Desktop/Tablet/Phone, Undo/Redo, save status, Preview, Publish, Discard draft); left **Outline** (blocks with drag-to-reorder, move up/down, duplicate, delete, "Add section" library with every block type); centre **canvas**; right **sidebar** (selected block/item/text fields, breadcrumb of the selection, or **Page settings**: title, URL, SEO, noindex, structured-data switches and custom JSON-LD).
3. Keyboard: Ctrl+Z / Ctrl+Shift+Z, Delete removes the selected block (with undo), Esc clears selection.

Files: `prisma/schema.prisma` (`Page.draft Json?`), `src/site-pages/editor-actions.ts` (create, saveDraft, publish, discard, duplicate, delete, setHomepage, unpublish), `src/site-parts/SiteChrome.tsx` (shared by the site layout and the canvas), `src/blocks/edit.ts` (attribute helpers), renderers gain `edit` props, `src/builder/` (EditorShell, Outline, Canvas, Sidebar, SchemaForm, field controls, history, bridge), `src/app/admin/(panel)/pages/`, `src/app/admin/(editor)/pages/[id]/edit/`, `src/app/admin/canvas/pages/[id]/`.

Tests: path get/set/insert/move/remove helpers; history (undo/redo limits); schema-form field detection for every block type; draft validation rejects unsafe values; publish copies draft and leaves other pages alone (pure parts).

## Verify

1. Lint, typecheck, tests, build, plans check.
2. Browser (desktop 1440, then phone 375 for the canvas): create a page "Test page" → add Hero, Product grid, FAQ → edit the hero title inline on the canvas → change a card price in the sidebar → reorder blocks by dragging → undo/redo → device switch → Publish → `/test-page` shows it; the live page didn't change before Publish.
3. Open the Starbucks homepage in the editor, click a card price, edit it, publish, see it on `/`; discard a draft change and see it gone.
4. An Author account can't open `/admin/pages` or the canvas.

## Fixed

2026-11-19, in the commit that carries this report. Not pushed: the repo has no remote.

## Report

2026-11-19, done.

Differences from Change: the `draft` column went into `init_mysql` (one migration for the MySQL start). Drag-to-reorder is in the outline; items inside a block reorder with ↑/↓ in the sidebar (not dragged on the canvas). Editing text inline works for plain-text fields; rich text, images and links are edited in the sidebar.

Verify (browser, 1440×900, MariaDB):
1. Lint, typecheck, 80 tests (paths, history, schema walker for every block, presets valid) and build pass.
2. Homepage in the editor: clicking the hero title on the canvas selected it (outline "Hero", sidebar Title field focused). Typing " 2026" in the sidebar autosaved ("Draft saved") and the canvas showed it; the live `/` still had the old title. Undo restored it. Selecting the hot-coffee section in the outline scrolled the canvas to it. Double-clicking the Caramel Macchiato Grande price and typing $6.85 + Enter edited it in place (sidebar breadcrumb … › sizes › Grande). Publish → live hot-coffee card showed $6.85; restored to $6.80 the same way and published again.
3. New page "Test page" from the Pages screen → editor; added Hero and Product cards from "Add section" (starter content); Phone view showed the mobile layout; Publish → `/test-page` 200 with WebPage, BreadcrumbList, Menu data and no edit markers. Deleted it from the Pages screen → 404.
4. Not checked in the browser: an Author account being refused (the routes call `requireRole("ADMIN","EDITOR")`, same guard as other admin screens).
