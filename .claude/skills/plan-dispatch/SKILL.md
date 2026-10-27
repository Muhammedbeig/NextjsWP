---
name: plan-dispatch
description: Do a written plan from plans/next/, moving it to plans/open/, making the change, running its checks, committing, and writing the report into the plan. Use when the user asks to do, start, fix, or ship a plan.
argument-hint: "[plan name]"
---

# Do a plan

1. Pick the plan: $ARGUMENTS, or the first one under Next in `plans/README.md`. Check its Depends on: if a plan it needs isn't done, stop and tell the user. If its Change is the user's to do (a console, an account, keys, payments), give the user the steps instead of doing them, and move the plan on when they say it is done.
2. `git mv` it to `plans/open/` and move its line in `plans/README.md` to Open.
3. Make the change the plan describes, following `AGENTS.md`. If the code disagrees with the plan, correct the plan's Change and say why before going on; never drift from it silently. A design question the plan didn't settle goes to the user.
4. Run every command under Verify. Keep the Report current as you go (what is done, what is left), so a fresh session can take over from the file alone.
5. Run `node plans/check.mjs`. Commit the change and the plan together on main, and end the commit message with the line `Plan: <slug>` so /plan-sync can find it. Push only when the repo has an `origin` remote and the user has asked for pushes.
6. There is no deploy setup yet. Deploy only when the user asks, and write the release into the Report.
7. Leave the plan in `plans/open/`. /plan-sync moves it to done once its commits are pushed and, for production code, live.
