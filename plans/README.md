# Plans

One file per piece of work. A plan moves through the folders:

`drafts/` (captured, /plan-add) → `next/` (written, /plan-write) → `open/` (being done, /plan-dispatch) → `done/` (/plan-sync), or `discarded/`.

New plans start from [TEMPLATE.md](TEMPLATE.md). Names are `<area>-<two to five words>.md`. Run `node plans/check.mjs` after any change here.

Each list line has the form `- [<slug>](<folder>/<slug>.md) — <what it is> (found YYYY-MM-DD)`, newest first. Done lines end with a one-line cause and fix.

## Areas

| Area | Covers |
|------|--------|
| `core` | App setup, database, auth, admin shell, shared libraries |
| `blog` | Posts, the TipTap editor, authors, bylines, author pages |
| `theme` | Design tokens, customizer, header & footer, menus |
| `builder` | Block registry, blocks, page builder UI |
| `collections` | Collections, data blocks, search/filter/sort |
| `templates` | JSON template format, import, export, converters |
| `site` | Public routes, media, SEO, search, publishing, redirects |
| `plans` | This folder, the plan skills and their tooling |

## Open

_None._

## Next

_None._

## Drafts

- [core-foundation-auth-admin-shell](drafts/core-foundation-auth-admin-shell.md) — M1: Next.js app, database, login, empty admin (found 2026-10-27)
- [blog-editor-and-authors](drafts/blog-editor-and-authors.md) — M2: no-code blog editor with authors and author pages (found 2026-10-27)
- [theme-tokens-and-site-parts](drafts/theme-tokens-and-site-parts.md) — M3: design tokens, live customizer, header & footer builder (found 2026-10-27)
- [builder-nested-block-page-builder](drafts/builder-nested-block-page-builder.md) — M4: visual page builder with nested, responsive blocks (found 2026-10-27)
- [collections-data-blocks-and-filters](drafts/collections-data-blocks-and-filters.md) — M5: collections, data blocks, no-code search/filter/sort (found 2026-10-27)
- [templates-json-v2-import-export](drafts/templates-json-v2-import-export.md) — M6: JSON templates v2, reference page passing (found 2026-10-27)
- [site-polish-media-seo-search](drafts/site-polish-media-seo-search.md) — M7: media, revisions, scheduling, search, SEO (found 2026-10-27)
- [templates-html-to-template-converter](drafts/templates-html-to-template-converter.md) — M8 (optional): HTML page → JSON template (found 2026-10-27)

## Done

- [plans-adapt-skills-to-project](done/plans-adapt-skills-to-project.md) — Plan skills point at another project's files (found 2026-10-27). Cause: skills and launch.json copied from another repo. Fix: pointed them at this repo, removed the duplicate `skills/` folder.

## Discarded

_None._
