---
name: plan-status
description: Report where plans stand, covering open plans waiting on a push, a deploy, or the user, written plans ready to do, drafts ready to write or waiting on questions, and what was fixed lately. Use when the user asks what is open, what is next, or for a status of the work.
---

# Plan status

This is read-only, apart from fixing `plans/README.md` if `node plans/check.mjs` finds it has drifted from the folders.

Read every plan in `plans/open/`, `plans/next/`, and `plans/drafts/`, and the Done list in `plans/README.md`. Report in this order, one line per plan with a link to it:

1. Open: what each one is waiting on (commits not pushed, not live, a Verify step, the user).
2. Next: ready to do, in order, with anything held up by its Depends on.
3. Drafts: ready to write, or waiting on an open question (name the question).
4. Done in the last 14 days, and any done plan that has come back (a plan names it as a regression).

End with the one plan you would do next, and why.
