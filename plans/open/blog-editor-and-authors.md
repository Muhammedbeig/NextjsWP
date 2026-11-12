# No-code blog editor with authors, bylines and author pages (M2)

- Found: 2026-10-27, the user asked to start building SPEC.md v0.2
- Depends on: `core-foundation-auth-admin-shell` (done in commit 07c2fbf). Runs alone: it touches the admin shell, the schema and the public routes.
- Related: `core-foundation-auth-admin-shell`, `builder-nested-block-page-builder`, `site-polish-media-seo-search`

## Problem

Wanted: write and publish blog posts without seeing any code, with full author support. SPEC.md §18 M2: post CRUD, TipTap editor (toolbar, bubble menu, slash menu, image upload), statuses, author profiles, multi-author bylines with roles, author box, `/author/[slug]` pages, `/blog` routes. Done when a post with two authors and a reviewer can be written and published without seeing code.

Relevant spec sections: §2 users vs authors, §5 `Author` / `PostAuthor` / `Post`, §6 authors (profile fields, bylines, author box, author pages, JSON-LD), §11 post editor, §14 routes, §19 criteria 1–2.

## Context

- Repo at `07c2fbf`: M1 is in (Next.js 16, Prisma 7 + SQLite, own session login, guards, admin shell with greyed "Soon" items). See AGENTS.md.
- 2026-11-12: the user said "Start M2" and earlier asked for work to go ahead without questions, so open product points below are decided here with the spec's defaults.
- Packages checked on npm 2026-11-12: TipTap 3.33.1 (`@tiptap/react`, `pm`, `starter-kit`, `html`, `core`, `extension-image`, `extension-highlight`, `extension-table`, `extensions`, `suggestion`), `@floating-ui/dom` 1.8.0, `sanitize-html` 2.18.2, `sharp` 0.35.5.

## Cause

Not a bug: nothing for posts or authors exists yet. `prisma/schema.prisma` has only `User` and `Role`; the sidebar items Posts and Authors are placeholders (`src/app/admin/(panel)/layout.tsx`).

## Change

Decisions:

