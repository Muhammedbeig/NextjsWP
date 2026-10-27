---
name: plan-add
description: Record an error, bug, failing test, incident, or request as a plan in plans/. Use when the user reports a problem or asks for something to be noted for later, when you hit an error you can't fix within the current task, or when you fixed an error that cost real time and it has no plan yet.
argument-hint: "<what broke or what is wanted>"
---

# Add a plan

Capture now, decide later. A draft holds what happened and the context around it, not decisions.

Input: $ARGUMENTS. If it is empty, use what the user and the conversation just described.

1. Look for an existing plan first. Read `plans/README.md`, then search every folder of `plans/` for the error text, the file names, and the area's words.
   - An open, next, or draft plan already covers it: add a dated line to its Problem (or its Report, if work has started) and stop.
   - A done plan covers the same error: it came back. Write a new plan with the done one under Related, and start its Problem with "Regression of <slug>."
2. Name it `<area>-<slug>.md`: an area listed in `plans/README.md`, then two to five lowercase words joined by hyphens. The name must not be used in any folder.
3. Copy `plans/TEMPLATE.md` and fill it in:
   - Title: what broke or what is wanted, in plain words.
   - Found: today's date and how it was found.
   - Problem: what was seen and where (file:line, page, command), the exact error trimmed to the lines that matter, and how to make it happen again if that is known.
   - Context: what we were doing, the commit we were on (`git log -1 --format=%h`), recent commits in the area (`git log --oneline -5 -- <paths>`), and the files and plans that matter.
   - Cause, Change, and Verify: "Not known yet." Don't guess; proving the cause is /plan-write's job.
4. Already fixed in this session? Fill in every section instead, with the commits under Fixed and Report, and put it straight in `plans/done/`.
5. Add its line to `plans/README.md` under Drafts (or Done), newest first, in the form the README shows.
6. Run `node plans/check.mjs` and fix what it reports. Commit the plan with the work it belongs to. A plan captured on its own is committed alone: `Add plan: <slug>`.

Never write secrets (keys, passwords, tokens, DSNs, env values) or user data (prompts, chat text, emails, names, blocked prompt words) into a plan. Name them instead: "the production DSN", "a blocked prompt".
