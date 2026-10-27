# Set up the Next.js app with database, login and an empty admin (M1)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2 ("now lets go for it")
- Depends on: Not known yet.
- Related: `plans-adapt-skills-to-project`, `blog-editor-and-authors`

## Problem

Wanted: the foundation every other milestone builds on. SPEC.md §18 M1: Next.js 15 (App Router, TypeScript) + Prisma (SQLite in dev) + Auth.js credentials login, an admin shell, and a seeded admin user. Done when you can log in to `/admin`.

Relevant spec sections: §3 tech stack, §4 architecture, §5 data model (all models, so later milestones only add migrations), §15 admin map (shell with sidebar only), §16 security (session + server-side role checks on every mutation, bcrypt, login rate limit), §17 project structure.

## Context

- No application code exists yet. The repo was created for this at `a7acb55` ("Add product spec v0.2 and reference template"); it holds only SPEC.md, the reference template and the plan skills.
- Files that matter: [SPEC.md](../../SPEC.md), [spec/examples/menu-price-guide.template.json](../../spec/examples/menu-price-guide.template.json).
- Open questions from SPEC.md §20 that affect this milestone: database choice (Q1, SQLite→Postgres recommended), hosting target (Q2), single admin vs multiple roles (Q3).
- There is no AGENTS.md for this app yet; the plan skills expect one (see `plans-adapt-skills-to-project`).
- `.claude/launch.json` still points at another project's `landing` dev server on port 3001; it will need an entry for this app.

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
