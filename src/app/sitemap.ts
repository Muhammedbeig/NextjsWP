import type { MetadataRoute } from "next";
import { pageSeoSchema } from "@/blocks/schema";
import { db } from "@/lib/db";
import { getSiteConfig } from "@/lib/settings";
import { siteUrl } from "@/lib/url";
import { publicPostWhere } from "@/posts/status";
import { parseSeo } from "@/posts/schema";

// /sitemap.xml: every public URL, rendered on demand so live SITE_URL and newly installed/published pages always appear immediately.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [site, pages, posts, categories, tags, authors] = await Promise.all([
    getSiteConfig(),
    db.page.findMany({ where: publicPostWhere(now), select: { slug: true, seo: true, updatedAt: true } }),
    db.post.findMany({ where: publicPostWhere(now), select: { slug: true, seo: true, updatedAt: true }, orderBy: { publishedAt: "desc" } }),
    db.category.findMany({ where: { posts: { some: publicPostWhere(now) } }, select: { slug: true } }),
    db.tag.findMany({ where: { posts: { some: publicPostWhere(now) } }, select: { slug: true } }),
    db.author.findMany({ select: { slug: true, updatedAt: true } }),
  ]);

  const indexed = (seo: unknown) => !pageSeoSchema.safeParse(seo ?? {}).data?.noindex;
  const home = pages.find((p) => p.slug === site.homepage);
  const latestPost = posts[0]?.updatedAt;

  return [
    { url: siteUrl("/"), lastModified: home?.updatedAt ?? latestPost, changeFrequency: "daily", priority: 1 },
    ...pages
      .filter((p) => p.slug !== site.homepage && indexed(p.seo))
      .map((p) => ({ url: siteUrl(`/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...(posts.length ? [{ url: siteUrl("/blog"), lastModified: latestPost, changeFrequency: "daily" as const, priority: 0.6 }] : []),
    ...posts
      .filter((p) => !parseSeo(p.seo).noindex)
      .map((p) => ({ url: siteUrl(`/blog/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...categories.map((c) => ({ url: siteUrl(`/blog/category/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...tags.map((t) => ({ url: siteUrl(`/blog/tag/${t.slug}`), changeFrequency: "weekly" as const, priority: 0.3 })),
    ...(authors.length ? [{ url: siteUrl("/authors"), changeFrequency: "monthly" as const, priority: 0.3 }] : []),
    ...authors.map((a) => ({ url: siteUrl(`/author/${a.slug}`), lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
