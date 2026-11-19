# Settings basics, a phone-friendly admin, and password recovery without email

- Found: 2026-11-19, user answers Q9/Q10/Q14 (and Q4: no email/SMTP, keep the app light)
- Depends on: Not known yet.
- Related: `core-users-invites-password-reset`, `core-site-reset-and-setup-wizard`

## Problem

Decisions already made:
- **Settings** gets: homepage chooser, timezone and date format, posts per page, "hide the whole site from search engines" (robots + noindex, for staging), maintenance / "coming soon" mode (admins still see the site), custom 404 page (choose a page), favicon and logo upload, Organization details for structured data (`site.organization`: type, name, logo, social profile links).
- **Admin on phones**: the admin sidebar is `hidden md:block` with no menu button (`src/app/admin/(panel)/layout.tsx`); add a mobile admin menu and make forms usable at 375 px.
- **Recovery without email**: Admins reset other users' passwords (Users screen); the last admin recovers at `/setup/recover` with the server's `SETUP_KEY`.

## Context

Commit with `ops-mysql-and-hostinger-deploy` and friends. Settings page: `src/app/admin/(panel)/settings/page.tsx`.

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
