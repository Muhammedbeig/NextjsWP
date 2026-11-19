# Remove the current website and start another; create or remove the database from the app

- Found: 2026-11-19, the user asked for it while the Starbucks Menu USA homepage was being finished
- Depends on: `ops-mysql-and-hostinger-deploy` (MySQL client, migrations). Touches the admin sidebar and login page; don't run beside another plan that edits them.
- Related: `ops-mysql-and-hostinger-deploy`, `ops-backups-and-restore`, `templates-json-v2-import-export`, `templates-starbucks-homepage-import`, `core-plugins-and-multisite`

## Problem

User's words: "this app works like WordPress … for this website like starbucks menu website, I must be able to easily remove the whole website from theme settings so that I can use the same app for another website. Furthermore it must have needed options to remove db etc or to create db, while keeping in mind I will publish this through Hostinger server."

Wanted:
- **Remove the whole website** from the admin (the user said "from theme settings"), so the same install can become a different site. Today the Starbucks site lives in: the `home` page (`Page`), `Setting["theme"]`, `Setting["site"]` (identity, header, footer, homepage), `Setting["icons"]`, five `Menu` rows, and 75 photos in `uploads/starbucks/`. Posts, authors and users also exist.
- **Create / remove the database** from the app, similar to WordPress's install and reset: set up an empty database with the tables, create the first admin, and wipe or recreate it.
- Must work on a Hostinger server.

User's answers, 2026-11-19:
- Removing a site is a **full wipe**: everything including users, then a first-time setup screen to create a new admin.
- **Save before removing**: export the site (content, design, images) as a site package kept in the admin and downloadable, re-installable in one click; and an **import** option for packages.
- Hosting: Hostinger managed Node.js hosting; database decided in `ops-mysql-and-hostinger-deploy` (MySQL).

- On Hostinger the database itself is created in hPanel (the app's user can't create databases); the app creates and updates the tables on every deployment (`prisma migrate deploy` in the build, from `ops-mysql-and-hostinger-deploy`). So "create db" = tables at deploy + this plan's setup screen; "remove db" = this plan's full wipe (tables stay, emptied); dropping the database is an hPanel action.

## Context

- Commit `740918c` (site-wide product image settings) on top of `6532371` (Starbucks homepage: pages, blocks, importer, mobile nav).
- Recent commits in the area: `740918c`, `6532371`, `fafe9aa` (M3 theme and site parts), `0e74dd4` (M2 blog), `07c2fbf` (M1 foundation).
- Files: `prisma/schema.prisma` (MySQL after `ops-mysql-and-hostinger-deploy`), `prisma/seed.ts` (first admin from `SEED_ADMIN_*`), `src/lib/settings.ts`, `src/lib/storage.ts`, `scripts/starbucks/import-homepage.ts` (re-runnable import, the closest thing to "install this site"), `src/app/admin/(panel)/appearance/`.
- SPEC.md §10.4 describes full-site JSON export; `templates-json-v2-import-export` (M6) owns template import/export. A site package is the whole site (content + design + media) and complements, not replaces, M6 templates.
- Auth: `src/lib/auth/guard.ts` (`requireRole`), `session.ts` (`setSessionCookie`), `password.ts`, `rate-limit.ts` (`createRateLimiter`); uploads: `src/lib/storage.ts`, `src/lib/images.ts` (`processImage`), `src/app/api/uploads/route.ts` (session + same-origin check pattern).

## Cause

Not a bug. Nothing in the app can save a whole site, empty the database, or create the first admin without the command line (`npm run db:seed` needs a shell and `SEED_ADMIN_*`, which Hostinger's managed hosting doesn't give a workflow for).

## Change

New area folder `src/site-packages/` (pure logic + server code) and two screens.

