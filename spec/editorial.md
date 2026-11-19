# News & editorial websites (spec, not built yet)

Decided 2026-11-19: planned now, built when the first news/editorial site starts. Everything stays inside the existing post editor, authors and theme (SPEC.md §6, §11); no new heavy dependencies.

## Content

| Feature | What it is |
|---------|-----------|
| **Featured / sticky posts** | Pin posts to the top of the blog, a category, or a homepage block; an expiry date un-pins automatically |
| **Breaking-news bar** | A site part (like the announcement bar) showing the latest posts marked "breaking", with an end time; off by default |
| **Post series** | Group posts into an ordered series; series box with previous/next and a series page |
| **Related posts** | Automatic (same category/tags, newest first) with manual override per post |
| **Reading time** | Calculated from the post's words; shown in bylines and lists (setting to hide) |
| **Content types** | Article, News, Opinion, Review, Explainer, Live updates — a post field that changes labels and schema type |
| **Corrections & updates** | A dated "Correction"/"Update" note block; listed on the post and in `NewsArticle` JSON-LD as `correction` |
| **Live blog** | A post with timestamped update entries, newest first, auto-refresh while open |
| **Paywall-free sponsored label** | Mark a post as sponsored/partner content (label + `rel="sponsored"` links) |

## Newsroom workflow

- Content calendar view of scheduled and published posts (month/week), drag to reschedule.
- Assignments: who is writing / reviewing a post, with due dates (reuses Review status and author roles).
- Revisions with compare and restore (from M7) and an "editor's note" field that never shows publicly.
- Embargo: scheduled publishing to the minute (M7 cron).

## SEO for news

- `NewsArticle` JSON-LD (headline, datePublished/dateModified, authors, publisher logo, image ≥ 1200px, `isAccessibleForFree`).
- **Google News sitemap** (`/news-sitemap.xml`): posts from the last 48 hours, publication name and language.
- Breadcrumbs (`BreadcrumbList`) on posts and archives.
- Per-category RSS feeds; `max-image-preview:large` robots meta.
- Author pages already carry `Person` data (E-E-A-T).

## Homepage layouts (blocks)

- `newsHero` (lead story + 2–4 secondary), `postGrid` (by category/tag/series, with "more" link), `latestList`, `mostRead` (from built-in analytics when available), `categoryRail`.

## Performance

- Archive pages cached and refreshed on publish (same cache rules as pages).
- Images: responsive sizes and lazy loading; the lead image preloaded.
