# Design tokens, live theme customizer, and header & footer builder (M3)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2
- Depends on: Not known yet.
- Related: `core-foundation-auth-admin-shell`, `templates-json-v2-import-export`

## Problem

Wanted: change the site's look (header color, full palette, fonts, type scale, spacing, radius, shadows, logo) from a panel with live preview, and build the header and footer visually. SPEC.md §18 M3. Done when changing the header color updates the live site, and the reference page's header and footer can be built visually.

Relevant spec sections: §7.1 theme JSON, §7.2 value types (ColorValue with `token/opacity`, TextStyle, Space, Responsive, Visibility), §7.3 customizer, §7.4 tokens → generated CSS (no build-time Tailwind on the public site), §7.5 header & footer config, §16 typed style values only.

## Context

- No application code yet; repo at `a7acb55`.
- The reference template's `theme`, `site.header`, `site.footer` and `menus` in [spec/examples/menu-price-guide.template.json](../../spec/examples/menu-price-guide.template.json) are the concrete target (47 colors, 12 text styles, announcement bar, search, chips, pill sub-nav, brand footer with notice box).
- Open question from SPEC.md §20 that affects this milestone: dark mode in v1 (Q4).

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
