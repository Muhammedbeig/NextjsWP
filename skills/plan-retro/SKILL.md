---
name: plan-retro
description: Review finished plans for repeated mistakes and propose concrete changes to AGENTS.md, the plan skills, tests, or tooling. Use when the user asks for a retro, or suggest one once about ten plans have been done since the last.
---

# Plans retro

1. Find the latest report in `plans/retros/` (named by date). Read every plan in `plans/done/` and `plans/discarded/` finished since then, going by its Fixed date or `git log`.
2. Look for:
   - the same cause or area coming back: regressions, and fixes that needed a second fix;
   - mistakes agents repeated: a wrong guess at a cause, a missed AGENTS.md rule, a Verify step that didn't prove the fix, a correction from the user;
   - tooling problems that keep costing time;
   - Lessons written in plans that no rule or test enforces yet.
3. For each pattern, propose one concrete change: a line in an AGENTS.md, an edit to a plan skill, a test or lint check, or a script. Name the plans that show the pattern. Prefer a check that fails over a rule someone must remember.
4. Write the report to `plans/retros/<YYYY-MM-DD>.md` (patterns, evidence, proposals) and show the proposals to the user. Apply only the ones the user approves, then commit: `Plans retro <YYYY-MM-DD>`.
