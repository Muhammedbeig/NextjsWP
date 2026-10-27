---
name: plan-write
description: Turn a draft in plans/drafts/ into a complete plan, proving the cause, deciding the change, and writing the commands that verify it, then move it to plans/next/. Use when the user asks to investigate, write up, or plan a draft.
argument-hint: "[plan name]"
---

# Write a plan

A written plan is complete enough that whoever does it never has to ask a design question.

1. Pick the plan: $ARGUMENTS, or list the drafts from `plans/README.md` and ask which one.
2. Read the plan, the plans under its Related, and the done plans in the same area. Read the rules for the code it touches: `backend/AGENTS.md` (and the docs it requires) for Go, `frontend/AGENTS.md` and `frontend/DESIGN.md` for the app, `landing/AGENTS.md`, `admin/AGENTS.md`.
3. Investigate without changing product code: reproduce the problem, read the code, run the failing command. Scratch files go in the scratchpad and are deleted afterwards.
4. Fill in:
   - Cause: what is wrong and the evidence that proves it (file:line, command output, a reproduction). A guess is not a cause.
   - Change: file by file, what changes and how it behaves afterwards, which tests to add or update, and every decision already made.
   - Verify: the exact commands and what they must show, including the checks the area's AGENTS.md requires.
   - Depends on (header): plans that must land first, or "none", and whether it can be done beside other open plans.
5. If the cause can't be proven, or a decision belongs to the user (product behavior, cost, privacy, anything outward-facing), leave the plan in `plans/drafts/`, list the open questions under Change, and ask the user.
6. Otherwise `git mv` it to `plans/next/` and move its line in `plans/README.md` to Next. Run `node plans/check.mjs`, then commit: `Write plan: <slug>`.
