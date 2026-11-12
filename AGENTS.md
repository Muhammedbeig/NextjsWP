# AGENTS.md

How to work in this repo. The product spec is [SPEC.md](SPEC.md); work is tracked in [plans/](plans/README.md).

## Stack

| Piece | Version | Notes |
|-------|---------|-------|
| Node | ≥ 24 | npm 11 (install scripts must be listed under `allowScripts` in package.json) |
| Next.js | 16.4.3 | App Router, `src/` dir, Turbopack. Route guard lives in `src/proxy.ts` (Next 16's name for middleware) |
| React | 19.3.1 | |
| TypeScript | 6.0.3 | Not 7 yet: Next's type check and ESLint's parser use the TS JS API |
| Prisma | 7.10.1 | Config in `prisma.config.ts`; client generated to `src/generated/prisma` (gitignored); SQLite through `@prisma/adapter-better-sqlite3` |
| Tailwind CSS | 4.3 | Admin UI only. The public site will use the theme engine (SPEC.md §7) |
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

First run: copy `.env.example` to `.env`, fill it in, then `npm install`, `npm run db:migrate`, `npm run db:seed`.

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
- Match the surrounding code; small files; server code imports `server-only`.

## Before committing

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `node plans/check.mjs`; all must pass. Commit plan work with the trailer line `Plan: <slug>`.