- **Models (migration `blog_authors`)**: `Status`, `AuthorRole`, `Author` (§5 fields, `userId` optional unique link), `PostAuthor`, `Post` (§5 fields plus `showToc Boolean @default(false)`), `Category`, `Tag` (implicit many-to-many with `Post`), `Media` (§5), `Setting`. `User` gets `author Author?`. `Revision` waits for M7 (`site-polish-media-seo-search`); `Page`/`PageAuthor` wait for M4.
- **Rich text is TipTap JSON**, one shared extension list in `src/editor/extensions.ts` used by the client editor and by server rendering: StarterKit (with Link limited to http/https/mailto/tel/relative/#), Image, Highlight, Table, a `tokenColor` mark (theme token names `primary`, `secondary`, `accent`, `success`, `warning`, `danger`, `muted`; real tokens arrive in M3), a `callout` node (`info`/`tip`/`warning`), a `videoEmbed` node storing `{ provider: youtube|vimeo, id }` and rendering our own iframe, headings with an `id` attribute.
- **Rendering**: `@tiptap/html` `generateHTML` on the server → `sanitize-html` with a strict allow-list (tags, classes `tc-*`/`callout*`, iframes only from `www.youtube-nocookie.com` and `player.vimeo.com`, URL schemes per §16). Heading ids are assigned from the text before rendering and feed the table of contents (shown when the post turns it on). Word count and reading time (230 wpm) come from the JSON.
- **Editor UI** (`/admin/posts/[id]`): large title input; always-visible toolbar; bubble menu on selection (bold, italic, underline, strike, link with inline input, highlight, text color); slash menu (`/`) with headings, lists, quote, code block, divider, image, video, callout, table; drag/drop and paste of images upload automatically. Right sidebar: status and publish date, authors (pick, role per author, move up/down), last reviewed date, show updated date, slug, cover image, excerpt, categories (pick or create), tags (type to add), table of contents toggle, SEO (meta title, description, social image, noindex) with a Google preview card. Word count and reading time in the footer.
- **Saving**: autosave 2 s after the last change while the post is Draft or In review; Published/Scheduled posts show "Unsaved changes" and an Update button so live content never changes by accident. Embedding page blocks (`/faq` etc.) waits for the block registry in M4. Revisions wait for M7.
- **Statuses and publishing**: Draft, In review, Scheduled, Published, Archived. "Publish" with a future date sets Scheduled; public queries show `PUBLISHED`, and `SCHEDULED` once `publishedAt <= now`, so scheduling works without a cron (public pages revalidate every 60 s and on save). Slug redirects on change wait for M7.
- **Permissions** (server-side on every action): Admin and Editor manage all posts and authors and can publish. Author creates posts, edits only posts they created or are bylined on, can set Draft or In review only, and cannot edit Published/Scheduled posts; edits only their own linked author profile; cannot create or delete authors. Only Admin links authors to users.
- **Preview**: `/admin/preview/posts/[id]` renders the public post view for signed-in users, so drafts never reach public routes.
- **Media**: uploads go to `POST /api/uploads` (session required, same-origin check, 10 MB, JPEG/PNG/WebP/GIF/AVIF only, re-encoded with `sharp`, max width 2400), stored by `src/lib/storage.ts` in `./uploads` (gitignored) and served by `src/app/uploads/[...path]/route.ts` (path checked, long cache). A `Media` row records each file. The media library screen waits for M7. The storage module is the seam for S3 later.
- **Byline settings** (`Setting["byline"]`, defaults in code): show avatars, show reviewer, date mode (published/updated/both), reading time, position (top/bottom/both). Edited at `/admin/settings` (admin only), which gets only this section for now.
- **Public site** (plain, readable styles until the theme engine in M3; `src/app/(site)/layout.tsx` adds a simple header with Blog and Authors links): `/` and `/blog` list posts (10 per page), `/blog/[slug]` (cover, byline, TOC, content, categories/tags, author box per author, Article JSON-LD), `/blog/category/[slug]`, `/blog/tag/[slug]`, `/author/[slug]` (header with avatar, title, credentials, expertise, socials; full bio; posts as author/co-author; "Reviewed by this author"; Person JSON-LD), `/authors`, `/author/[slug]/rss.xml`.
- **Seed**: also creates demo authors (an author, a co-author and a reviewer) and one published demo post when there are no authors yet.
- **Admin shell**: Posts, Authors and Settings become live links; dashboard shows recent drafts and scheduled posts with New post.

Files:

- `prisma/schema.prisma`, migration `blog_authors`, `prisma/seed.ts`.
- `src/lib/slug.ts` (slugify + unique suffix), `src/lib/storage.ts`, `src/lib/sanitize.ts`, `src/lib/json-ld.ts`.
- `src/editor/`: `extensions.ts`, `nodes/` (callout, video-embed, token-color, heading-id), `render.ts` (server: ids, TOC, HTML, sanitize, word count), `Editor.tsx`, `Toolbar.tsx`, `BubbleMenu.tsx`, `SlashMenu.tsx`, `upload.ts`.
- `src/authors/`: `byline.ts` (group by role, settings), `Byline.tsx`, `AuthorBox.tsx`, `queries.ts`.
- `src/posts/`: `queries.ts` (public visibility filter), `permissions.ts`, `schema.ts` (zod), `PostView.tsx`.
- Admin: `src/app/admin/(panel)/posts/` (list, `[id]` editor, actions), `authors/` (list, `new`, `[id]`, actions), `settings/` (byline), `preview/posts/[id]`.
- Public: `src/app/(site)/layout.tsx`, `page.tsx`, `blog/...`, `author/...`, `authors/page.tsx`.
- API: `src/app/api/uploads/route.ts`, `src/app/uploads/[...path]/route.ts`.
- Tests: slug, sanitize (script tags, `javascript:` links, foreign iframes stripped; allowed markup kept), render (heading ids unique, TOC, word count, video iframe), byline grouping, post permissions, public visibility filter, video URL parsing.

## Verify

1. `npm run db:migrate -- --name blog_authors` applies; `npm run db:seed` reports the admin and the demo content.
2. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node plans/check.mjs` pass.
3. In the browser (`npm run dev`), logged in as the seeded admin:
   - Posts → New post opens the editor; type a title and text, make a heading with `/`, bold a word from the bubble menu, add a link; autosave shows "Saved".
   - Add two authors (Author, Co-author) and a Reviewer; set a category and a tag; Publish.
   - `/blog` lists it; `/blog/<slug>` shows "By A and B · Reviewed by C", the formatted content, author boxes, and Article JSON-LD with two authors and `reviewedBy`.
   - `/author/<slug>` shows the profile and the post; `/author/<reviewer>` lists it under "Reviewed by this author".
   - Logged out, a draft's slug returns 404.
   - Authors → edit a profile (job title, expertise, socials) and see it on the author page.

## Fixed

2026-11-12, in the commit that carries this report (trailer `Plan: blog-editor-and-authors`). Not pushed: the repo has no remote.

## Report

2026-11-12, done; every Verify step passed.

Differences from Change, and why:
- The byline component is `src/authors/PostByline.tsx`, not `Byline.tsx`: Windows file names are case-insensitive and `byline.ts` already holds the rules.
- Uploads are ignored as `/uploads/` (root only); a bare `uploads/` rule would also have hidden `src/app/uploads/`.
- `/` and `/authors` render on request (`connection()`), so a build doesn't need a database; `/blog/[slug]` is cached for 60 s and revalidated on save.
- Added `src/lib/url.ts`, `dates.ts`, `rss.ts`, `images.ts`, `settings.ts`, `src/components/ui/` (styles, ImageField, ChipsInput), `src/editor/commands.ts`, `SelectionMenu.tsx` (the bubble menu), and `expertise` in the author card query so Article authors carry `knowsAbout`.
- `getCurrentUser()` now also returns `authorId` (the user's linked author), used by the permission rules.

Bug found in verification and fixed: the second autosave of a post with a heading failed with "Cannot access toStringTag on the server. You cannot dot into a temporary client reference". Cause: ProseMirror builds node attrs with `Object.create(null)`; React's server-action encoding sends non-plain objects as temporary references, and Prisma crashed reading them. Fix: the editor hands out `JSON.parse(JSON.stringify(doc))` (`plainJson` in `src/editor/Editor.tsx`); noted in AGENTS.md.

Verify results:
1. Migration `20261112044501_blog_authors` applied; `npm run db:seed` printed the admin line and "Demo content created: 3 authors, 1 post".
2. Lint, typecheck, `npm test` (34 tests in 11 files), build and `node plans/check.mjs` pass.
3. Browser, as the seeded admin: New post → title, text, `/` menu heading, highlight from the bubble menu; autosave showed "Saved". Added Jane Doe (Author), Sam Lee (Co-author), Dr. Aisha Khan (Reviewer), category News, tag coffee; Publish → "Published", slug `best-coffee-shops-in-town`. `/blog/best-coffee-shops-in-town` shows "By Jane Doe and Sam Lee · Reviewed by Dr. Aisha Khan, RD · Nov 12, 2026 · 1 min read", the content with `<h3 id="our-top-pick">`, two author boxes; JSON-LD `author` = [Jane Doe, Sam Lee], `reviewedBy` = [Dr. Aisha Khan]. `/author/aisha-khan` lists both posts under "Reviewed by"; `/author/jane-doe` lists them as posts; `/author/jane-doe/rss.xml` is valid RSS. A new draft "Secret draft" returned 404 at `/blog/secret-draft` and 200 in the admin preview. Editing Sam Lee's credentials, expertise and full bio showed on `/author/sam-lee`. Upload API: a PNG returned 200 and was served as `image/png`; a fake PNG returned 415. The test draft and upload were removed afterwards.

Not in this plan (by decision, see Change): embedding page blocks in posts (M4), revisions and slug redirects (M7), media library screen (M7), user management (`core-users-invites-password-reset`).
