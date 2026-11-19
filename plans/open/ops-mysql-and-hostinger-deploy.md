# Run on MySQL and publish on Hostinger managed Node.js hosting

- Found: 2026-10-29, the user asked to add every feature they may need later (was `ops-postgres-and-production-deploy`); scoped 2026-11-19 to MySQL + Hostinger
- Depends on: none. Must land before `core-site-reset-and-setup-wizard` (which needs the MySQL client). Not alongside other plans that add migrations.
- Related: `core-foundation-auth-admin-shell`, `core-site-reset-and-setup-wizard`, `ops-backups-and-restore`

## Problem

Wanted: a live site on the user's chosen host. Original draft (2026-10-29) asked for Postgres, hosting, media storage, scheduling cron, a shared rate-limit store, env setup, health check and a deploy guide.

2026-11-19: the user chose **Hostinger managed Node.js hosting** (Business/Cloud web-app hosting) and asked which database suits this and future sites (tools, news/editorial). For local development the user first chose **Hostinger remote MySQL**, then (same day) wanted the database on this PC with XAMPP, keeping the Starbucks site local, and turned Defender's real-time protection off. XAMPP's `C:\xampp\mysql\bin\mysqld.exe` (MariaDB 10.4.32, unsigned, dated 2023-10-30) is detected by Defender as `Virus:Win32/Expiro.HNW!MTB` (severity 5, a file-infecting virus; detections 2026-11-19 10:06); the same threat ID was detected on 2026-11-08 on other executables under the user's `.codex` folder. It must not be run. Local development uses either the official MariaDB installer (≥ 10.6; 10.4 is end-of-life anyway) after the PC is cleaned, or Hostinger remote MySQL.

Out of scope here (still wanted, own plans): scheduled publishing cron, backups (`ops-backups-and-restore`), object storage (only if the upload check below fails), shared rate-limit store (one process on Hostinger; the in-memory limiter resets when the idle app is stopped, which is acceptable).

## Context

- Commit `1987c12`. Recent commits in the area: `07c2fbf` (M1: Prisma 7 + SQLite through `@prisma/adapter-better-sqlite3`), `6532371` and `740918c` (pages, Starbucks import, image settings).
- SQLite is wired in: `prisma/schema.prisma:9` (`provider = "sqlite"`), `prisma/migrations/migration_lock.toml`, `src/lib/db.ts:2,11`, `prisma/seed.ts:2,22`, `scripts/starbucks/import-homepage.ts:8,49`, `package.json` (`@prisma/adapter-better-sqlite3`, `allowScripts` `better-sqlite3`), `.env.example:4`, AGENTS.md stack table. No raw SQL anywhere.
- The local SQLite database holds only re-creatable data (checked 2026-11-19): 1 user, 3 authors and 2 posts from the seed and M2 checks, 1 page, 7 menus, 3 settings from the Starbucks import; 75 photos in `uploads/starbucks/`. No production database exists.
- Hostinger facts (read 2026-11-19):
  - Web/Cloud plans offer MySQL only; "MongoDB, Redis, and PostgreSQL aren't offered"; PostgreSQL needs a VPS or an external provider such as Supabase. https://www.hostinger.com/support/which-databases-and-data-tools-are-supported-at-hostinger/
  - Node.js apps connect to the plan's MySQL with environment variables, host 127.0.0.1. https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/
  - Node 18/20/22/24; deploy from GitHub/GitLab, an uploaded archive or the Hostinger connector; Hostinger installs, runs the `build` script and starts the app; idle apps are stopped; runtime file persistence is not documented. https://docs.hostinger.com/node.js/overview
  - Next.js: always built as standalone output (Hostinger merges `output` into the config; it must be a plain object export in `.js/.mjs/.ts/.mts`), output directory `.next`, env vars in the app's Environment Variables section. https://docs.hostinger.com/node.js/overview-1/next
- This repo has no git remote yet; Hostinger deploys from a GitHub/GitLab repo or an uploaded archive.

## Cause

Not a bug. The app only runs on SQLite, and Hostinger's managed Node.js hosting offers MySQL, not SQLite on a documented persistent disk and not PostgreSQL.

Database decision: **MySQL** (MariaDB-compatible) in development and production. Reasons: included in the plan and on the same server (127.0.0.1, no network hop, no external account or cost), backed up in hPanel, and MySQL carries very large editorial sites (WordPress). Supabase Postgres was considered: external service, cross-network latency, its own limits; only worth it if a future site needs Postgres-specific features.

