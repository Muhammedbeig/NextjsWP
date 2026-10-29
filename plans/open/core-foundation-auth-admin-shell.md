# Set up the Next.js app with database, login and an empty admin (M1)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2 ("now lets go for it")
- Depends on: none
- Related: `plans-adapt-skills-to-project`, `blog-editor-and-authors`

## Problem

Wanted: the foundation every other milestone builds on. SPEC.md §18 M1: Next.js (App Router, TypeScript) + Prisma (SQLite in dev) + a credentials login, an admin shell, and a seeded admin user. Done when you can log in to `/admin`.

Relevant spec sections: §3 tech stack, §4 architecture, §5 data model (`User`, `Role`), §15 admin map (shell only), §16 security (session + server-side role checks, bcrypt, login rate limit), §17 project structure.

## Context

- No application code exists yet. Repo at `77e97d1`; it holds SPEC.md, the reference template, the plan skills and `plans/`.
- Files that matter: [SPEC.md](../../SPEC.md), [AGENTS.md](../../AGENTS.md) (written by this plan), [.claude/launch.json](../../.claude/launch.json) (already set to `npm run dev` on port 3000 by `plans-adapt-skills-to-project`).
- Open questions from SPEC.md §20 (Q1 database, Q2 hosting, Q3 roles) were not answered; the user said to go ahead, so this plan takes the spec's recommended defaults: SQLite now through Prisma (Postgres later is a provider + adapter swap), the three roles from §2, hosting undecided (nothing in M1 depends on it).
- Package versions checked on npm on 2026-10-27: `next` latest is 16.4.3 (spec said 15); `next-auth` v5 is still `5.0.0-beta.32`; `prisma`'s `latest` tag is `8.0.0-rc.27` while `@prisma/client` latest is 7.10.1; `typescript` latest is 7.0.2 (the native compiler); Node here is v24.19.0, npm 11.17.0.

## Cause

Nothing exists to build on: no `package.json`, no app, no database, no login. Every later milestone needs a running app, a database with migrations, a session, and a protected admin area.

## Change

Decisions (technical, made here; product questions stay in SPEC.md §20):

- **Next.js 16.4.3**, React 19.3.1, App Router, `src/` directory. SPEC.md §3/§4 updated from "15" to "16". Route protection uses Next 16's `src/proxy.ts` (the renamed middleware).
- **TypeScript 6.0.3**, not 7: 7 is the native compiler and tooling that uses the TypeScript JS API (Next's type check, ESLint's TS parser) may not support it yet.
- **Prisma 7.10.1** (`prisma`, `@prisma/client`, `@prisma/adapter-better-sqlite3`), not the 8.0 release candidate. Prisma 7 config lives in `prisma.config.ts` (schema path, migrations path, seed command, datasource URL from `DATABASE_URL`). Generator `prisma-client` with output `src/generated/prisma` (gitignored).
- **Auth: own small session instead of Auth.js**, because Auth.js v5 is still beta and M1 only needs email + password. A JWT signed with `jose` (HS256, `AUTH_SECRET`) in an `httpOnly`, `sameSite=lax`, `secure` in production cookie `nc_session`, 7-day expiry, payload `{ sub: userId, role }`. Passwords with `bcryptjs` (cost 12). SPEC.md §3 updated; Auth.js can be added later if OAuth logins are wanted.
- **Only `User` + `Role` in this migration.** Each later milestone adds its own models (SPEC.md §5 is the target), so migrations stay small and reviewable.
- **Tailwind CSS 4.3** via `@tailwindcss/postcss` for the admin UI.
- **Zod 4** for validating the login form input.

Files:

