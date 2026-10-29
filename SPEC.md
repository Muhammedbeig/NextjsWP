# NoCode CMS — Product & Technical Spec

> A WordPress-style, no-code website builder and blog platform built on Next.js.
> Editors never see code: they write in a visual editor, customize the look with color pickers and dropdowns, and build pages from blocks or JSON templates.

- **Status:** Draft v0.2 — for review before implementation
- **Date:** 2026-10-27

### Changelog

| Version | Changes |
|---------|---------|
| v0.2 | Added **Authors** (profiles, multi-author bylines, reviewers, author pages) · **design tokens** (full color palette, type scale, spacing, radius, shadows) · **nested blocks & layout** · **styled text** · **responsive values & visibility** · **Collections** (structured data, like WordPress custom post types) · **declarative interactivity** (search / filter / sort without code) · 12 new blocks · configurable **header & footer** · JSON template **v2** (`kind: "site"`) · a full **reference template** recreating a real data-rich page ([spec/examples/menu-price-guide.template.json](spec/examples/menu-price-guide.template.json)) |
| v0.1 | Initial draft |

---

## 1. Goals

| # | Goal | What it means for the user |
|---|------|----------------------------|
| G1 | **No-code blog editing** | Writing/editing a post feels like Google Docs or Medium. Bold, headings, lists, links, images, quotes — via a toolbar. Zero HTML/Markdown visible. |
| G2 | **Visual theme customization** | Change header color, every palette color, fonts, type sizes, logo, header/footer layout from a settings panel with a **live preview**. |
| G3 | **Beautiful HTML pages** | Build pages from pre-designed, responsive blocks. The output looks professionally designed by default. |
| G4 | **Everything doable through JSON templates** | A page — or a whole site (theme, header, footer, menus, authors, data, pages) — is a JSON document. **Anything a user can build in the visual editor can be expressed in JSON, and vice versa.** Import, export, share, generate with AI. |
| G5 | **Publish workflow** | Draft → Preview → Publish (or schedule). Published pages are fast, SEO-friendly, server-rendered HTML. |
| G6 | **Authors** | Rich author profiles, multiple authors per post, "Reviewed by", author archive pages, author boxes, structured data for SEO (E-E-A-T). |
| G7 | **Data-rich pages** | Price guides, menus, comparison tables, product cards — driven by structured **Collections**, with live **search / filter / sort** configured without code. |

**Litmus test for G4 + G7:** the reference page in §12 (a menu & price guide with search header, filters, product cards, a price table, charts, FAQ and a rich footer) must be fully reproducible from one JSON file, with no custom HTML, CSS or JavaScript.

### Non-goals (v1)

- Plugin marketplace / third-party plugin system
- Multi-site / multi-tenant hosting
- E-commerce (cart, checkout, payments)
- Free-form drag-anywhere canvas (Wix-style absolute positioning) — we use **stacked + nested blocks** (like WordPress Gutenberg), responsive by default
- Custom code from editors or templates: **no raw HTML, CSS or JS** anywhere in v1. Interactivity is declared (§8.8), styling is via tokens (§7)

---

## 2. Users, Roles & Authors

**Users** log in to the admin. **Authors** are public bylines. They are separate on purpose (like WordPress co-authors / guest authors): a user can have an author profile, but an author doesn't need a login (guest writers, an "Editorial Team", a medical reviewer).

| Role | Can do |
|------|--------|
| **Admin** | Everything: theme, header/footer, settings, users, authors, menus, collections, all content, templates |
| **Editor** | Create/edit/publish any post or page, manage media, authors and collection items |
| **Author** | Create/edit own posts; edit own author profile; submit for review (cannot publish) |
| **Visitor** | Views the public site (no login) |

---

## 3. Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 16 (App Router)** + React 19 + TypeScript | Server Components for fast public pages; one codebase for admin + site |
| Admin styling | **Tailwind CSS** | Fast admin UI development |
| Site styling | **Theme engine → generated CSS** (CSS variables + token classes) | Templates can define any token names; no rebuild needed when the theme changes (§7.4) |
| Rich-text editor | **TipTap** (ProseMirror) | Mature WYSIWYG, stores content as **JSON** |
| Database | **Prisma ORM** — SQLite in dev, PostgreSQL in production | Zero-setup locally; production-ready later |
| Validation | **Zod** (+ `zod-to-json-schema`) | One schema per block → validates templates, powers auto-generated editor forms, publishes a JSON Schema for template authors |
| Auth | **Own email + password session**: signed JWT (`jose`) in an httpOnly cookie, bcrypt-hashed passwords | Simple admin login; roles stored on user. Auth.js v5 is still beta; it can be added later for OAuth logins |
| Drag & drop | **dnd-kit** | Reordering blocks, columns, menu items, collection rows |
| Icons | **Material Symbols** (default, matches many design tools) + **Lucide** | Icon field stores `{ set, name }`; Material Symbols loaded as a subset with only the icons a page uses |
| Fonts | Any **Google Font** chosen in the theme, loaded at runtime via `<link>` with `display=swap` | `next/font` needs fonts known at build time; theme fonts are dynamic |
| Media | Local `/public/uploads` in dev; S3-compatible (R2/S3) adapter in prod; `sharp` for resizing | Pluggable storage interface |
| Sanitization | `sanitize-html` for rich text, DOMPurify (SVG profile) for SVG uploads | Defense in depth |

---

## 4. High-Level Architecture

```
┌──────────────────────────── Next.js App ────────────────────────────┐
│                                                                     │
│  /admin/*  (client-heavy, auth-protected)                           │
│   ├─ Post Editor (TipTap + embedded blocks)  ─┐                     │
│   ├─ Page Builder (nested blocks)             │                     │
│   ├─ Header & Footer Builder                  │  Server Actions     │
│   ├─ Theme / Design Tokens (live preview)     ├────────┐            │
│   ├─ Collections (schema + spreadsheet grid)  │        ▼            │
│   ├─ Authors                                  │  ┌────────────┐     │
│   ├─ Templates (gallery, import/export)       │  │  Prisma DB │     │
│   └─ Media, Menus, Users, Settings           ─┘  └────────────┘     │
│                                                        ▲            │
│  Public site (Server Components, ISR)                  │            │
│   ├─ /, /[...slug]      → pages (blocks)               │            │
│   ├─ /blog, /blog/[slug] → posts                       │            │
│   ├─ /author/[slug]     → author archive               │            │
│   └─ /search            → site search ─────────────────┘            │
│   + one small client island per page for interactions (§8.8)        │
│                                                                     │
│  Shared:  Block Registry  (schema + fields + renderer)              │
│           Theme Engine    (tokens JSON → CSS)                       │
│           Binding Engine  (collection data → block props)           │
│           Template Engine (validate · migrate · import · export)    │
└─────────────────────────────────────────────────────────────────────┘
```

