import type { MetadataRoute } from "next";
import { pageSeoSchema } from "@/blocks/schema";
import { db } from "@/lib/db";
import { getSiteConfig } from "@/lib/settings";
import { siteUrl } from "@/lib/url";
import { publicPostWhere } from "@/posts/status";
import { parseSeo } from "@/posts/schema";

// /sitemap.xml: every public URL, rendered on demand so live SITE_URL and newly installed/published pages always appear immediately.
export const dynamic = "force-dynamic";

function collectImages(blocks: unknown, ogImage?: string): string[] {
  const urls = new Set<string>();
  const add = (src: unknown) => {
    if (typeof src !== "string") return;
    if (src.startsWith("/") && !src.startsWith("//")) urls.add(siteUrl(src));
    else if (src.startsWith("https://")) urls.add(src);
  };
  add(ogImage);
  const walk = (v: unknown) => {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v)) {
      v.forEach(walk);
      return;
    }
    const obj = v as Record<string, unknown>;
    if (obj.image && typeof obj.image === "object") add((obj.image as Record<string, unknown>).src);
    Object.values(obj).forEach(walk);
  };
  walk(blocks);
  return [...urls];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [site, pages, posts, categories, tags, authors] = await Promise.all([
    getSiteConfig(),
    db.page.findMany({ where: publicPostWhere(now), select: { slug: true, seo: true, blocks: true, updatedAt: true } }),
    db.post.findMany({ where: publicPostWhere(now), select: { slug: true, seo: true, coverImage: true, updatedAt: true }, orderBy: { publishedAt: "desc" } }),
    db.category.findMany({ where: { posts: { some: publicPostWhere(now) } }, select: { slug: true } }),
    db.tag.findMany({ where: { posts: { some: publicPostWhere(now) } }, select: { slug: true } }),
    db.author.findMany({ select: { slug: true, updatedAt: true } }),
  ]);

  const indexed = (seo: unknown) => !pageSeoSchema.safeParse(seo ?? {}).data?.noindex;
  const pageImages = (blocks: unknown, seo: unknown) => {
    const imgs = collectImages(blocks, pageSeoSchema.safeParse(seo ?? {}).data?.ogImage);
    return imgs.length ? imgs : undefined;
  };
  const home = pages.find((p) => p.slug === site.homepage);
  const latestPost = posts[0]?.updatedAt;

  return [
    { url: siteUrl("/"), lastModified: home?.updatedAt ?? latestPost, changeFrequency: "daily", priority: 1, ...(home ? { images: pageImages(home.blocks, home.seo) } : {}) },
    ...pages
      .filter((p) => p.slug !== site.homepage && indexed(p.seo))
      .map((p) => ({ url: siteUrl(`/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8, images: pageImages(p.blocks, p.seo) })),
    ...(posts.length ? [{ url: siteUrl("/blog"), lastModified: latestPost, changeFrequency: "daily" as const, priority: 0.6 }] : []),
    ...posts
      .filter((p) => !parseSeo(p.seo).noindex)
      .map((p) => {
        const imgs = p.coverImage ? collectImages(null, p.coverImage) : [];
        return { url: siteUrl(`/blog/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.7, ...(imgs.length ? { images: imgs } : {}) };
      }),
    ...categories.map((c) => ({ url: siteUrl(`/blog/category/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...tags.map((t) => ({ url: siteUrl(`/blog/tag/${t.slug}`), changeFrequency: "weekly" as const, priority: 0.3 })),
    ...(authors.length ? [{ url: siteUrl("/authors"), changeFrequency: "monthly" as const, priority: 0.3 }] : []),
    ...authors.map((a) => ({ url: siteUrl(`/author/${a.slug}`), lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
