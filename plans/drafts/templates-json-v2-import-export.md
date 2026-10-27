# JSON templates v2: import wizard, export, and the reference page passing (M6)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2
- Depends on: Not known yet.
- Related: `theme-tokens-and-site-parts`, `builder-nested-block-page-builder`, `collections-data-blocks-and-filters`, `templates-html-to-template-converter`

## Problem

Wanted: everything the visual editor can build can be imported and exported as JSON. SPEC.md §18 M6: template schema and published JSON Schema, import wizard with per-part choices and an import report, SSRF-safe remote image import, page and site export, built-in templates. Done when the reference template imports into an empty site and renders matching the reference page.

Relevant spec sections: §10 (format, sources, import flow, export, round-trip guarantee), §12 reference template and its known differences, §16 untrusted input handling, §19 criteria 5, 7 and 8.

## Context

- No application code yet; repo at `a7acb55`.
- The acceptance fixture is [spec/examples/menu-price-guide.template.json](../../spec/examples/menu-price-guide.template.json). It parses as JSON (47 colors, 14 collection items, 8 top-level blocks) but has never been validated against a real schema or rendered.
- The reference HTML itself is not saved in the repo; comparing at 1280 px and 375 px needs a copy of it (for example as `spec/examples/menu-price-guide.reference.html`).
- Open question from SPEC.md §20 that may affect the format: multilingual content (Q5).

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
