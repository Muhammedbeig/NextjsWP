import type { Metadata } from "next";
import { listPublicPosts, pageNumber } from "@/posts/queries";
import { Pagination, PostList } from "@/posts/PostList";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { posts, page, pages } = await listPublicPosts({}, pageNumber((await searchParams).page));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Blog</h1>
      <PostList posts={posts} />
      <Pagination page={page} pages={pages} base="/blog" />
    </main>
  );
}
