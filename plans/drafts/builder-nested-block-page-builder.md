# Visual page builder with nested, responsive blocks (M4)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2
- Depends on: Not known yet.
- Related: `theme-tokens-and-site-parts`, `collections-data-blocks-and-filters`

## Problem

Wanted: build pages visually from blocks, never touching code. SPEC.md §18 M4: block registry, nesting (`blocks` fields), styledText, responsive values, visibility, layout and content blocks, builder UI (outline tree, canvas, auto-generated settings forms), undo/redo, patterns. Done when a landing page can be built and published visually.

Relevant spec sections: §8.1–8.7 (block shape, BlockStyle, nesting, styled text, shared sub-schemas, registry, field types, block library — layout, headers, content, blog/author blocks), §13 builder UX, §19 criteria 4 and 6.

## Context

- No application code yet; repo at `a7acb55`.
- The non-data blocks of the reference page are the concrete target: `hero` (split-aside with stats, `below` slot), `metaBar`, `cardGrid` (spec + tile variants, shape media, ribbon, responsive span), `columns`, `textContent`, `callout`, `priceList`, `comparisonBars`, `faq` (cards variant).
- Data blocks (`collectionCards`, `dataTable`, `filterBar`) belong to the collections milestone.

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
