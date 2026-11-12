import Link from "next/link";
import { connection } from "next/server";
import { listPublicPosts } from "@/posts/queries";
import { PostList } from "@/posts/PostList";

// Latest posts until a homepage can be chosen in settings (M4).
export default async function HomePage() {
  await connection();
  const { posts, pages } = await listPublicPosts({}, 1);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Latest posts</h1>
      <PostList posts={posts} empty="Nothing published yet." />
      {pages > 1 && (
        <p className="pt-4 text-sm">
          <Link href="/blog?page=2" className="font-medium hover:underline">
            Older posts →
          </Link>
        </p>
      )}
    </main>
  );
}
