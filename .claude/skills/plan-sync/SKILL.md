---
name: plan-sync
description: Bring plans/ up to date with git and production, moving open plans whose commits are pushed (and live, for production code) to plans/done/ and keeping plans/README.md in step with the folders. Use after a push or a deploy, or when the user asks to sync plans.
---

# Sync plans

Let `<base>` be `origin/main` when the repo has an `origin` remote (run `git fetch origin` first), otherwise local `main`. Then, for each plan in `plans/open/`:

1. Find its commits: the ones its Report lists, plus `git log <base> --format="%h %ad %s" --date=short --grep="Plan: <slug>"`.
2. Landed? Each commit must be on `<base>`: `git merge-base --is-ancestor <commit> <base>`.
3. Live? There is no deploy setup yet, so write "no deploy needed" under Fixed. Once a deploy exists, this applies only to app code that runs in production (`src/`, `prisma/`, `public/`, outside tests), and the change is live when the live release's commit contains it.
4. Everything there: fill in Fixed (date, commits, the release or "no deploy needed"), list the commits in the Report, `git mv` the plan to `plans/done/`, and move its README line to Done with a one-line cause and fix.
5. Something missing (not pushed, not live, a Verify step not run): don't move it. Tell the user what is missing and ask.
6. The user dropped it: `git mv` it to `plans/discarded/`, with one line in the Report saying why.

Then run `node plans/check.mjs`, which checks `plans/README.md` against the folders (every plan listed once, under its folder's heading, and nothing listed that isn't there) and every plan's name, header, and references. Fix what it reports, then commit: `Sync plans`.
