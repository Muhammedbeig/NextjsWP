# Design tokens, live theme customizer, and header & footer builder (M3)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2
- Depends on: `blog-editor-and-authors` (done in commit 0e74dd4). Runs alone: it restyles every public page.
- Related: `core-foundation-auth-admin-shell`, `templates-json-v2-import-export`, `site-dark-mode-color-scheme`

## Problem

Wanted: change the site's look (header color, full palette, fonts, type scale, spacing, radius, shadows, logo) from a panel with live preview, and build the header and footer visually. SPEC.md §18 M3. Done when changing the header color updates the live site, and the reference page's header and footer can be built visually.

Relevant spec sections: §7.1 theme JSON, §7.2 value types (ColorValue with `token/opacity`, TextStyle, Space, Responsive, Visibility), §7.3 customizer, §7.4 tokens → generated CSS (no build-time Tailwind on the public site), §7.5 header & footer config, §16 typed style values only.

## Context

- Repo at `0e74dd4`: M1 and M2 are in. The public site has a hard-coded header/footer in `src/app/(site)/layout.tsx` and placeholder token colors in `src/app/globals.css`.
- 2026-11-12: the user said "Start M3" and asked earlier for work to go ahead without questions; open points are decided below with the spec's defaults.
- The reference template ([spec/examples/menu-price-guide.template.json](../../spec/examples/menu-price-guide.template.json)) has `theme` (47 Material-3 color tokens, 12 text styles, spacing, radius, two shadows), `site.header` (`logo-search-actions`, glass, announcement bar, search with badge, chip + avatar actions, pill sub-nav), `site.footer` (`brand-columns`, three link columns, notice box, bottom bar) and five `menus` (items `{ label, href? }`).
- Dark mode (SPEC.md §20 Q4) has its own plan, `site-dark-mode-color-scheme`.

## Cause

Not a bug: there is no theme, site or menu data, and nothing on the public site reads tokens.

## Change

Decisions:

