# Run in production: Postgres, hosting, media storage

- Found: 2026-10-29, the user asked to add every feature they may need later
- Depends on: Not known yet.
- Related: `core-foundation-auth-admin-shell`, `core-site-reset-and-setup-wizard`

## Problem

Wanted: a live site. Switch the database to PostgreSQL in production (Prisma provider + adapter swap), pick hosting (SPEC.md §20 Q2: Vercel, a VPS or Docker), S3-compatible media storage (R2/S3), a cron for scheduled publishing, a shared store for the login rate limiter, env/secrets setup, health check and error monitoring. Include a Dockerfile and a deploy guide.

2026-11-19: the user will publish through **Hostinger**. Which Hostinger product (VPS, or the managed Node.js web-app hosting) is not decided yet; it decides the database (SQLite file on a persistent disk vs Hostinger's MySQL, which Prisma supports) and how the app is started and updated. The user also wants database create/remove options in the app; see `core-site-reset-and-setup-wizard`.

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
