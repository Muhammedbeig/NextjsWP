import Link from "next/link";
import { AuthorBox } from "@/authors/AuthorBox";
import { Byline } from "@/authors/PostByline";
import { groupByline, type BylineSettings } from "@/authors/byline";
import { articleLd } from "@/authors/structured-data";
import { renderRichText } from "@/editor/render";
import { jsonLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/url";
import type { FullPost } from "./queries";

// The public post; also used by the admin preview.
export function PostView({ post, settings }: { post: FullPost; settings: BylineSettings }) {
  const { html, toc, readingMinutes } = renderRichText(post.content);
  const writers = groupByline(post.authors).writers;
  const byline = (
    <Byline
      entries={post.authors}
      settings={settings}
      publishedAt={post.publishedAt}
      updatedAt={post.updatedAt}
      showUpdatedAt={post.showUpdatedAt}
      readingMinutes={readingMinutes}
    />
  );
  const showToc = post.showToc && toc.length >= 2;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleLd(post, siteUrl)) }} />
      <header className="space-y-4">
        {post.categories.length > 0 && (
          <p className="flex flex-wrap gap-2 text-sm font-semibold uppercase tracking-wide">
            {post.categories.map((c) => (
              <Link key={c.slug} href={`/blog/category/${c.slug}`} className="text-[var(--color-primary)] hover:underline">
                {c.name}
              </Link>
            ))}
          </p>
        )}
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{post.title || "Untitled"}</h1>
        {post.excerpt && <p className="text-xl text-slate-600">{post.excerpt}</p>}
        {settings.position !== "bottom" && byline}
      </header>

      {post.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded cover image
        <img src={post.coverImage} alt="" className="mt-8 aspect-video w-full rounded-xl object-cover" />
      )}

      {showToc && (
        <nav aria-label="Table of contents" className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <p className="mb-2 font-semibold">Contents</p>
          <ol className="space-y-1 text-sm">
            {toc.map((item) => (
              <li key={item.id} style={{ paddingLeft: `${(item.level - 2) * 1}rem` }}>
                <a href={`#${item.id}`} className="text-slate-700 hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="rich-text mt-8" dangerouslySetInnerHTML={{ __html: html }} />

      {post.tags.length > 0 && (
        <ul aria-label="Tags" className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <li key={t.slug}>
              <Link href={`/blog/tag/${t.slug}`} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 hover:bg-slate-200">
                #{t.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {settings.position !== "top" && <div className="mt-8 border-t border-slate-200 pt-6">{byline}</div>}

      {writers.length > 0 && (
        <div className="mt-10 space-y-4">
          {writers.map((a) => (
            <AuthorBox key={a.id} author={a} />
          ))}
        </div>
      )}
    </article>
  );
}