1. **Package format v1** (`src/site-packages/format.ts`, pure, zod): a `.zip` with
   - `manifest.json`: `{ format: "nocode-site-package", version: 1, createdAt, title, counts: {pages, posts, authors, menus, files}, schema: <latest migration name> }`
   - `data.json`: `settings` (keys `theme`, `site`, `icons` only), `menus`, `pages`, `posts` (with authors as `{authorSlug, role, order}`, `categories`/`tags` as slugs), `authors` (no `userId`), `categories`, `tags`, `media`.
   - `uploads/<path>`: every file under `UPLOAD_DIR`.
   - **Never** users, password hashes or sessions. Imported posts get `createdById` = the installing admin.
   - Validation on import reuses the app's schemas: `themeSchema`, `siteSchema`, the icons rule, `menuItemsSchema`, `pageBlocksSchema` + `pageSeoSchema`, post/author zod schemas with the same max lengths; TipTap docs must be `{type:"doc"}` objects ≤ 2 MB each (they are sanitized on render). Unknown keys and setting names are rejected.
   - Limits: zip ≤ 200 MB, ≤ 5,000 entries, total unpacked ≤ 500 MB (checked from the zip directory before inflating), `data.json` ≤ 50 MB; every upload path must pass `storage.ts`'s segment rule (no `..`, no absolute paths) with an image extension. Each image is decoded with sharp and re-encoded **in the same format** (so URLs keep working and only real image bytes are written; the AGENTS.md uploads rule); a file that doesn't decode rejects the package.
   - Zip library: `fflate` (pure JS, no install script).
