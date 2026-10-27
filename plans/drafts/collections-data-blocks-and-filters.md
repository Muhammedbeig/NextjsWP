# Collections with data blocks and no-code search, filter and sort (M5)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2
- Depends on: Not known yet.
- Related: `builder-nested-block-page-builder`, `templates-json-v2-import-export`

## Problem

Wanted: structured data (like WordPress custom post types) that blocks display, with search, filter chips and sorting configured instead of coded. SPEC.md §18 M5: collection schema editor, spreadsheet grid, CSV import/export, bindings and formatters, `collectionCards`, `dataTable`, `filterBar`, and the per-page interaction island. Done when one collection feeds both cards and a table with working search, filter and sort.

Relevant spec sections: §5 `Collection` / `CollectionItem`, §8.8 declarative interactivity (AND-combined filters, URL state, server-rendered full list, >500 items → server query), §8.9 bindings & text templates, §9 collections.

## Context

- No application code yet; repo at `a7acb55`.
- Concrete target: the `menu-items` collection (14 items, `priceVariants` field) and the `popular-drinks`, `price-matrix` and `menu-filter` blocks in [spec/examples/menu-price-guide.template.json](../../spec/examples/menu-price-guide.template.json): 6 featured cards, 10 table rows.
- Open question from SPEC.md §20 that affects this milestone: item pages per collection item in v1 or v1.1 (Q7).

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