**Core idea:** *Content is JSON, rendering is React.*
- Posts store a TipTap JSON document (which can embed blocks).
- Pages store a tree of blocks.
- The theme is a JSON set of design tokens turned into CSS.
- Header, footer and menus are JSON.
- Collections hold structured data that blocks display.
- A template is just a bundle of all of the above.

---

## 5. Data Model

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String
  passwordHash String
  role         Role     @default(AUTHOR)
  author       Author?  // optional linked public profile
  createdAt    DateTime @default(now())
}

enum Role   { ADMIN EDITOR AUTHOR }
enum Status { DRAFT REVIEW SCHEDULED PUBLISHED ARCHIVED }

model Author {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  avatar      String?
  jobTitle    String?          // "Senior Food Editor"
  shortBio    String?          // 1–2 sentences, used in author boxes
  bio         Json?            // TipTap doc, used on the author page
  expertise   Json?            // ["Nutrition", "Coffee"]  (Json: SQLite has no arrays)
  credentials String?          // "RD, MSc Nutrition"
  location    String?
  socials     Json?            // { website, x, linkedin, instagram, youtube, github, email }
  seo         Json?
  user        User?    @relation(fields: [userId], references: [id])
  userId      String?  @unique // null = guest author (no login)
  posts       PostAuthor[]
  pages       PageAuthor[]
  createdAt   DateTime @default(now())
}

enum AuthorRole { AUTHOR CO_AUTHOR CONTRIBUTOR EDITOR REVIEWER FACT_CHECKER PHOTOGRAPHER }

model PostAuthor {
  post     Post       @relation(fields: [postId], references: [id], onDelete: Cascade)
  postId   String
  author   Author     @relation(fields: [authorId], references: [id])
  authorId String
  role     AuthorRole @default(AUTHOR)
  order    Int        @default(0)
  @@id([postId, authorId, role])
}

model PageAuthor {   // same shape as PostAuthor, for pages
  page     Page       @relation(fields: [pageId], references: [id], onDelete: Cascade)
  pageId   String
  author   Author     @relation(fields: [authorId], references: [id])
  authorId String
  role     AuthorRole @default(AUTHOR)
  order    Int        @default(0)
  @@id([pageId, authorId, role])
}

model Post {
  id             String    @id @default(cuid())
  title          String
  slug           String    @unique
  excerpt        String?
  content        Json      // TipTap document JSON
  coverImage     String?
  status         Status    @default(DRAFT)
  publishedAt    DateTime?
  scheduledFor   DateTime?
  lastReviewedAt DateTime? // shown as "Reviewed on …"
  showUpdatedAt  Boolean   @default(true)
  createdById    String    // the user who created it (not necessarily the byline)
  authors        PostAuthor[]
  categories     Category[]
  tags           Tag[]
  seo            Json?     // { title, description, ogImage, noindex, canonical }
  revisions      Revision[]
  updatedAt      DateTime  @updatedAt
  createdAt      DateTime  @default(now())
}

model Page {
  id           String    @id @default(cuid())
  title        String
  slug         String    @unique   // supports nested paths: "guides/prices"
  blocks       Json      // Block[]  (see §8)
  status       Status    @default(DRAFT)
  publishedAt  DateTime?
  scheduledFor DateTime?
  templateId   String?
  layout       Json?     // { header: "site"|"none"|HeaderConfig, footer: ..., showByline }
  seo          Json?
  authors      PageAuthor[]
  revisions    Revision[]
  updatedAt    DateTime  @updatedAt
  createdAt    DateTime  @default(now())
}

model Collection {            // structured data, like WordPress custom post types (§9)
  id        String   @id @default(cuid())
  slug      String   @unique
  name      String
  fields    Json     // CollectionField[]
  settings  Json?    // { titleField, itemPages: false, defaultSort }
  items     CollectionItem[]
  createdAt DateTime @default(now())
}

model CollectionItem {
  id           String     @id @default(cuid())
  collection   Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  collectionId String
  slug         String?
  data         Json       // values keyed by field key
  order        Int        // manual order (drag in grid)
  status       Status     @default(PUBLISHED)
  updatedAt    DateTime   @updatedAt
  @@unique([collectionId, slug])
}

model Revision {        // snapshot on every publish + autosave checkpoints
  id        String   @id @default(cuid())
  postId    String?
  pageId    String?
  data      Json
  createdBy String
  createdAt DateTime @default(now())
}

model Template {        // user-saved templates (built-ins live in /templates/*.json)
  id          String   @id @default(cuid())
  name        String
  description String?
  thumbnail   String?
  data        Json     // TemplateFile (§10)
  createdAt   DateTime @default(now())
}

