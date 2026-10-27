---
name: plan-sync
description: Bring plans/ up to date with git and production, moving open plans whose commits are pushed (and live, for production code) to plans/done/ and keeping plans/README.md in step with the folders. Use after a push or a deploy, or when the user asks to sync plans.
---

# Sync plans

Run `git fetch origin` first. Then, for each plan in `plans/open/`:

1. Find its commits: the ones its Report lists, plus `git log origin/main --format="%h %ad %s" --date=short --grep="Plan: <slug>"`.
2. Pushed? Each commit must be on main: `git merge-base --is-ancestor <commit> origin/main`.
3. Live? This only applies when the plan changed code that runs in production: `backend/`, `frontend/`, `landing/`, or `admin/`, outside their tests. `deploy/deploy.ps1 -Status` prints the live release, such as `Live: 20261021-084942-10c59b2`, whose last part is the commit. The change is live when `git merge-base --is-ancestor <commit> <live commit>` succeeds. Tests, docs, and plans need no deploy.
4. Everything there: fill in Fixed (date, commits, the release or "no deploy needed"), list the commits in the Report, `git mv` the plan to `plans/done/`, and move its README line to Done with a one-line cause and fix.
5. Something missing (not pushed, not live, a Verify step not run): don't move it. Tell the user what is missing and ask.
6. The user dropped it: `git mv` it to `plans/discarded/`, with one line in the Report saying why.

Then run `node plans/check.mjs`, which checks `plans/README.md` against the folders (every plan listed once, under its folder's heading, and nothing listed that isn't there) and every plan's name, header, and references. Fix what it reports, then commit: `Sync plans`.
