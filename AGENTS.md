# AGENTS.md

How to work in this repo. The product spec is [SPEC.md](SPEC.md); work is tracked in [plans/](plans/README.md).

## Stack

| Piece | Version | Notes |
|-------|---------|-------|
| Node | ≥ 24 | npm 11 (install scripts must be listed under `allowScripts` in package.json) |
| Next.js | 16.4.6 | App Router, `src/` dir, Turbopack. Route guard lives in `src/proxy.ts` (Next 16's name for middleware). `next build` refuses versions with known advisories: upgrade the patch version when it says so |
| React | 19.3.1 | |
| TypeScript | 6.0.3 | Not 7 yet: Next's type check and ESLint's parser use the TS JS API |
| Prisma | 7.10.1 | Config in `prisma.config.ts`; client generated to `src/generated/prisma` (gitignored); MySQL/MariaDB through `@prisma/adapter-mariadb`, built only by `src/lib/db-client.ts` |
| Database | MariaDB 11.8 (local) / MySQL (Hostinger) | Local server installed from mariadb.org; production is the Hostinger plan's MySQL at 127.0.0.1. Deploy guide: [docs/deploy-hostinger.md](docs/deploy-hostinger.md) |
| Tailwind CSS | 4.3 | Admin UI, plus site role utilities (`text-fg`, `bg-card`, `border-line`, `text-accent`, …) mapped to theme vars in `globals.css` |
| Zod | 4 | Validate every form and server action input |
| Auth | own | `jose` JWT in the `nc_session` cookie + `bcryptjs` (cost 12) |
| Tests | Vitest 3 | `src/**/*.test.ts` |
| Rich text | TipTap 3.33 | `@tiptap/html/server` renders on the server; `sanitize-html` after it |
| Images | sharp 0.35 | Uploads re-encoded, max width 2400 |

## Layout

```
prisma/              schema.prisma, migrations/, seed.ts (admin + demo content on an empty site)
src/proxy.ts         fast redirect of logged-out /admin requests
src/app/(site)/      public site: /, /blog, /blog/[slug], category/tag archives, /author/[slug] (+ rss.xml), /authors
src/app/admin/       login/, (panel)/ (posts, authors, settings), preview/ (drafts, behind login), actions.ts
src/app/api/uploads  image upload (session + same-origin); src/app/uploads/ serves the files
src/editor/          TipTap: extensions.ts (the one schema), nodes/, render.ts (server HTML), Editor.tsx + menus
src/posts/           status/visibility, permissions (pure), schema (zod), queries, PostView, PostList
src/authors/         byline rules + settings, profile fields, JSON-LD, Byline/AuthorBox components
src/theme/           theme schema + typed values, defaults, palette generator/contrast, presets, fonts, toCss (pure)
src/site-parts/      site/header/footer/menu schemas, SiteHeader/SiteFooter (shared by site and builder), MobileNav, ThemeStyle
src/blocks/          page block schemas (zod, typed values only) + server renderers + small client islands (filter, sort)
src/site-pages/      published page queries and PageView; `/` shows Setting["site"].homepage, `/[...slug]` other pages
src/importers/       Markdown export reader + site importers (starbucks/); run by scripts/starbucks/import-homepage.ts
src/site-packages/   whole-site packages (.zip: data.json + uploads, never users): format (zod), export, install, wipe, setup
src/app/setup/       first-run screen: creates the first admin while there are no users (token after a wipe, or SETUP_KEY)
src/lib/             db, auth/, slug, url, sanitize, storage, images, settings, rss, json-ld, dates
src/components/ui/   shared admin styles and inputs
```

SPEC.md §17 is the target layout as later milestones land.

## Commands

| Command | What |
|---------|------|
| `npm run dev` | Dev server on http://localhost:3000 (launch config `app`) |
| `npm run db:migrate -- --name <name>` | Create and apply a migration |
| `npm run db:seed` | Create or update the admin from `SEED_ADMIN_*` in `.env` |
| `npm test` / `npm run lint` / `npm run typecheck` / `npm run build` | Checks |
| `node plans/check.mjs` | Check the plans folder |
| `npm run import:starbucks -- "<folder>"` | Import the Starbucks Menu USA homepage from its Elementor exports (re-runnable) |

First run: install MariaDB (mariadb.org) and create the `nocode_dev` database, copy `.env.example` to `.env`, fill it in, then `npm install`, `npm run db:migrate`, `npm run db:seed`. `npm run build` runs `prisma migrate deploy` first, so it needs the database running.

## Rules

- **Auth:** every admin page and every mutating server action calls `requireUser()` or `requireRole(...)` from `src/lib/auth/guard.ts`. The proxy is only a convenience redirect, never the check. Roles are read from the database, not the token.
- **Secrets:** never commit `.env`; never print or log seed passwords, `AUTH_SECRET` or tokens; never write them into plans.
- **Rate limit:** login uses an in-memory limiter (5 failures per email + IP per 15 min). It is per process: running more than one instance needs a shared store (e.g. Redis).
- **Migrations:** one per milestone/feature, named after it. Add only the models that feature needs (SPEC.md §5 is the target).
- **No raw HTML/CSS/JS from editors or templates** (SPEC.md §16). Rich text is TipTap JSON; a node or mark exists only if it is in `src/editor/extensions.ts`, and rendered HTML always goes through `sanitizeRichHtml`. Colors are token names, never CSS values.
- **Post permissions** live in `src/posts/permissions.ts` (pure, tested). Public queries use `publicPostWhere()`; drafts are only visible at `/admin/preview/...`.
- **Rich-text JSON from the browser** must be plain JSON before it reaches a server action (`plainJson` in `Editor.tsx`): ProseMirror attrs have a null prototype and otherwise arrive as unreadable temporary references.
- **Uploads** go through `processImage` (bytes decide the format; re-encoded) and `src/lib/storage.ts`; never write user files anywhere else.
- **Windows file names are case-insensitive**: don't create `Foo.tsx` next to `foo.ts`.
- **Theme and site values are typed** (`src/theme/values.ts`): add a new style value only with a strict pattern and a test that rejects CSS injection. Public components use role utilities or `t-<role>` type classes, never fixed colors. Generated theme CSS lives in `@layer base/components`, so keep site CSS in layers too or it overrides the theme.
- **After `prisma migrate`, restart the dev server**: the cached Prisma client lacks new models until then.
- **Site packages** are untrusted input: `readPackage` validates every value with the app's own schemas and `cleanImages` re-encodes every image. A new model must be added to `src/site-packages/models.ts` (a test fails otherwise) and, if it holds site content, to export/install.
- **Database**: never point `.env` at the production database and never run `prisma migrate reset` against a shared one. MySQL `String` is `VARCHAR(191)`: give any field that zod lets grow past 191 characters an explicit `@db.VarChar(n)` or `@db.Text`.
- **Never rewrite source files with PowerShell `Get-Content`/`Set-Content`**: Windows PowerShell 5.1 reads them in the ANSI code page and turns `…`/`§` into `â€¦`/`Â§`. Use the Edit/Write tools or Node.
- **Responsive**: the header switches to the mobile menu (`MobileNav`) below `lg` (1024 px); check new public UI at 375, 768 and 1280 px with no sideways page scroll.
- **Keep it light (Hostinger inode/disk limits, one install per site)**: every new dependency must justify its size and file count; prefer Next.js built-ins or a few lines of our own code. Public pages are cached (`revalidate` + the admin's `revalidatePath("/", "layout")`); never add `connection()`/cookies to public routes without a reason. Images go through `next/image` (WebP, few widths).
- **Structured data** comes from `src/seo/graph.ts` (one `@graph` per page). No Offer prices or ratings unless the site really sells the item and has real reviews.
- Match the surrounding code; small files; server code imports `server-only`.

## Before committing

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `node plans/check.mjs`; all must pass. Commit plan work with the trailer line `Plan: <slug>`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
