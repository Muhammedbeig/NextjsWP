# Plan skills point at another project's files

- Found: 2026-10-27, while running /plan-add for the first time in this repo
- Depends on: none
- Related: `core-foundation-auth-admin-shell`

## Problem

The plan skills in `.claude/skills/` were copied from a different project and name files and folders that don't exist here:

- `.claude/skills/plan-write/SKILL.md:12` requires `backend/AGENTS.md` (Go), `frontend/AGENTS.md`, `frontend/DESIGN.md`, `landing/AGENTS.md`, `admin/AGENTS.md`.
- `.claude/skills/plan-dispatch/SKILL.md:13-14` pushes to main and deploys with `deploy/deploy.ps1`; this repo has no remote and no deploy script.
- `.claude/skills/plan-sync/SKILL.md:8-12` runs `git fetch origin` and treats `backend/`, `frontend/`, `landing/`, `admin/` as production code.
- `.claude/launch.json` starts `npm --prefix landing run dev` on port 3001.

There is also a duplicate copy of all six skills in a top-level `skills/` folder (identical files).

`plans/README.md`, `plans/TEMPLATE.md` and `plans/check.mjs` did not exist; minimal versions were created alongside this plan so /plan-add could run.

## Context

- Repo created at `a7acb55`; this is the first plan commit.
- The Next.js app (from `core-foundation-auth-admin-shell`) decides what this repo's AGENTS.md, production paths and dev-server entry should be.

## Cause

The `.claude/skills/` folder and `.claude/launch.json` were copied in from another project (a Go backend + frontend + landing + admin repo with a deploy script) without being adapted. The top-level `skills/` folder was a byte-identical second copy (same SHA-256 for every SKILL.md).

## Change

- `plan-write`: read the root `AGENTS.md` and the SPEC.md sections a plan names, instead of the other project's per-folder AGENTS.md files.
- `plan-dispatch`: follow the root `AGENTS.md`; commit on main; push only when an `origin` remote exists and the user asked; no deploy script yet.
- `plan-sync`: use `origin/main` when a remote exists, else local `main`; "no deploy needed" until a deploy exists; production paths are `src/`, `prisma/`, `public/`.
- `.claude/launch.json`: one `app` entry, `npm run dev` on port 3000.
- Removed the duplicate top-level `skills/` folder.
- The root `AGENTS.md` itself is written by `core-foundation-auth-admin-shell`, together with the app it describes.

## Verify

- `node plans/check.mjs` passes.
- `git grep -n -e "backend/" -e "frontend/" -e "landing" -e "deploy.ps1" -- .claude` finds nothing.

## Fixed

2026-10-27, in the commit "Adapt plan skills to this project" (Plan: plans-adapt-skills-to-project). No deploy needed.

## Report

Done in one commit: skills and launch.json adapted, duplicate `skills/` removed, plans tooling (`plans/README.md`, `plans/TEMPLATE.md`, `plans/check.mjs`) was added in `7c1b531`.
