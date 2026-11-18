# Connect Google Search Console and Google Analytics 4 without code

- Found: 2026-11-12, the user asked for it while M3 was being verified
- Depends on: `theme-tokens-and-site-parts` (the site `<head>` and settings pages it adds)
- Related: `engage-privacy-friendly-analytics`, `site-polish-media-seo-search`, `ops-postgres-and-production-deploy`

## Problem

Wanted (user's words): "add options just like we could be able to connect gsc and g4a without custom codes instead they should work just like google officials plugins work in wordpress". The reference is Google's Site Kit plugin for WordPress: sign in with Google from the admin, verify the site in Search Console, pick or create the Analytics 4 property, and the tracking tag and verification tag are added automatically. Search and traffic numbers show on the dashboard. No pasting of script tags.

## Context

- Repo at commit 69cb82f plus the M3 work. The public site's `<head>` is built in `src/app/(site)/layout.tsx`; settings live in `Setting` rows read by `src/lib/settings.ts`; `/admin/settings` exists (admin only).
- Site Kit's one-click flow uses Google's own proxy service, which another CMS can't use. Our equivalent needs a Google Cloud OAuth client (client ID + secret) created once by the site owner; that step is the user's (a Google account and console), not the agent's.
- Search Console verification needs the site reachable at its public URL, so the connected flow can only be finished after deployment (`ops-postgres-and-production-deploy`). Locally it can be built and unit-tested; the paste-the-ID mode works anywhere.
- GA4 sets cookies; EU visitors need consent (Google Consent Mode v2). A consent banner option belongs here.
- Content Security Policy (M7) must allow `www.googletagmanager.com` and `*.google-analytics.com` when GA4 is on.

## Cause

Not a bug: there is no integrations setting, no way to add verification meta tags or the GA4 tag, and no Google API client.

## Change

Not known yet. Expected shape, to be decided in /plan-write:
- `/admin/settings/integrations` › Google: (1) simple mode, no Google Cloud setup: fields for the GA4 Measurement ID (`G-…`) and the Search Console HTML-tag token, validated, added to every public page automatically; (2) connected mode: "Connect Google account" (OAuth, scopes for Search Console, Site Verification, Analytics read/edit), tokens stored encrypted, choose or add the Search Console property and verify it automatically via the Site Verification API, choose or create the GA4 property and web data stream (Measurement ID filled in), submit the sitemap once M7 adds it, disconnect.
- Dashboard cards: Search Console clicks, impressions, top queries (28 days); GA4 users, page views, top pages.
- Consent: optional cookie banner wired to Consent Mode v2 (analytics denied until accepted).
- Admin-only; tracking never runs in admin or preview pages.

## Verify

Not known yet.

## Fixed

Not yet.

## Report

Not started.
