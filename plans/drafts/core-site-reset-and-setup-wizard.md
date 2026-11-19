# Remove the current website and start another; create or remove the database from the app

- Found: 2026-11-19, the user asked for it while the Starbucks Menu USA homepage was being finished
- Depends on: Not known yet.
- Related: `ops-postgres-and-production-deploy`, `ops-backups-and-restore`, `templates-json-v2-import-export`, `templates-starbucks-homepage-import`, `core-plugins-and-multisite`

## Problem

User's words: "this app works like WordPress … for this website like starbucks menu website, I must be able to easily remove the whole website from theme settings so that I can use the same app for another website. Furthermore it must have needed options to remove db etc or to create db, while keeping in mind I will publish this through Hostinger server."

Wanted:
- **Remove the whole website** from the admin (the user said "from theme settings"), so the same install can become a different site. Today the Starbucks site lives in: the `home` page (`Page`), `Setting["theme"]`, `Setting["site"]` (identity, header, footer, homepage), `Setting["icons"]`, five `Menu` rows, and 75 photos in `uploads/starbucks/`. Posts, authors and users also exist.
- **Create / remove the database** from the app, similar to WordPress's install and reset: set up an empty database with the tables, create the first admin, and wipe or recreate it.
- Must work on a Hostinger server.

User's answers, 2026-11-19:
- Removing a site is a **full wipe**: everything including users, then a first-time setup screen to create a new admin.
- **Save before removing**: export the site (content, design, images) as a site package kept in the admin and downloadable, re-installable in one click; and an **import** option for packages.
- Hosting: Hostinger managed Node.js hosting; database choice researched in `ops-postgres-and-production-deploy` (MySQL proposed).

Open questions for /plan-write (some answered above):
- What "remove the website" deletes: only design and pages (theme, header/footer, menus, pages, page media), or also posts, authors and all uploads? Do admin users stay?
- Should the site be saved first (download a template/backup) and be re-importable later, e.g. keep several sites as templates and switch between them?
- Is "remove db" a full wipe (back to the setup screen) or a reset to an empty site? Who may do it (Admin only), and with what confirmation?
- Hostinger product: VPS or managed Node.js hosting. On managed hosting the database is usually Hostinger's MySQL, created in hPanel; the app may only be able to create tables, not the database itself.

## Context

- Commit `740918c` (site-wide product image settings) on top of `6532371` (Starbucks homepage: pages, blocks, importer, mobile nav).
- Recent commits in the area: `740918c`, `6532371`, `fafe9aa` (M3 theme and site parts), `0e74dd4` (M2 blog), `07c2fbf` (M1 foundation).
- Files: `prisma/schema.prisma` (SQLite through `@prisma/adapter-better-sqlite3`), `prisma/seed.ts` (first admin from `SEED_ADMIN_*`), `src/lib/settings.ts`, `src/lib/storage.ts`, `scripts/starbucks/import-homepage.ts` (re-runnable import, the closest thing to "install this site"), `src/app/admin/(panel)/appearance/`.
- SPEC.md §10.4 describes full-site JSON export; `templates-json-v2-import-export` (M6) owns template import/export.

## Cause

Not known yet.

## Change

Not known yet.

## Verify

Not known yet.

## Fixed

Not yet.

## Report

Not started.