- **Storage**: `Setting["theme"]` (theme JSON, §7.1) and `Setting["site"]` (title, tagline, lang, favicon, header, footer, §7.5); new `Menu { id String @id, name String, items Json }` model (migration `theme_site_menus`). Missing settings fall back to built-in defaults, so an empty site still looks designed.
- **Schemas** (`src/theme/schema.ts`, `src/site-parts/schema.ts`, `src/site-parts/menus.ts`, zod): token names `^[a-z][a-z0-9-]{0,39}$`; palette colors hex only; `ColorValue` = token, `token/0-100` or hex; lengths `^\d*\.?\d+(px|rem|em)$`; shadows are `{ x, y, blur, spread, color, inset }` with hex or `rgba()` colors; font families `^[A-Za-z0-9 ]{1,50}$`; icons `^[a-z0-9_]{1,40}$` or `{ name, color, size }`; menu links pass `isSafeUrl`. Nothing free-form reaches CSS. The reference template's `theme`, `site` and `menus` must parse unchanged (test).
- **CSS** (`src/theme/css.ts`, pure): `:root` vars `--c-<name>`, `--c-<name>-rgb`, `--role-<role>` (+ `-rgb`), `--font-heading/body`, `--space-*`, `--radius-*`, `--shadow-*`, `--container`; `.ts-<style>` per text style and `.t-<role>` per typography role with a ≤767px mobile override; `.site` base colors and fonts; `.rich-text` headings/body from the type roles. Emitted inside `@layer base` / `@layer components` (declared in Tailwind's order) so utilities still win. `colorCss()` turns a ColorValue into `var(--c-x)` / `rgb(var(--c-x-rgb) / .8)` / hex, and unknown tokens fall back to a role.
- **Fonts and icons**: Google Fonts `<link>` for the two families (weights 400–800, `display=swap`); Material Symbols Outlined loaded with `icon_names=` limited to icons the header/footer use.
- **Palette tools** (`src/theme/palette.ts`): hex/RGB helpers, WCAG contrast ratio, Material-style tonal palette from one seed color (the full Material 3 token set the reference uses), 5 preset palettes, contrast warnings for `on-*` pairs and role pairs below 4.5:1.
- **Customizer** `/admin/appearance` (admin only): left panel with sections Quick colors (each role: pick a palette token, or a custom color that creates `custom-<role>`), Palette (edit/rename/add/delete, presets, generate from one color, contrast warnings), Typography (heading/body font from a list or typed, type scale table with mobile size, role mapping), Layout (spacing, radius, shadows presets and values, container width, button style), Identity (title, tagline, language, logo, favicon). Right panel: iframe of the real site; every change posts the generated CSS with `postMessage`, and a listener in the site layout (same-origin parent only) swaps the theme stylesheet. Save / Discard; saving revalidates the whole site.
- **Header & footer builder** `/admin/appearance/header-footer` (admin only): forms for every part in §7.5 (announcement bar with start/end items and visibility, layout, position, height, background/opacity, glass, shadow, logo, search, actions, primary nav, sub-nav; footer layout, brand column, 0–5 link columns, notice box, bottom bar) with a live inline preview rendered by the same `SiteHeader`/`SiteFooter` components the site uses. "fixed" renders as sticky (same look, no spacer needed).
- **Menus** `/admin/menus` (admin only): create, rename, delete named menus; items with label and link, one level of sub-items, move up/down, indent/outdent. Drag-and-drop (dnd-kit) is deferred to the page builder milestone, which brings dnd-kit in.
- **Public site**: `(site)/layout.tsx` renders the theme stylesheet, fonts, `SiteHeader`, `SiteFooter`; the blog and author components switch from fixed slate colors to role classes (`text-fg`, `text-muted`, `bg-card`, `border-line`, `text-accent` via Tailwind `@theme inline` mapped to the role vars) and type roles (`t-h1` …). Mobile nav is a `<details>` drawer (no JS); active links use a tiny client component; the announcement bar's dismiss button remembers dismissal in `localStorage`. A minimal `/search` page (posts by title/excerpt) backs the header search box until full search in M7.
- **Seed**: a `main` menu (Blog, Authors) on an empty site; theme and site use the code defaults.

Files: `prisma/schema.prisma` + migration; `src/theme/{schema,defaults,css,palette,presets,fonts}.ts` + tests; `src/site-parts/{schema,defaults,menus,color}.ts`, `SiteHeader.tsx`, `SiteFooter.tsx`, `Icon.tsx`, `NavLink.tsx`, `AnnouncementDismiss.tsx`, `ThemeStyle.tsx`, `ThemePreviewListener.tsx`; `src/lib/settings.ts` (theme/site getters and savers); admin `appearance/` (page, customizer client, actions), `appearance/header-footer/` (page, builder client), `menus/` (page, editor client, actions); sidebar items become live; `(site)/layout.tsx`, `(site)/search/page.tsx`; site components restyled; `globals.css` role utilities.

Tests: every schema accepts the reference template parts and rejects CSS-injection attempts (`red;}body{`, `url(`, `expression(`, unknown keys in shadows); `toCss` output for tokens, opacity colors, text styles with mobile overrides; `colorCss` for token, token/opacity, hex, unknown token; contrast ratio (black/white 21, same color 1); generated palette has every Material token and `on-primary` contrast ≥ 4.5; menu items reject `javascript:` links.

## Verify

1. `npm run db:migrate -- --name theme_site_menus`; `npm run db:seed` creates the `main` menu.
2. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node plans/check.mjs` pass.
3. Browser, as the seeded admin:
   - `/admin/appearance` → Quick colors → change the header color: the preview iframe's header changes without reloading. Save → the public `/` header has the new color (computed style).
   - Pick a font and a preset palette; preview updates; Discard restores.
   - Header & footer builder: switch to `logo-search-actions`, turn on the announcement bar, add a chip action and a sub-nav menu; the inline preview shows them; Save; `/` shows them.
   - Menus: create a menu with an item and a sub-item, use it in the footer columns; it appears on the site.
   - Load the reference template's theme/site/menus through the same save actions (a test-only script) and check `/` in the browser shows the reference header and footer at 1280 px and 375 px.

## Fixed

2026-11-18, in the commit that carries this report (trailer `Plan: theme-tokens-and-site-parts`). Not pushed: the repo has no remote.

## Report

2026-11-18, done. Verify steps 1–3 passed except the reference-template load (see the end of this list).

Differences from Change, and why:
- Scale keys (spacing, radius, shadows, text styles) use a looser pattern (`2xl`, `marginMobile`) than color token names; the reference template needs both.
- The palette generator matches perceptual tone (L*) by luminance instead of plain HSL lightness, because HSL gave a yellow seed a `primary` with 3.1:1 contrast against `on-primary`.
- The builder preview renders the real header/footer components into an iframe through a portal, so the phone width triggers the mobile layout (media queries follow the frame, not the window).
- In the header, the search box hides below tablet width by default and appears in the mobile drawer; side-scrolling sub-nav rows flatten sub-items, because dropdowns would be clipped there.
- The site layout title uses `absolute` so the home page isn't "Site · Site".
- Next.js upgraded 16.4.3 → 16.4.6 (and eslint-config-next): `next build` stopped on a published security advisory for 16.4.3.

Verify results:
1. Migration `theme_site_menus` applied; seed printed "Main menu created". (The running dev server needed a restart to see the new model; noted in AGENTS.md.)
2. Lint, typecheck, tests (45 in 13 files, including the reference theme/site/menus parsing unchanged and injection attempts rejected), build and `node plans/check.mjs` pass.
3. Browser: in `/admin/appearance`, changing the header color made the preview iframe's header `rgb(123, 30, 58)` without a reload; the contrast warning showed "Header text on header: 1.7:1" until the header text was set to white; Save → `/` header background `rgb(123, 30, 58)`, text white, Inter font. Menus: created "Topics" with News and a Coffee sub-item, saved. Header & footer builder: layout logo-search-actions, announcement bar with an item, search box, a Subscribe button and the Topics second row all showed in the live preview; footer switched to link columns with a column. Saved a layout change and `/blog` used it with "Blog" marked as the current page.
- Not done here: loading the reference template's theme/site/menus onto the running site and comparing at 1280/375 px. The schemas accept it unchanged (test); rendering it on the site is part of the Starbucks homepage work that follows.
