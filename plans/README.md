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
| `engage` | Visitor-facing interaction: comments, forms, newsletter, analytics |
| `ai` | AI writing and template generation |
| `ops` | Production hosting, database, storage, backups |
| `plans` | This folder, the plan skills and their tooling |

## Open

- [builder-pages-screen-visual-editor](open/builder-pages-screen-visual-editor.md) — Pages screen and click-to-edit visual page editor with live canvas (found 2026-11-19)
- [site-speed-seo-foundation](open/site-speed-seo-foundation.md) — Fast cached pages, responsive images, sitemap, robots, structured data, lightweight build (found 2026-11-19)
- [core-site-reset-and-setup-wizard](open/core-site-reset-and-setup-wizard.md) — Remove the current website and start another; create or remove the database from the app (found 2026-11-19)
- [ops-mysql-and-hostinger-deploy](open/ops-mysql-and-hostinger-deploy.md) — Run on MySQL and publish on Hostinger managed Node.js hosting (found 2026-10-29)
- [templates-starbucks-homepage-import](open/templates-starbucks-homepage-import.md) — Starbucks Menu USA homepage: Stitch design, Elementor content, pages + blocks (found 2026-11-18)
- [theme-tokens-and-site-parts](open/theme-tokens-and-site-parts.md) — M3: design tokens, live customizer, header & footer builder (found 2026-10-27)
- [blog-editor-and-authors](open/blog-editor-and-authors.md) — M2: no-code blog editor with authors and author pages (found 2026-10-27)
- [core-foundation-auth-admin-shell](open/core-foundation-auth-admin-shell.md) — M1: Next.js app, database, login, empty admin (found 2026-10-27)

## Next

- [templates-starbucks-all-pages-import](next/templates-starbucks-all-pages-import.md) — Import all 58 other Starbucks pages through the admin and publish them in the browser (found 2026-11-19)

## Drafts

- [core-settings-mobile-admin-recovery](drafts/core-settings-mobile-admin-recovery.md) — Settings basics, phone-friendly admin, password recovery without email (found 2026-11-19)
- [engage-cookie-consent-legal-pages](drafts/engage-cookie-consent-legal-pages.md) — Cookie consent banner (Consent Mode v2) and legal page templates (found 2026-11-19)
- [site-ads-monetization](drafts/site-ads-monetization.md) — AdSense slots, ads.txt and sponsored links without pasting code (found 2026-11-19)

- [site-google-search-console-analytics](drafts/site-google-search-console-analytics.md) — Connect Search Console and GA4 without code, like Google's Site Kit (found 2026-11-12)
- [core-users-invites-password-reset](drafts/core-users-invites-password-reset.md) — Manage users: invite, roles, profile and password reset (found 2026-10-29)
- [ops-backups-and-restore](drafts/ops-backups-and-restore.md) — Automatic backups and one-click restore (found 2026-10-29)
- [core-two-factor-and-oauth](drafts/core-two-factor-and-oauth.md) — Two-factor login and sign in with Google or GitHub (found 2026-10-29)
- [core-activity-audit-log](drafts/core-activity-audit-log.md) — Activity log of who changed what (found 2026-10-29)
- [core-headless-api-and-webhooks](drafts/core-headless-api-and-webhooks.md) — Content API with tokens, and webhooks on publish (found 2026-10-29)
- [site-dark-mode-color-scheme](drafts/site-dark-mode-color-scheme.md) — Dark mode for public sites (found 2026-10-29)
- [site-multilingual-content](drafts/site-multilingual-content.md) — Multilingual sites: translated posts, pages and menus (found 2026-10-29)
- [site-membership-gated-content](drafts/site-membership-gated-content.md) — Members area: visitor accounts and members-only content (found 2026-10-29)
- [collections-item-detail-pages](drafts/collections-item-detail-pages.md) — A public page for each collection item (found 2026-10-29)
- [engage-moderated-post-comments](drafts/engage-moderated-post-comments.md) — Moderated comments on posts (found 2026-10-29)
- [engage-forms-and-submissions](drafts/engage-forms-and-submissions.md) — No-code forms: contact forms and a submissions inbox (found 2026-10-29)
- [engage-newsletter-subscribers](drafts/engage-newsletter-subscribers.md) — Newsletter sign-up and subscriber list (found 2026-10-29)
- [engage-privacy-friendly-analytics](drafts/engage-privacy-friendly-analytics.md) — Built-in, privacy-friendly site analytics (found 2026-10-29)
- [ai-writing-and-template-assistant](drafts/ai-writing-and-template-assistant.md) — AI assistant: write posts, SEO text and whole templates (found 2026-10-29)
- [site-shop-simple-products](drafts/site-shop-simple-products.md) — Simple shop: products, cart and checkout (found 2026-10-29)
- [core-plugins-and-multisite](drafts/core-plugins-and-multisite.md) — Plugin system and running several sites from one install (found 2026-10-29)
- [builder-nested-block-page-builder](drafts/builder-nested-block-page-builder.md) — M4: visual page builder with nested, responsive blocks (found 2026-10-27)
- [collections-data-blocks-and-filters](drafts/collections-data-blocks-and-filters.md) — M5: collections, data blocks, no-code search/filter/sort (found 2026-10-27)
- [templates-json-v2-import-export](drafts/templates-json-v2-import-export.md) — M6: JSON templates v2, reference page passing (found 2026-10-27)
- [site-polish-media-seo-search](drafts/site-polish-media-seo-search.md) — M7: media, revisions, scheduling, search, SEO (found 2026-10-27)
- [templates-html-to-template-converter](drafts/templates-html-to-template-converter.md) — M8 (optional): HTML page → JSON template (found 2026-10-27)

## Done

- [plans-adapt-skills-to-project](done/plans-adapt-skills-to-project.md) — Plan skills point at another project's files (found 2026-10-27). Cause: skills and launch.json copied from another repo. Fix: pointed them at this repo, removed the duplicate `skills/` folder.

## Discarded

_None._