## Change

1. **Packages** (`package.json`, lock): remove `@prisma/adapter-better-sqlite3` and the `better-sqlite3` `allowScripts` entry; add `@prisma/adapter-mariadb@7.10.1` (works with MySQL and MariaDB; brings the pure-JS `mariadb` driver, no install script). Check the adapter's constructor in its README at install time.
2. **One client factory** `src/lib/db-client.ts` (no `server-only`, used by the app and by scripts):
   - `mariadbConfig(url)`: parses `mysql://user:password@host:port/database` (also `mariadb://`), decodes %-escapes in user and password, default port 3306, `connectionLimit` from `DB_CONNECTION_LIMIT` (default 5), throws a clear error for any other scheme (e.g. an old `file:` URL).
   - `createPrismaClient()`: reads `DATABASE_URL`, returns `new PrismaClient({ adapter: new PrismaMariaDb(mariadbConfig(url)) })`.
   - `src/lib/db.ts`, `prisma/seed.ts` and `scripts/starbucks/import-homepage.ts` use it instead of building their own SQLite client.
   - Test `src/lib/db-client.test.ts`: parses host/port/user/database, decodes an encoded password, defaults the port and limit, rejects `file:./prisma/dev.db` and `postgres://`.
3. **Schema** `prisma/schema.prisma`: `provider = "mysql"`. Prisma maps `String` to `VARCHAR(191)`, so set sizes where the app allows longer values:
   - `Post.title @db.VarChar(255)`, `Post.excerpt @db.Text`, `Post.coverImage @db.VarChar(1000)`
   - `Author.shortBio @db.Text`, `Author.avatar @db.VarChar(1000)`
   - `Media.url @db.VarChar(1000)`, `Media.sourceUrl @db.VarChar(1000)`, `Media.alt @db.Text`, `Media.filename @db.VarChar(255)`
   - `Page.title @db.VarChar(255)`, `Page.slug @db.VarChar(200)`
   - Keep the "SQLite has no arrays" comment accurate (say "stored as JSON").
