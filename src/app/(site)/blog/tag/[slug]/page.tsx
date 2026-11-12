import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { listPublicPosts, pageNumber } from "@/posts/queries";
import { Pagination, PostList } from "@/posts/PostList";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = await db.tag.findUnique({ where: { slug: (await params).slug } });
  return tag ? { title: `#${tag.name}` } : {};
}

export default async function TagPage({ params, searchParams }: Props) {
  const tag = await db.tag.findUnique({ where: { slug: (await params).slug } });
  if (!tag) notFound();
  const { posts, page, pages } = await listPublicPosts({ tags: { some: { id: tag.id } } }, pageNumber((await searchParams).page));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Tag</p>
      <h1 className="text-3xl font-bold tracking-tight">#{tag.name}</h1>
      <PostList posts={posts} empty="No posts with this tag yet." />
      <Pagination page={page} pages={pages} base={`/blog/tag/${tag.slug}`} />
    </main>
  );
}
