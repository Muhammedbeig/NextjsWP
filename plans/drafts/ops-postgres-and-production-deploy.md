# Run in production: Postgres, hosting, media storage

- Found: 2026-10-29, the user asked to add every feature they may need later
- Depends on: Not known yet.
- Related: `core-foundation-auth-admin-shell`

## Problem

Wanted: a live site. Switch the database to PostgreSQL in production (Prisma provider + adapter swap), pick hosting (SPEC.md §20 Q2: Vercel, a VPS or Docker), S3-compatible media storage (R2/S3), a cron for scheduled publishing, a shared store for the login rate limiter, env/secrets setup, health check and error monitoring. Include a Dockerfile and a deploy guide.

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
