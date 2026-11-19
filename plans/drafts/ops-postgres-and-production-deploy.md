# Run in production: Postgres, hosting, media storage

- Found: 2026-10-29, the user asked to add every feature they may need later
- Depends on: Not known yet.
- Related: `core-foundation-auth-admin-shell`, `core-site-reset-and-setup-wizard`

## Problem

Wanted: a live site. Switch the database to PostgreSQL in production (Prisma provider + adapter swap), pick hosting (SPEC.md §20 Q2: Vercel, a VPS or Docker), S3-compatible media storage (R2/S3), a cron for scheduled publishing, a shared store for the login rate limiter, env/secrets setup, health check and error monitoring. Include a Dockerfile and a deploy guide.

2026-11-19: the user will publish through **Hostinger**. Which Hostinger product (VPS, or the managed Node.js web-app hosting) is not decided yet; it decides the database (SQLite file on a persistent disk vs Hostinger's MySQL, which Prisma supports) and how the app is started and updated. The user also wants database create/remove options in the app; see `core-site-reset-and-setup-wizard`.

2026-11-19, user chose Hostinger **managed Node.js hosting** and asked which database suits this and future sites (tools, news/editorial). Research (Hostinger help center and docs, read 2026-11-19):
- Web/Cloud plans, which run the managed Node.js apps, offer **MySQL only**; "MongoDB, Redis, and PostgreSQL aren't offered" there. PostgreSQL needs a VPS or an external provider (Hostinger has a Supabase connection for Node.js apps). Sources: hostinger.com/support/which-databases-and-data-tools-are-supported-at-hostinger/, hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/, hostinger.com/support/connecting-a-supabase-database-to-a-hostinger-node-js-application/.
- Node.js 18/20/22/24; deploy from GitHub/GitLab, an uploaded archive or the Hostinger connector; Hostinger installs, builds and starts the Next.js standalone server. Idle apps are stopped. The docs don't say whether files written at runtime (uploads, a SQLite file) survive redeploys. Source: docs.hostinger.com/node.js/overview.
- Proposed decision (not yet approved): MySQL (MariaDB-compatible) through Prisma's `mysql` provider and `@prisma/adapter-mariadb`, in development and production, one migrations folder. Reasons: included and on the same server (127.0.0.1), no external service or cross-network latency, backups in hPanel, and MySQL is proven for large editorial sites. Supabase Postgres stays an option only if a future site needs Postgres-specific features.
- Uploads: must not depend on unconfirmed runtime file persistence. Either a folder outside the deployed app (confirm with Hostinger) or S3-compatible storage behind `src/lib/storage.ts`.
- Local development: no MySQL available yet. XAMPP's `mysqld.exe` is present but Windows Defender blocks it as potentially unwanted software (not bypassed). Options: the official signed MariaDB installer, or Hostinger's remote MySQL for development.

## Context

- Repo at `0dcf5c7` plus the M1 foundation (Next.js 16, Prisma 7 + SQLite, own session login, admin shell).
- SPEC.md §3 stack, §14 scheduling, §20 Q1 and Q2 are unanswered. AGENTS.md notes the in-memory rate limiter is per process.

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