2. **Store** (`src/site-packages/store.ts`, server-only): packages live in `PACKAGES_DIR` (default `./site-packages`, absolute outside the app in production; added to `.env.example`, `.gitignore` and the deploy guide), never under `UPLOAD_DIR`, so `/uploads/*` can't serve them. File names `<slug-of-title>-<yyyymmdd-hhmmss>.zip`. Functions: list (name, title, date, size, counts from the manifest), read, save, delete.
3. **Export** (`export.ts`): reads all content tables and upload files, writes a package to the store. Used by the Site page and automatically before wipe/install.
4. **Install** (`install.ts`): validate fully first (nothing changes if anything fails); then in one DB transaction delete content tables (everything except `User`) and insert the package rows; then replace the upload folder (write to a temp folder beside it, then swap). Keeps the current users. Clears the settings caches (`revalidatePath("/", "layout")`).
5. **Wipe** (`wipe.ts`): deletes every row of every model, including users (`Prisma.ModelName` drives the list, child tables first, so a new model can't be forgotten), and empties `UPLOAD_DIR`. Saved packages are **kept** (they are the way back). Then creates a one-time setup token (32 random bytes; its SHA-256 stored in `Setting["setup"]` with a 30-minute expiry; the raw token in an httpOnly, SameSite=strict cookie `nc_setup`) and sends the browser to `/setup`.
6. **Admin page** `/admin/site` ("Site tools", sidebar under SITE, Admin only via `requireRole("ADMIN")` on the page and every action; also linked from Appearance as "Switch website…"):
   - **Database**: connected yes/no, server version (`SELECT VERSION()`), applied migrations and whether any are pending (`_prisma_migrations`), row counts per table. Text explains: tables are created and updated automatically on deploy (`npm run db:migrate` locally); the database itself is created or deleted in hPanel.
   - **Site packages**: "Save this site now" (export), list with Download / Install / Delete, and "Import a package" (upload a `.zip`).
   - **Install a package**: replaces the current site's content and design; checkbox "Save the current site first" (on by default); confirm by typing `REPLACE`.
   - **Remove this website and start over** (full wipe): checkbox "Save the current site first" (on by default); confirm by typing the site title and re-entering your password.
   - Upload: `POST /api/site-packages` (session + Admin + same-origin, like `/api/uploads`), streamed to a temp file, validated, then stored. Download: `GET /admin/site/packages/[name]` (Admin, `Content-Disposition: attachment`, name must match the store's pattern).
7. **Setup screen** `/setup` (outside the admin layout, plain styling):
   - Only while there are no users; otherwise it redirects to `/admin/login`.
   - Access (pure, tested `canUseSetup`): a valid `nc_setup` token (after a wipe), **or** the `SETUP_KEY` environment variable entered on the form (fresh deploy; the deploy guide sets a random one), **or** development (`NODE_ENV !== "production"`). In production without either, it explains how to set `SETUP_KEY`. Attempts are rate-limited like login.
   - Form: site title, your name, email, password (≥ 12, twice), and "Start with": an empty site / a saved package / upload a package.
   - Creating the admin is race-safe: inside a transaction, insert `Setting["setup-lock"]` (primary key; a second request fails) and re-check that no user exists. Then sign in (`setSessionCookie`), set the site title, install the chosen package if any, delete the token and lock, redirect to `/admin`.
   - `/admin/login` shows "This site isn't set up yet → Set up" when there are no users.
8. **Seed**: unchanged for development.
9. **Docs**: `docs/deploy-hostinger.md` step 6 becomes "open `/setup`, enter `SETUP_KEY`", plus `PACKAGES_DIR`; README/AGENTS.md layout lines for `src/site-packages/` and the rule that package import validates everything with the app's own schemas.
10. **Tests** (`src/site-packages/*.test.ts`): format round trip (build data → zip → parse → equal); rejects a CSS-injection theme value, a `javascript:` menu link, a `../` upload path, an unknown setting key, wrong format/version, too many entries or too large unpacked size, a non-image file named `.jpg`; `canUseSetup` truth table; the wipe order covers every `Prisma.ModelName`.

## Verify

Locally, on the MariaDB dev database, after `ops-mysql-and-hostinger-deploy` is done:

1. `npm install`; lint, typecheck, `npm test` (new tests above), `npm run build`, `node plans/check.mjs` pass.
2. Browser as Admin, `/admin/site`: Database shows connected, MariaDB 11.8.x, no pending migrations, row counts (75-card site: 1 page, 7 menus, …). "Save this site now" lists a package with counts 1 page / 2 posts / 3 authors / 7 menus / 75 files; Download gives a `.zip` whose `data.json` has no `passwordHash` or email of a user.
3. "Remove this website": wrong title or password is refused; correct → `/setup`. Database counts are all 0 (users too), `uploads/` is empty, the saved package is still there, `/admin` redirects to setup, `/` shows the empty-site home.
4. `/setup` without the cookie in a fresh browser profile and `NODE_ENV=production` (`npm run build && npm start`): refused without `SETUP_KEY`, accepted with it. With the cookie: create an admin and choose the saved package → `/` shows the Starbucks homepage with 75 cards and photos; posts and authors are back; you are signed in as the new admin.
5. Import: upload the downloaded `.zip` → listed; Install with `REPLACE` → site unchanged and working. A copy with `"background":"red;}x{"` in the theme → refused with a message naming the field; nothing changed.
6. On Hostinger (with the deploy guide): `/setup` with `SETUP_KEY` creates the first admin; upload a package made locally and install it; images load after a redeploy (guide step 7).

## Fixed

2026-11-19, in the commit that carries this report. Not pushed: the repo has no remote.

## Report

2026-11-19, done locally; Hostinger check (Verify 6) waits for deployment.

Differences from Change: the Database panel shows applied migrations and the latest one, not "pending" (the migration files aren't in the standalone build to compare against). The fresh-deploy path asks for `SETUP_KEY` once and then issues the same one-time token a wipe does.

Verify (browser, MariaDB dev database):
1. Lint, typecheck, 80 tests (format round trip, unsafe theme/link/path/non-image rejections, entry-count limit, setup access table, wipe covers every model), build, plans check pass.
2. `/admin/site`: Connected · 11.8.2-MariaDB · 1 migration (`init_mysql`) · row counts. "Save this site now" → "Starbucks Menu USA", 1.4 MB, 1 page, 1 post, 3 authors, 6 menus, 75 images; the zip has 77 entries, no `passwordHash`, no admin email.
3. Wipe: wrong title refused ("Type the site title exactly as shown."); correct title + password → `/setup`. Database: every table 0 rows except `Setting["setup"]` (token hash); `uploads/` empty; both saved packages kept; `/admin` → login; `/` shows the empty-site home.
4. Setup with the cookie: created the admin and chose the saved package → signed in, `/admin/site` shows users 1, authors 3, posts 1, pages 1, menus 6, settings 3; `/` shows the Starbucks homepage, 75/75 card images load, the blog post is back. (The production-mode `SETUP_KEY` path is covered by the `canUseSetup` tests, not clicked in a production build.)
5. Upload of a non-zip file named `.zip` → 422 "This file is not a zip package". A tampered theme value is rejected by the format tests (not uploaded through the browser).
