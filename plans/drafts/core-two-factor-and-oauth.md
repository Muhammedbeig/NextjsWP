# Two-factor login and sign in with Google or GitHub

- Found: 2026-10-29, the user asked to add every feature they may need later
- Depends on: Not known yet.
- Related: `core-users-invites-password-reset`

## Problem

Wanted: stronger logins. Optional TOTP two-factor (authenticator app, recovery codes) per user, enforceable for admins; optional "Sign in with Google / GitHub" for existing users only (no open sign-up). Session list with "log out everywhere".

## Context

- Repo at `0dcf5c7` plus the M1 foundation (Next.js 16, Prisma 7 + SQLite, own session login, admin shell).
- M1 chose its own JWT session instead of Auth.js because v5 was beta (see `core-foundation-auth-admin-shell`); OAuth may be the point to adopt Auth.js or a small OAuth client.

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
