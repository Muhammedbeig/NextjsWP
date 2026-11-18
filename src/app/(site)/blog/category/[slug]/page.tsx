import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { listPublicPosts, pageNumber } from "@/posts/queries";
import { Pagination, PostList } from "@/posts/PostList";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await db.category.findUnique({ where: { slug: (await params).slug } });
  return category ? { title: category.name } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await db.category.findUnique({ where: { slug: (await params).slug } });
  if (!category) notFound();
  const { posts, page, pages } = await listPublicPosts({ categories: { some: { id: category.id } } }, pageNumber((await searchParams).page));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-muted">Category</p>
      <h1 className="t-h1">{category.name}</h1>
      <PostList posts={posts} empty="No posts in this category yet." />
      <Pagination page={page} pages={pages} base={`/blog/category/${category.slug}`} />
    </main>
  );
}
