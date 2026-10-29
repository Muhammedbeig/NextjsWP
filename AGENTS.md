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

## Layout

```
prisma/              schema.prisma, migrations/, seed.ts
src/proxy.ts         fast redirect of logged-out /admin requests
src/app/(site)/      public site
src/app/admin/       login/, (panel)/ (signed-in admin), actions.ts
src/lib/db.ts        Prisma client singleton
src/lib/auth/        token (pure JWT), session (cookies), guard, password, rate-limit, safe-next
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
- **No raw HTML/CSS/JS from editors or templates** (SPEC.md §16).
- Match the surrounding code; small files; server code imports `server-only`.

## Before committing

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `node plans/check.mjs`; all must pass. Commit plan work with the trailer line `Plan: <slug>`.