model Media    { id String @id @default(cuid()) url String filename String mimeType String width Int? height Int? alt String? size Int sourceUrl String? createdAt DateTime @default(now()) }
model Menu     { id String @id  items Json }      // e.g. "header", "category-nav", "footer-legal"
model Setting  { key String @id value Json }       // "theme", "site" (header/footer/identity), "blog", "byline"
model Redirect { from String @id to String code Int @default(301) }
model Category { id String @id @default(cuid()) name String slug String @unique posts Post[] }
model Tag      { id String @id @default(cuid()) name String slug String @unique posts Post[] }
```

---

## 6. Authors

### 6.1 Author profile (admin: `/admin/authors`)

| Field | Notes |
|-------|-------|
| Name, slug | Slug drives `/author/<slug>` |
| Avatar | Media picker, auto-cropped circle |
| Job title, credentials | "Senior Food Editor", "RD, MSc" |
| Short bio | Plain text, used in author boxes & cards |
| Full bio | Rich text (TipTap), used on the author page |
| Expertise | Tag chips ("Coffee", "Nutrition") |
| Location | Optional |
| Social links | Website, X, LinkedIn, Instagram, YouTube, GitHub, public email |
| Linked user | Optional — lets that user edit their own profile; empty = guest author |

### 6.2 Bylines on posts and pages

- **Multiple authors**, drag to order, each with a role: Author, Co-author, Contributor, Editor, **Reviewer**, **Fact-checker**, Photographer.
- Byline example: *By Jane Doe and Sam Lee · Reviewed by Dr. A. Khan, RD · Updated Oct 27, 2026 · 6 min read*
- Site-wide **byline settings** (`Setting["byline"]`): show avatars, show reviewer, date mode (published / updated / both), reading time on/off, position (top / bottom / both).
- **Author box** at the end of posts: avatar, name, title, short bio, socials, "More from Jane →".
- Pages can have authors too (useful for guides); `layout.showByline` decides whether it is visible. Authors are still used in structured data even when hidden.

### 6.3 Public author pages

| Route | Content |
|-------|---------|
| `/author/[slug]` | Header (avatar, name, title, credentials, expertise chips, socials), full bio, paginated list of posts (author + co-author roles), "Reviewed by this author" list |
| `/authors` | Optional directory (also available as a block) |
| `/author/[slug]/rss.xml` | Per-author feed |

### 6.4 Author blocks (usable in any page)

`authorBox` (pick one author) · `authorList` (all / selected / by role, grid or list) · `byline` (shows the page's authors and dates).

### 6.5 SEO

- `Person` JSON-LD on author pages (`name`, `jobTitle`, `image`, `sameAs` = socials, `knowsAbout` = expertise).
- `Article.author` = all authors with role Author/Co-author; `reviewedBy` = reviewers; `dateModified` / `lastReviewed`.

---

## 7. Theme & Design Tokens

The theme is a set of **design tokens**. Every block, the header, footer and blog read from tokens, so changing one token (e.g. the header color) cascades everywhere.

### 7.1 Theme JSON (`Setting["theme"]`)

```jsonc
{
  "mode": "light",                       // "light" | "dark" | "auto" (needs colorsDark)
  "icons": "material-symbols-outlined",  // default icon set for icon fields
  "colors": {                            // any number of named colors; names are free-form
    "primary": "#00482f", "on-primary": "#ffffff",
    "primary-container": "#006241", "primary-fixed": "#a2f3c8",
    "surface-container-lowest": "#ffffff", "surface-container-low": "#f6f3f2",
    "background": "#fcf9f8", "on-surface": "#1b1c1c", "on-surface-variant": "#3f4943",
    "outline": "#6f7a72", "error": "#ba1a1a"
    // …
  },
  "colorsDark": { },                     // optional overrides for dark mode
  "roles": {                             // what the built-in UI uses; the Customizer edits these
    "background": "background", "text": "on-surface", "mutedText": "on-surface-variant",
    "accent": "primary", "accentText": "on-primary",
    "header": "surface-container-lowest", "headerText": "on-surface",
    "footer": "surface-container-low", "footerText": "on-surface-variant",
    "card": "surface-container-lowest", "border": "outline-variant"
  },
  "typography": {
    "fonts": { "heading": "Plus Jakarta Sans", "body": "Plus Jakarta Sans" },
    "styles": {                          // named text styles (a type scale)
      "display-lg":  { "size": 48, "lineHeight": 56, "letterSpacing": "-0.02em", "weight": 800,
                       "mobile": { "size": 32, "lineHeight": 40 } },
      "headline-lg": { "size": 32, "lineHeight": 40, "weight": 700, "mobile": { "size": 24, "lineHeight": 32 } },
      "body-md":     { "size": 14, "lineHeight": 22, "weight": 400 },
      "label-sm":    { "size": 11, "lineHeight": 14, "letterSpacing": "0.04em", "weight": 700 },
      "price-md":    { "size": 15, "lineHeight": 20, "weight": 700 }
    },
    "roles": { "h1": "display-lg", "h2": "headline-lg", "h3": "headline-sm", "body": "body-md",
               "eyebrow": "label-sm", "price": "price-md" }
  },
  "spacing":   { "xs": "0.25rem", "sm": "0.5rem", "md": "1rem", "lg": "1.5rem", "xl": "2.5rem",
                 "gutter": "1.5rem", "margin": "2rem", "gutterMobile": "0.75rem", "marginMobile": "1rem" },
  "radius":    { "sm": "0.25rem", "md": "0.5rem", "lg": "0.75rem", "xl": "1rem", "2xl": "1.5rem", "full": "9999px" },
  "shadows":   { "sm": [ { "y": 1, "blur": 2, "color": "rgba(0,0,0,0.05)" } ],
                 "header": [ { "y": 2, "blur": 8, "spread": -2, "color": "rgba(30,57,50,0.06)" } ] },
  "container": { "maxWidth": 1280 },
  "buttons":   { "style": "solid", "radius": "full" }
}
```

### 7.2 Value types used everywhere in block props

| Type | Accepted values | Example |
|------|-----------------|---------|
| `ColorValue` | token name · token with opacity `name/0–100` · hex | `"primary"`, `"primary/10"`, `"#006241"` |
| `TextStyle` | a key of `typography.styles` | `"headline-lg"` |
| `Space` | a key of `spacing` | `"xl"` |
| `Radius` / `Shadow` | a key of `radius` / `shadows` | `"2xl"`, `"md"` |
| `Icon` | `"name"` (default set) or `{ "set", "name", "color", "size" }` | `"verified"` |
| `Responsive<T>` | a value or `{ base, sm, md, lg, xl }` | `{ "base": 1, "md": 2, "lg": 3 }` |
| `Visibility` | `{ hideBelow?, hideAbove? }` with breakpoints sm/md/lg/xl | `{ "hideBelow": "md" }` |

Unknown tokens never crash: they fall back to the closest role (e.g. text color → `roles.text`) and appear as warnings in the import report and the builder.

### 7.3 Customizer (`/admin/appearance`)

Left panel = controls, right panel = **live preview iframe** of the real site (updates instantly via `postMessage`).

| Section | Controls |
|---------|----------|
| **Quick colors** | The `roles` (header, header text, background, text, accent, footer…) as color pickers — the simple view for most users |
| **Palette** | Full token list: add / rename / delete colors; **preset palettes**; "generate palette from one color" (Material-style tonal palette); WCAG contrast warnings for on-/background pairs |
| **Typography** | Heading/body fonts (any Google Font, searchable), type scale editor (size, line height, weight, letter spacing, mobile size) |
| **Spacing, radius, shadows** | Sliders and presets |
| **Logo & identity** | Logo, site title, tagline, favicon |
| **Header & Footer** | Opens the Header & Footer builder (§7.5) |

### 7.4 Implementation

- Theme JSON → server-generated stylesheet injected in the root layout:
  - `:root { --c-primary: #00482f; --c-primary-rgb: 0 72 47; --space-xl: 2.5rem; --radius-2xl: 1.5rem; … }`
  - one class per text style: `.ts-display-lg { font-size: 48px; line-height: 56px; … }` + a mobile media query override
- Block renderers turn token props into `var(--c-…)` (with `rgb(var(--c-…-rgb) / .1)` for opacity) and `ts-*` classes. Because templates can name tokens freely, there are no build-time Tailwind classes on the public site.
- Only the CSS for tokens actually defined is emitted; fonts and the icon subset are computed per page.
- Saving the theme calls `revalidatePath("/", "layout")`.

### 7.5 Header & Footer builder (`Setting["site"]`)

Visual builder for site-wide parts. Pages may use the site header/footer, hide them, or override them (`page.layout.header`).

**Header config**

| Part | Options |
|------|---------|
| Announcement bar | Background/text colors, start items and end items (icon + text + color), per-item visibility, dismissible toggle |
| Main bar | Layout: `logo-left`, `logo-center`, `logo-search-actions`; height; background (token, opacity); glass/blur; shadow; sticky / fixed |
| Logo | Image, height, title + subtitle text, colors |
| Search | On/off, placeholder, badge text (e.g. "184 Items"), visibility; submits to `/search` |
| Actions | Buttons, chips (icon + text), avatar/account icon, CTA button — each with link and visibility |
| Primary nav | Menu reference, style (links / pills / underline), active colors |
| Sub-nav row | Second menu row (e.g. category pills), background, horizontal scroll on mobile |
| Mobile | Hamburger drawer (auto) |

**Footer config**

| Part | Options |
|------|---------|
| Layout | `simple`, `columns`, `brand-columns` |
| Brand column | Icon or logo, title, text, meta line (icon + text) |
| Link columns | Heading + menu reference (1–5 columns) |
| Notice box | Icon, title, rich-text body (disclaimers, legal notices) |
| Bottom bar | Copyright text, legal menu, social icons |

---

## 8. Block System

### 8.1 Block shape

```ts
type Block = {
  id?: string;                     // generated if missing; needed only when other blocks target it
  type: string;                    // "hero" | "cardGrid" | ...
  props: Record<string, unknown>;  // validated by the block's Zod schema
  style?: BlockStyle;
  visibility?: Visibility;         // e.g. { hideBelow: "md" }
  hidden?: boolean;                // hide without deleting
};

type BlockStyle = {
  width?: "contained" | "full";    // full = edge-to-edge background, content stays in the container
  background?: ColorValue
             | { type: "gradient"; direction: "to-bottom" | "to-right" | "to-bottom-right"; stops: ColorValue[] }
             | { type: "image"; src: string; overlay?: ColorValue };
  container?: "none" | "card" | "panel";   // card = card color + radius + shadow; panel = soft tinted box
  radius?: Radius; shadow?: Shadow;
  padding?: Space; paddingY?: Space; marginY?: Space;
  textAlign?: "left" | "center";
  decorations?: Decoration[];      // { type: "blob" | "dots" | "grid", color, opacity (0–100), size (px), position, offset (px) }
  anchor?: string;                 // id for in-page links (#pricing)
};
```

### 8.2 Nesting

A field of type **`blocks`** holds child blocks. That's how layouts are built:
- `section` → groups blocks under one background
- `columns` → each column has its own `blocks`
- `hero.below` → blocks rendered inside the hero (e.g. a filter bar)

Max depth: 4. The builder outline shows the tree; clicking on the canvas selects the innermost block.

### 8.3 Styled text

Any text field marked `styledText` accepts a plain string **or** an array of segments:

```json
"heading": [
  { "text": "Starbucks Menu with Prices " },
  { "text": "(USA 2025 Guide)", "color": "tertiary-container", "textStyle": "headline-lg" }
]
```

Segment options: `bold`, `italic`, `color`, `textStyle`, `href`. In the editor, the user selects words on the canvas and picks a color/style from a mini toolbar — no code.

**Rich text** fields accept TipTap JSON **or** a small Markdown subset in templates (`**bold**`, `*italic*`, `[link](url)`, lists, paragraphs separated by blank lines). Markdown is converted to TipTap JSON on import; editors only ever see the visual editor.

### 8.4 Shared sub-schemas

| Schema | Shape |
|--------|-------|
| `SectionHeader` | `{ layout: "stacked" \| "center" \| "split", eyebrow: string \| { text, icon, color }, heading: styledText, description }` — "split" puts the heading left and description/controls right |
| `Badge` | `{ text, icon?, background?, color?, style?: "solid" \| "soft" \| "glass" \| "outline", dot?: { color, pulse } }` |
| `Link` | `{ label, href?, pageId?, newTab? }` — no `href` renders plain text |
| `Image` | `{ src, alt, focalPoint?, aspect? }` |
| `IconTile` | `{ icon, background, color, size }` |
| `Media` | `{ type: "image", image }` · `{ type: "icon", ... }` · `{ type: "shape", shape, scale, color, opacity }` (built-in parametric illustrations: cup, glass, bottle, bowl, box, bar) |

### 8.5 Block registry

```ts
defineBlock({
  type: "cardGrid",
  label: "Card grid",
  icon: "grid_view",
  category: "Content",
  schema: z.object({ ... }),   // validation + defaults
  fields: [ ... ],             // drives the auto-generated no-code form
  defaults: { ... },
  Render: CardGridBlock,       // React Server Component
  interactive: false,          // true = hydrates as part of the page's interaction island
});
```

### 8.6 Field types (editor controls)

| Field type | Editor control |
|------------|----------------|
| `text`, `textarea` | Inputs |
| `styledText` | Inline editable text with color/style mini toolbar |
| `richtext` | Mini TipTap editor |
| `image` | Media picker (upload, library, or paste URL → imported) + alt text |
| `link` | Label + URL or "pick a page/post" |
| `color` | Palette swatches (tokens) + opacity slider + custom hex |
| `textStyle`, `space`, `radius`, `shadow` | Dropdowns showing token previews |
| `icon` | Searchable icon picker |
| `badge`, `media`, `sectionHeader` | Grouped sub-forms |
| `select`, `toggle`, `number` | Dropdown, switch, stepper/slider |
| `responsive` | Value with a per-breakpoint toggle (📱 / tablet / 🖥) |
| `list` | Repeatable group (add / remove / drag-reorder / duplicate) |
| `blocks` | Nested block area |
| `collectionSource` | Pick a collection + filters + sort + limit (§9.4) |
| `fieldBinding` | Pick a collection field, or a text template like `{calories} Cal` |

### 8.7 Block library (v1)

**Layout**

| Block | Purpose |
|-------|---------|
| `section` | Container with background/decorations holding child blocks |
| `columns` | 2–4 columns with spans (12-grid, e.g. `[5, 7]`), gap, vertical align, stack breakpoint |
| `spacer` / `divider` | Spacing and lines |

**Headers & intros**

| Block | Key props | Variants |
|-------|-----------|----------|
| `hero` | eyebrow badge, styledText heading, subheading, buttons, image, `aside` (image / stats cards), `below` (blocks) | centered, split, split-aside, background image |
| `metaBar` | `start[]` and `end[]` items: icon/dot + text | — |

**Content**

| Block | Key props |
|-------|-----------|
| `textContent` | SectionHeader-style eyebrow + heading + rich body + optional list (bullet / numbered / check; items are rich text) |
| `richText` | Rich text body (narrow / wide) |
| `image`, `gallery`, `videoEmbed` | Media (video: YouTube/Vimeo only) |
| `callout` | icon, title, text, tone (info / tip / warning / neutral) |
| `cardGrid` | header, responsive columns, card variant (`spec`, `tile`, `feature`, `row`), items: badge, corner icon, media, title, subtitle, text, footer `{ label, value }`, `highlight`, `ribbon`, responsive `span`, link |
| `features`, `stats`, `logoCloud`, `team`, `testimonials` | Classic marketing blocks |
| `priceList` | items: lead (text or icon tile), title, subtitle, price; responsive columns |
| `pricing` | Plans with features, highlighted plan |
| `comparisonBars` | title, note, rows: label, value text, percent, bar color, value color (horizontal bar chart) |
| `faq` | header, variant (`accordion` / `cards`), columns, icon, items (question + rich answer), FAQPage JSON-LD |
| `cta`, `contact` | Call to action, contact info/form |

**Data (bound to Collections, §9)**

| Block | Key props |
|-------|-----------|
| `collectionCards` | source, card variant (`product`, `simple`), field bindings for image, badges (top-left / bottom-right), title, description, `priceMatrix`; optional sort control; empty state |
| `dataTable` | source or inline rows, columns (label, field, format, align, highlight column, colored dot, prefix/suffix), striped rows, footer notes, horizontal scroll on mobile, optional filter select |
| `filterBar` | search input, filter chips, counter badge — **controls other blocks** (§8.8) |

**Blog & authors**

`postList` (latest / category / author, cards or list) · `byline` · `authorBox` · `authorList`

All blocks: responsive (mobile-first), token-driven, accessible (semantic HTML, alt text, focus states, contrast checks).

### 8.8 Declarative interactivity (no JavaScript in templates)

Search, filtering and sorting are **configured**, not coded.

| Feature | Configured on | Behavior |
|---------|---------------|----------|
| Text search | `filterBar.search` | Case-insensitive match over listed fields of the target blocks' items |
| Filter chips | `filterBar.chips` | Single-select; each chip matches any of its `values` on a field; "All" chip clears |
| Filter select | `dataTable.filter`, `collectionCards.filter` | Dropdown on the block itself |
| Sort select | `collectionCards.sort`, `dataTable.sort` | Options: manual order, or field + direction |
| Result counter | `filterBar.search.counter` | `{ idle: "Showing All", matches: "{count} Found" }` |
| Accordion, tabs, mobile menu | Block variants | Built in |

Rules:
- A `filterBar` targets one or more blocks by `id` (`"target": "popular-drinks"`). Search + chip + select filters combine with **AND**.
- Pages are **server-rendered with all items** (SEO and no-JS friendly); one small client island per page hides/reorders items.
- State is mirrored in the URL (`?q=latte&category=espresso`) so filtered views are shareable; canonical URL excludes the params.
- Over 500 items in a source → filtering switches to a server query (`/api/collections/:slug/query`) with pagination.

### 8.9 Bindings & text templates

Data blocks map collection fields to card/table parts:
- A plain field key: `"title": "name"`, nested paths allowed: `"prices.grande"`.
- A text template: `"text": "{calories} Cal (Grande)"`, with optional formatter: `{prices.grande|currency}`.
- Formatters: `currency`, `number`, `percent`, `date`, `label` (select field → its label), `uppercase`.
- A prefix/suffix containing a placeholder that resolves empty is dropped (e.g. `" ({unit})"` disappears when `unit` is empty).
- Bindings are paths only — no expressions, no logic.

---

## 9. Collections (structured data)

Like WordPress custom post types + custom fields, but no-code. Admin: `/admin/collections`.

### 9.1 Defining a collection

A no-code field builder. Field types: `text`, `textarea`, `richtext`, `number`, `currency`, `toggle`, `select` (options with value + label), `multiselect`, `date`, `image`, `link`, `color`, `badge`, `priceVariants` (prices keyed by variant, e.g. cup sizes, each variant with label + detail), `relation` (author / post / page / another collection).

### 9.2 Editing items

- Spreadsheet-style grid (inline edit, drag to reorder = manual order, bulk edit, duplicate) **and** a form view per item.
- CSV import/export with column mapping.
- Optional per-item status (draft/published).

### 9.3 Using items

- Blocks bind to collections (§8.9). One collection can feed many blocks — e.g. the same "menu items" power both product cards and the price table.
- Editing an item updates every page that shows it (`revalidateTag("collection:<slug>")`).
- v1.1: optional **item pages** (`/menu/<item-slug>`) rendered from a block layout.

### 9.4 Source query

```json
"source": {
  "collection": "menu-items",
  "filter": [ { "field": "featured", "op": "eq", "value": true } ],
  "sort": { "by": "manual" },
  "limit": 12
}
```

Ops: `eq`, `neq`, `in`, `contains`, `gt`, `gte`, `lt`, `lte`, `exists`. Multiple filters combine with AND.

---

## 10. JSON Templates (v2)

### 10.1 Template file format

```jsonc
{
  "$schema": "https://<site>/api/schema/template-v2.json",
  "version": 2,
  "kind": "site",                 // "page" = one page (+ optional theme/collections it needs) | "site" = everything
  "name": "Menu Price Guide",
  "description": "…",
  "thumbnail": "/templates/menu-price-guide.png",

  "theme":       { },             // §7.1 — optional
  "site":        { "title": "", "tagline": "", "lang": "en", "header": { }, "footer": { } },  // §7.5 — optional
  "menus":       { "category-nav": [ { "label": "Hot Coffees", "href": "/menu/hot-coffees" } ] },
  "authors":     [ { "slug": "price-research-desk", "name": "Price Research Desk" } ],
  "collections": [ { "slug": "menu-items", "name": "Menu items", "fields": [ ], "items": [ ] } ],
  "pages": [
    {
      "title": "Home", "slug": "home", "isHomepage": true,
      "seo": { "title": "", "description": "" },
      "authors": [ { "slug": "price-research-desk", "role": "author" } ],
      "layout": { "header": "site", "footer": "site", "showByline": false },
      "blocks": [ ]
    }
  ],
  "posts": [ ]                    // optional demo posts (TipTap JSON or Markdown content)
}
```

- Block `id`s are optional except when a block is targeted by another (filter bars).
- `kind: "page"` with a top-level `page` (single object) remains valid — v1 files are auto-migrated.
- The JSON Schema is generated from the Zod schemas and served at `/api/schema/template-v2.json`, so VS Code autocompletes and AI tools can generate valid templates.

### 10.2 Template sources

1. **Built-in templates** — `/templates/*.json` (ship ~6: SaaS Landing, Portfolio, Restaurant, Agency, Price Guide, Blog Magazine).
2. **Saved templates** — "Save page as template" / "Export site as template" → `Template` table.
3. **Imported JSON** — upload a `.json` file, paste JSON, or `POST /api/templates/import`.

### 10.3 Import flow

1. **Parse** → friendly errors ("Line 12: unexpected comma").
2. **Migrate** older `version`s.
3. **Validate** against the Zod schemas, per block and per collection item.
4. **Choose what to apply** (checkboxes, with a preview):

   | Part | Options |
   |------|---------|
   | Theme | Replace · Merge (add missing tokens only) · Skip |
   | Header & footer | Apply site-wide · Use only on imported pages · Skip |
   | Menus | Create missing · Replace · Skip |
   | Authors | Create missing (match by slug) · Skip |
   | Collections | Create · Replace items · Append items · Skip |
   | Pages / posts | Create as **Drafts**; slug conflicts → auto-suffix (`-2`) or overwrite |

5. **Sanitize:** strip HTML from plain-text fields, sanitize rich text, allow only `http(s):`, `mailto:`, `tel:`, relative and `#anchor` URLs.
6. **Remote images:** downloaded into the media library (toggle), URLs rewritten. SSRF-safe fetcher (blocks private/loopback IPs, size & type limits).
7. **Import report:** created / skipped items, plus warnings — unknown block types (skipped), invalid props (defaults used), unknown tokens (fallbacks), broken internal links, missing images, filter targets not found.

### 10.4 Export

- **Page** → template with that page + the collections, authors, menus and tokens it references.
- **Site** → everything (`kind: "site"`).
- **Round-trip guarantee:** export → import into an empty site produces an identical result.
- APIs: `GET /api/pages/:id/export`, `GET /api/site/export`, `POST /api/templates/import` (session or API token).

---

## 11. Blog Post Editor (no-code)

**Layout:** distraction-free, Medium-like.

- **Title** — large inline input.
- **Body** — TipTap with:
  - **Bubble menu** on selection: Bold, Italic, Underline, Strike, Link, Highlight, Text color (theme tokens)
  - **Slash menu** (`/`): Headings, lists, quote, code block, divider, image, video, callout, table, **and any page block** (e.g. `/faq`, `/price table`, `/cards`) — embedded blocks are edited with the same auto-forms as in the page builder (like Gutenberg)
  - Always-visible top toolbar
  - Drag-and-drop / paste images → auto-upload
  - Optional **Table of contents** (auto from headings)
- **Right sidebar ("Post settings"):**
  - Status, publish date / schedule
  - **Authors** — multi-select with drag order and role per author; "Reviewed by"; last reviewed date; show updated date
  - URL slug, cover image, excerpt, categories & tags
  - SEO: meta title, description, social image, Google-preview card
- **Autosave**, word count & reading time, **revisions** (preview / restore).

**Rendering:** TipTap JSON → `generateHTML()` on the server (embedded blocks rendered by the block registry) → `sanitize-html` → typography styles driven by theme tokens.

---

## 12. Reference Template: Menu & Price Guide

The user-provided reference page (a menu price guide with search header, filters, product cards, price table, chart, FAQ and a rich footer) is the **acceptance fixture** for G4/G7. Its full JSON template is in [spec/examples/menu-price-guide.template.json](spec/examples/menu-price-guide.template.json).

### 12.1 Coverage map

| # | Section of the reference page | Expressed with | Notes |
|---|-------------------------------|----------------|-------|
| 1 | Announcement strip (verified icon, "Updated for 2025…", right-side info hidden on mobile) | `site.header.announcement` | `endVisibility.hideBelow: "md"` |
| 2 | Header: logo + title/subtitle, search with "184 Items" badge, location chip, avatar | `site.header` layout `logo-search-actions` | Glass background `surface-container-lowest/95`, custom `header` shadow, per-item visibility |
| 3 | Category pill nav row | `site.header.subnav` + menu `category-nav` | Style `pills`, horizontal scroll |
| 4 | Hero: pulsing eyebrow pill, two-tone heading, subheading, 2 stat cards | `hero` variant `split-aside`, `aside.type: "stats"` | Two-tone heading via styledText segments; gradient background + 2 blur blobs via `style.decorations` |
| 5 | Search panel with live counter + category chips | `filterBar` inside `hero.below`, targets `popular-drinks` | Search + chip filters combine (AND) |
| 6 | Trust bar with size legend | `metaBar` inside `hero.below` | |
| 7 | Cup size guide (5 cards, cup illustrations, "Top Pick" ribbon, Trenta spans full row on small screens) | `cardGrid` variant `spec` | `media.type: "shape"` (cup), `highlight` + `ribbon`, responsive `span` |
| 8 | "Most searched drinks" — product cards with photo, calorie/tag/caffeine badges, size price matrix, sort dropdown | `collectionCards` bound to `menu-items` (featured) | `priceMatrix` auto-compacts at 4 sizes; sort by manual / `prices.grande` / `calories` |
| 9 | Category explorer (10 icon cards with price ranges) | `cardGrid` variant `tile` in a full-width tinted section | |
| 10 | Multi-size price table with colored dots, highlighted Grande column, department filter, footer notes | `dataTable` bound to `menu-items` (inPriceTable) | Same collection as #8; `suffix: " ({unit})"` for "(Single)/(Pair)" |
| 11 | Add-ons: text + pro-tip box left, 6 price rows right | `columns [5,7]` → `textContent` + `callout` / `priceList` | |
| 12 | Regional prices: boxed card, numbered points, bar chart | `columns [6,6]` with `style.container: "card"` → `textContent` (numbered list) / `comparisonBars` (panel) | |
| 13 | FAQ in a 2-column card grid | `faq` variant `cards` | Generates FAQPage JSON-LD |
| 14 | Footer: brand column, 3 link columns, disclaimer box, bottom bar | `site.footer` layout `brand-columns` + 4 menus | Links without `href` render as plain text, as in the reference |
| — | Fonts, palette (47 colors), type scale, spacing | `theme` | Copied 1:1 from the reference's design config |
| — | Inline `<script>` (search, chips, sort, table filter) | Replaced by §8.8 declarative interactions | No JS in the template |

### 12.2 Known, accepted differences

- Search and chip filters **combine** instead of overriding each other (the reference's script resets one when using the other).
- The active pill in the category nav is determined by the current URL, not hard-coded.
- Size labels come from one collection-wide size definition (e.g. Venti shows "20/24 oz" everywhere).
- Images use media-library paths; originals are fetched into the library on import.

---

## 13. Page Builder UX

Route: `/admin/pages/[id]`.

```
┌────────────────┬──────────────────────────────────┬──────────────────┐
│ Outline (tree) │        Live canvas (WYSIWYG)     │  Block settings  │
│ ▾ Hero         │                                  │  (auto form)     │
│    ▸ Filter bar│  [ rendered page; click a block  │  Content | Style │
│    ▸ Meta bar  │    to select it; hover shows     │  Heading  [___]  │
│ ▸ Card grid    │    + insert / ↑ ↓ / duplicate /  │  Columns 📱1 🖥3 │
│ ▾ Columns      │    delete toolbar ]              │  Background [■]  │
│    ▸ Text      │                                  │  Hide on mobile ☐│
│ [+ Add block]  │                                  │                  │
└────────────────┴──────────────────────────────────┴──────────────────┘
 Top bar: ← Pages | Title | Desktop/Tablet/Mobile | Undo/Redo | Preview | Save draft | Publish ▾
```

- **Inline editing:** click any text on the canvas and type; select words to apply token colors/styles.
- **Settings panel tabs:** *Content* (props) · *Style* (BlockStyle) · *Advanced* (id/anchor, visibility).
- **Add block** → searchable picker with thumbnails; also **patterns** (saved groups of blocks, reusable across pages — "synced" or "copy").
- **Reorder / nest** by dragging in the outline tree or on the canvas.
- **Duplicate / hide / delete**; copy block as JSON / paste between pages.
- **Undo / redo**, responsive preview, per-breakpoint values.
- **Data blocks** show a "Edit data →" link that opens the collection grid in a side drawer.
- **"Edit as JSON"** — optional, admins only, validated, hidden by default.
- **Create page** dialog: *Blank* · *From template* · *Import JSON*.

---

## 14. Publishing & Rendering

| Concern | Behavior |
|---------|----------|
| **Statuses** | Draft → (Review) → Scheduled / Published → Archived |
| **Preview** | Real public route with a signed preview token, shows draft content |
| **Publish** | Snapshot to `Revision`, set `publishedAt`, revalidate the item, listings, author pages, sitemap |
| **Schedule** | `/api/cron/publish` (Vercel Cron or system cron, every minute) publishes due items |
| **Collections** | Item edits revalidate every page bound to the collection (cache tags) |
| **Rendering** | Server Components with ISR → pure HTML + one small interaction island |
| **Slug changes** | Old slug stored as a `Redirect` (301); redirects manager in admin |

### Public routes

| Route | Content |
|-------|---------|
| `/` | Homepage (page or blog list) |
| `/[...slug]` | Published page (nested slugs) |
| `/blog`, `/blog/[slug]` | Post list / post |
| `/blog/category/[slug]`, `/blog/tag/[slug]` | Archives |
| `/author/[slug]`, `/authors` | Author archive / directory |
| `/search?q=` | Site search across posts, pages and collection items |
| `/sitemap.xml`, `/robots.txt`, `/rss.xml` | Generated |

### SEO

Per-item meta, auto OG image (`next/og` with theme colors), canonical URLs, JSON-LD: `Article` (authors, reviewedBy, dates), `Person` (author pages), `FAQPage` (faq blocks), `BreadcrumbList`.

---

## 15. Admin App Map

| Route | Screen |
|-------|--------|
| `/admin/login` | Login |
| `/admin` | Dashboard: recent drafts, scheduled, quick "New post / New page" |
| `/admin/posts`, `/admin/posts/[id]` | Post list / editor |
| `/admin/pages`, `/admin/pages/[id]` | Page list / builder |
| `/admin/authors`, `/admin/authors/[id]` | Author list / profile editor |
| `/admin/collections`, `/admin/collections/[slug]` | Collections / schema editor + data grid |
| `/admin/templates` | Gallery, import JSON, saved templates, export site |
| `/admin/appearance` | Theme & tokens customizer |
| `/admin/appearance/header-footer` | Header & footer builder |
| `/admin/menus` | Drag-and-drop menu editor (any number of named menus) |
| `/admin/patterns` | Reusable block patterns |
| `/admin/media` | Media library |
| `/admin/redirects` | Redirect manager |
| `/admin/users` | Users & roles (admin only) |
| `/admin/settings` | Site identity, homepage, permalinks, byline settings, posts per page, timezone, API tokens |

---

## 16. Security

- All `/admin` routes and mutations require a session; **role checks server-side** on every mutation.
- Passwords hashed with bcrypt; login rate-limited.
- **No raw HTML, CSS or JS** from editors or templates.
- **Style values are typed, never free CSS strings:** colors must be a known token, `token/opacity` or hex; sizes are tokens or bounded numbers; shadows are structured objects validated per field. This prevents CSS injection through templates.
- Rich text: TipTap schema allow-list + `sanitize-html` on render.
- URL allow-list (`http`, `https`, `mailto`, `tel`, relative, `#`).
- Video embeds: YouTube/Vimeo only, rendered by our own iframe markup.
- Uploads: MIME + extension check, size limit (10 MB), images re-encoded with `sharp`; SVG uploads admin-only and sanitized with DOMPurify.
- Remote image import: SSRF-safe fetcher (no private/loopback/link-local IPs, redirect limit, size/type limits, timeout).
- Template import treated as untrusted input end to end (§10.3); API tokens scoped (`templates:import`, `content:write`).
- CSRF via Server Actions' origin check; CSP header on the public site.

---

## 17. Project Structure

```
nextjsnocode/
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts                 # admin user, demo author, demo posts, home page from a template
├─ templates/                 # built-in JSON templates (+ thumbnails)
├─ spec/examples/             # reference fixtures (acceptance tests for templates)
├─ public/uploads/            # dev media storage
├─ src/
│  ├─ app/
│  │  ├─ (site)/              # public site: theme stylesheet, header/footer, routes
│  │  ├─ admin/               # admin app
│  │  └─ api/                 # import/export, schema, uploads, cron, preview, collection query
│  ├─ blocks/                 # one folder per block: schema.ts, fields.ts, Render.tsx
│  │  ├─ shared/              # SectionHeader, Badge, IconTile, Media, StyledText renderers
│  │  └─ registry.ts
│  ├─ site-parts/             # header & footer schemas + renderers
│  ├─ editor/                 # TipTap setup, extensions, slash & bubble menus, block embeds
│  ├─ builder/                # canvas, outline tree, field renderers, history, patterns
│  ├─ collections/            # field types, grid editor, query engine, bindings & formatters
│  ├─ interactions/           # client island: search / filter / sort controller
│  ├─ theme/                  # token schema, defaults, presets, palette generator, toCss()
│  ├─ templates/              # template schema, migrations, importer, exporter, report
│  ├─ authors/                # byline, author box, JSON-LD helpers
│  ├─ lib/                    # db, auth, storage, sanitize, safe-fetch, slug, revalidate
│  └─ components/ui/          # shared admin UI primitives
└─ SPEC.md
```

---

## 18. Milestones

| Milestone | Scope | Done when |
|-----------|-------|-----------|
| **M1 — Foundation** | Next.js + Prisma (SQLite) + login session, admin shell, seed admin | Can log in to `/admin` |
| **M2 — Blog & Authors** | Post CRUD, TipTap editor, statuses, author profiles, multi-author bylines, author box & pages, `/blog` routes | Write & publish a post with two authors and a reviewer, without seeing code |
| **M3 — Theme & Site Parts** | Token schema → CSS, Customizer with live preview, palettes, type scale, Header & Footer builder, menus | Changing the header color updates the live site; the reference header/footer can be built visually |
| **M4 — Page Builder** | Block registry, nesting, styledText, responsive values, visibility, layout + content blocks, builder UI, undo/redo, patterns | Build & publish a landing page visually |
| **M5 — Collections & Data Blocks** | Collections schema/grid/CSV, bindings, `collectionCards`, `dataTable`, `filterBar`, interaction island | One collection feeds cards + table with working search/filter/sort |
| **M6 — JSON Templates v2** | Schema + JSON Schema endpoint, import wizard & report, remote image import, export page/site, built-in templates | **Reference template (§12) imports and renders matching the reference page** |
| **M7 — Polish** | Media library, revisions, scheduling, search, redirects, SEO/sitemap/RSS, remaining blocks, accessibility pass | Feature-complete v1 |
| **M8 — (optional) HTML → Template** | AI-assisted converter: paste an HTML page, get a template JSON + coverage report | Converts the reference HTML with only §12.2-type differences |

---

## 19. Acceptance Criteria (v1)

1. An editor can write a post with headings, lists, bold, links and images, assign two authors and a reviewer, and publish it — **without encountering any HTML, Markdown or JSON**.
2. The byline, author box, `/author/[slug]` page and Article/Person JSON-LD show the correct authors and roles.
3. Changing the header color in Appearance is visible instantly in the preview and on the site after Save.
4. A new page can be created from a built-in template in ≤ 3 clicks and looks polished on desktop and mobile with no edits.
5. **Importing [spec/examples/menu-price-guide.template.json](spec/examples/menu-price-guide.template.json) into an empty site produces a page that visually matches the reference at 1280 px and 375 px**, apart from §12.2, with working search, chips, sort and table filter.
6. Every element of that imported page can be edited in the visual builder (no "edit as JSON" needed).
7. An invalid template shows a human-readable error or warnings and never crashes the app.
8. Export → re-import produces an identical page/site.
9. Public pages score ≥ 90 on Lighthouse Performance, Accessibility and SEO; drafts are never visible to logged-out visitors.

---

## 20. Open Questions

1. **Database:** SQLite → Postgres (recommended), or plain JSON files (won't work on serverless hosts like Vercel)?
2. **Hosting target:** Vercel, a VPS, or Docker? Affects media storage & scheduling.
3. **Multiple users?** If it's just you, roles can be simplified to one admin for v1 (authors still supported as bylines).
4. **Dark mode** for public sites in v1 (`colorsDark`), or later?
5. **Languages:** multilingual content (i18n), or single language?
6. **Comments** on posts (moderated) — v1 or v1.1?
7. **Item pages for collections** (e.g. one page per drink at `/menu/<item>`) — v1 or v1.1?
8. **M8 HTML → template converter:** in scope? It would let you import pages like the reference directly.
