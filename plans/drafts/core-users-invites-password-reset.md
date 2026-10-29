# Manage users: invite, roles, profile and password reset

- Found: 2026-10-29, the user asked to add every feature they may need later
- Depends on: Not known yet.
- Related: `core-foundation-auth-admin-shell`

## Problem

Wanted: `/admin/users` (SPEC.md §15) is in the admin map but in no milestone. Admins need to invite users by email, set roles (Admin / Editor / Author), deactivate or delete users, and every user needs a profile page to change their name, email and password. Forgotten passwords need a reset link by email (single-use, short-lived token). An admin must not be able to remove the last admin.

## Context

- Repo at `0dcf5c7` plus the M1 foundation (Next.js 16, Prisma 7 + SQLite, own session login, admin shell).
- SPEC.md §2 roles, §15 `/admin/users`, §16 security. Needs an email sender (SMTP or a provider such as Resend); none is chosen yet.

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