- `package.json`: scripts `dev`, `build`, `start`, `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `db:migrate` (`prisma migrate dev`), `db:seed` (`prisma db seed`); `postinstall`: `prisma generate`.
- `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs` (eslint-config-next flat config), `vitest.config.ts`.
- `.env.example` with `DATABASE_URL="file:./dev.db"`, `AUTH_SECRET=`, `SEED_ADMIN_EMAIL=`, `SEED_ADMIN_PASSWORD=`, `SEED_ADMIN_NAME=` (no real values). The local `.env` is gitignored; `.gitignore` also gets `src/generated/` and `next-env.d.ts`.
- `prisma/schema.prisma`: `User { id, email @unique, name, passwordHash, role Role @default(AUTHOR), createdAt, updatedAt }`, `enum Role { ADMIN EDITOR AUTHOR }`, SQLite datasource.
- `prisma/seed.ts`: upserts one ADMIN from the `SEED_ADMIN_*` env vars; fails with a clear message if they are missing or the password is shorter than 12 characters; never prints the password.
- `src/lib/db.ts`: Prisma client singleton with the better-sqlite3 adapter (reused across dev hot reloads).
- `src/lib/auth/password.ts`: `hashPassword`, `verifyPassword`.
- `src/lib/auth/session.ts`: `createSessionToken`, `verifySessionToken` (pure, testable), `setSessionCookie`, `getSession`, `clearSessionCookie`.
- `src/lib/auth/guard.ts`: `requireUser()` (reads the session, loads the user from the DB, redirects to `/admin/login` if missing or deleted) and `requireRole(...roles)`; every admin page and every mutating server action calls one of them. This is the real check; the proxy is only a fast redirect.
- `src/lib/auth/rate-limit.ts`: in-memory fixed window, 5 failed attempts per email+IP per 15 minutes (per process; noted in AGENTS.md as needing a shared store when running more than one instance).
- `src/proxy.ts`: for `/admin/:path*` except `/admin/login`, redirect to `/admin/login?next=<path>` when the cookie is missing or its JWT doesn't verify.
- `src/app/layout.tsx`, `src/app/globals.css`.
- `src/app/(site)/page.tsx`: placeholder public home ("Site coming soon") until pages exist.
- `src/app/admin/login/page.tsx` + `login-form.tsx` (client, `useActionState`): email + password, generic error "Email or password is incorrect", rate-limit message; redirects already-logged-in users to `/admin`.
- `src/app/admin/actions.ts`: `login` (zod-validated, rate-limited, constant-ish time by always running bcrypt, safe `next` redirect limited to `/admin` paths) and `logout`.
- `src/app/admin/(panel)/layout.tsx`: `requireUser()`, sidebar with the SPEC.md §15 sections; sections not built yet are shown greyed with a "Soon" tag and are not links; top bar with user name, role and a Log out button.
- `src/app/admin/(panel)/page.tsx`: dashboard with a welcome card and "what's next" list.
- Tests (`vitest`): session token round-trip, tampered and expired tokens rejected; rate limiter blocks the 6th failure and resets after the window; password hash verifies and rejects a wrong password.
- `AGENTS.md`: stack and versions, folder layout, commands, the auth rule (every admin page/mutation calls `requireUser`/`requireRole`), secrets rule (never commit `.env`, never print seed passwords), and the checks to run before committing.

## Verify

1. `npm install` completes; `npx prisma migrate dev --name init` creates `prisma/migrations/*_init` and `prisma/dev.db`.
2. `npm run db:seed` prints that the admin was created/updated, without the password.
3. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass.
4. With `npm run dev` (launch config `app`), in the browser at `http://localhost:3000`:
   - `/` shows the placeholder home.
   - `/admin` while logged out redirects to `/admin/login?next=%2Fadmin`.
   - A wrong password shows "Email or password is incorrect" and stays on the login page.
   - The seeded admin's credentials land on `/admin` with the sidebar and the user's name and role.
   - Log out returns to `/admin/login`, and `/admin` redirects again.
5. `node plans/check.mjs` passes.

## Fixed

2026-10-29, in the commit that carries this report (trailer `Plan: core-foundation-auth-admin-shell`). Not pushed: the repo has no remote.

## Report

2026-10-29, done; every Verify step passed.

Differences from Change, and why:
- Token helpers live in `src/lib/auth/token.ts` (pure, no Next imports) so the proxy and the tests can use them; `session.ts` re-exports them and holds the cookie functions.
- `DATABASE_URL` is `file:./prisma/dev.db` (the plan said `file:./dev.db`): the Prisma CLI and the runtime adapter both resolve it from the project root, so this puts the file in `prisma/` as intended.
- Added `src/lib/auth/safe-next.ts` with its own tests, `getCurrentUser()` in `guard.ts` (the login page uses it so a valid cookie for a deleted user can't loop between `/admin` and `/admin/login`), and the `server-only` package.
- Dev tooling: ESLint 9 (eslint-config-next 16 flat config), Vitest 3, `tsx` for the seed, `dotenv` for `prisma.config.ts`. npm 11 skips install scripts by default, so `better-sqlite3`, `prisma`, `@prisma/engines`, `esbuild` and `unrs-resolver` are listed under `allowScripts` in package.json.
- The C: drive was nearly full during install; the npm download cache was cleared to make room.

Verify results:
1. `npm install` OK; `prisma migrate dev --name init` created `prisma/migrations/20261029065430_init` and `prisma/dev.db`.
2. `npm run db:seed` printed "Admin created: <email>", no password.
3. `npm run lint`, `npm run typecheck`, `npm test` (10 tests in 4 files) and `npm run build` pass.
4. In the browser: `/` shows "Site coming soon"; `/admin` logged out goes to `/admin/login?next=%2Fadmin`; a wrong password shows "Email or password is incorrect"; the seeded admin lands on `/admin` with the sidebar, name and role; Log out goes to `/admin/login` and `/admin` redirects again. No console errors.
5. `node plans/check.mjs` passes.

Left for later: nothing in M1. User management (`/admin/users`) is in `core-users-invites-password-reset`.
