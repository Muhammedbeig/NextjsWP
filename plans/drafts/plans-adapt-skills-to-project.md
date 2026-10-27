# Plan skills point at another project's files

- Found: 2026-10-27, while running /plan-add for the first time in this repo
- Depends on: Not known yet.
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

Not known yet.

## Change

Not known yet.

## Verify

Not known yet.

## Fixed

Not yet.

## Report

Not started.
