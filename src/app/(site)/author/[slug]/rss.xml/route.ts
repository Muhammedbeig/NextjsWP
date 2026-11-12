import { WRITER_ROLES } from "@/authors/byline";
import { db } from "@/lib/db";
import { rssFeed } from "@/lib/rss";
import { siteUrl } from "@/lib/url";
import { publicPostWhere } from "@/posts/status";

export const revalidate = 300;

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const author = await db.author.findUnique({ where: { slug: (await params).slug }, select: { id: true, slug: true, name: true, shortBio: true } });
  if (!author) return new Response("Not found", { status: 404 });

  const posts = await db.post.findMany({
    where: { ...publicPostWhere(), authors: { some: { authorId: author.id, role: { in: WRITER_ROLES } } } },
    orderBy: { publishedAt: "desc" },
    take: 20,
    select: { slug: true, title: true, excerpt: true, publishedAt: true },
  });

  const xml = rssFeed({
    title: `Posts by ${author.name}`,
    link: siteUrl(`/author/${author.slug}`),
    self: siteUrl(`/author/${author.slug}/rss.xml`),
    description: author.shortBio ?? `Posts by ${author.name}`,
    items: posts.map((p) => ({
      title: p.title,
      link: siteUrl(`/blog/${p.slug}`),
      description: p.excerpt ?? "",
      pubDate: p.publishedAt ?? new Date(),
    })),
  });
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