4. **Migrations**: delete the four SQLite migrations and `migration_lock.toml` (no production database exists; they can't run on MySQL) and create one `init_mysql` migration with `npm run db:migrate -- --name init_mysql`. AGENTS.md's "one migration per feature" applies again from here.
5. **Prisma config** `prisma.config.ts`: add `shadowDatabaseUrl` from `SHADOW_DATABASE_URL` when set. Hostinger accounts can't create databases from a client, so `prisma migrate dev` needs a second, empty database made in hPanel.
6. **Build** `package.json`: `"build": "prisma migrate deploy && next build"` so every Hostinger deployment applies pending migrations before building (Hostinger runs the `build` script; `postinstall` already runs `prisma generate`). Local `npm run build` therefore needs the dev database reachable.
7. **Uploads** `src/lib/storage.ts`: unchanged API. In production, log one clear error at first use if `UPLOAD_DIR` is unset or relative (the standalone server's working directory is not the project folder). The deploy guide sets it to an absolute folder outside the deployed app. The guide's step 9 checks that an uploaded image survives a redeploy; if it doesn't, write a draft `ops-object-storage-for-media` (S3-compatible, e.g. Cloudflare R2, behind the same storage seam) and stop.
8. **`.env.example`**: `DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"` with a note (dev: the Hostinger remote MySQL host and a dev database; production: 127.0.0.1 and the production database), `SHADOW_DATABASE_URL`, `DB_CONNECTION_LIMIT`, and `UPLOAD_DIR` (absolute in production). Passwords with `@ : / ?` must be %-encoded.
9. **Deploy guide** `docs/deploy-hostinger.md`, plain steps for the user:
   1. hPanel → Databases → MySQL: create three databases and users: `…_prod` (the live site), `…_dev` (development) and `…_shadow` (empty, for `prisma migrate dev`).
   2. hPanel → Remote MySQL: allow this PC's IP for `…_dev` and `…_shadow` only. Never open the production database to remote access.
   3. Local `.env`: `DATABASE_URL` → `…_dev` on the remote host shown in hPanel, `SHADOW_DATABASE_URL` → `…_shadow`. Then `npm run db:migrate`, `npm run db:seed`, `npm run import:starbucks -- "<folder>"`.
      Local alternative (steps 1–3 for dev only): the official MariaDB installer from mariadb.org, a `nocode_dev` database, `DATABASE_URL="mysql://root:…@127.0.0.1:3306/nocode_dev"`; no shadow database needed (a local root user can create it). Never use an unofficial or flagged database program.
   4. Put the code on GitHub (private repo) or build an archive without `node_modules`, `.next`, `.env`, `prisma/dev.db`, `uploads`.
   5. hPanel → Websites → Add → Node.js app: source GitHub/archive, Node 24, framework Next.js, build script `build`, output `.next`.
   6. Environment variables: `DATABASE_URL` (127.0.0.1, `…_prod`), `AUTH_SECRET` (new, 32+ random characters), `SITE_URL` (the https domain), `UPLOAD_DIR` (absolute folder outside the app, e.g. in the account's home), and the setup key from `core-site-reset-and-setup-wizard`.
   7. Deploy; the build applies migrations, creating the tables in `…_prod`.
   8. Open `/setup` to create the first admin (from `core-site-reset-and-setup-wizard`; until that plan lands, the guide says the site can't get its first admin in production).
   9. Upload an image in the admin, redeploy, and check the image still loads.
   - Plus: how to update (push / re-upload, migrations run automatically), and where the logs and Restart button are.
10. **AGENTS.md**: stack row (MySQL/MariaDB through `@prisma/adapter-mariadb`, shadow database), first-run steps, and rules: the dev database is remote, so never run `prisma migrate reset` or point `.env` at the production database; production uses 127.0.0.1.
11. **Tests**: `db-client.test.ts` (above). The existing 53 tests must still pass; none touch the database.

## Verify

Needs the user's Hostinger databases (guide steps 1–3) first.

1. `npm install` succeeds with no `better-sqlite3` build. `npm run db:migrate -- --name init_mysql` creates `prisma/migrations/<ts>_init_mysql/migration.sql` (MySQL syntax: `VARCHAR(255)`, `JSON`, `DATETIME(3)`) and `migration_lock.toml` says `provider = "mysql"`; `npx prisma migrate status` reports the database is up to date.
2. `npm run db:seed` prints "Admin created" and "Demo content created"; `npm run import:starbucks -- "C:\Users\Muham\starbucksmenuusa.com"` prints 26 blocks, 14 menu sections, 75 cards, 75 photos.
3. `npm run lint`, `npm run typecheck`, `npm test` (including `db-client.test.ts`), `npm run build` (migrate deploy reports no pending migrations) and `node plans/check.mjs` pass.
4. Browser (dev server against the remote dev database): `/` shows the Starbucks homepage with 75 cards; admin login works; a post with a 200-character title and a 500-character excerpt saves and shows; an uploaded image appears. Note page load times (remote database) in the report.
5. On Hostinger (user, guided by `docs/deploy-hostinger.md`): the deployment log shows `prisma migrate deploy` applying `init_mysql`; the site answers at its domain. Steps 8–9 of the guide are checked when `core-site-reset-and-setup-wizard` lands.

## Fixed

2026-11-19, in the commit that carries this report. Not pushed: the repo has no remote. Hostinger steps (Verify 5) wait for the user's deployment.

## Report

2026-11-19, done locally.

- Local database: the official MariaDB 11.8.2 MSI (winget's catalog URL; the slow connection made winget's own download fail, so it was fetched with resume and checked against winget's SHA-256 `c8385b05…4194a`), installed as the `MariaDB` service, database `nocode_dev`, root password generated and kept only in `.env`. A stale BOM-prefixed `DATABASE_URL` line in `.env` hid the new one; removed.
- Differences from Change: `.env.example` documents local MariaDB first; `.claude/launch.json` gained a `prod` config (`next start -p 3001`) for cache checks; the prune step and `docs/deploy-hostinger.md` were extended by `site-speed-seo-foundation` and `core-site-reset-and-setup-wizard`.
- Verify: 1. `init_mysql` created and applied (`DATETIME(3)`, `JSON`, `VARCHAR(255)`, lock `provider = "mysql"`). 2. Seed: admin + demo content + main menu; Starbucks import: 26 blocks, 14 menu sections, 75 cards, 75 photos. 3. Lint, typecheck, 80 tests, build (`No pending migrations to apply`), plans check pass. 4. Browser on MariaDB: homepage with 75 cards, login, pages, packages all work. 5. Hostinger: not yet (user).
