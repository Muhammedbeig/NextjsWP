import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getSiteConfig, getTheme } from "@/lib/settings";
import { listPublicPosts } from "@/posts/queries";
import { PostList } from "@/posts/PostList";
import { getPublishedPage } from "@/site-pages/queries";
import { pageMetadata, PageView } from "@/site-pages/PageView";

async function homepage() {
  const site = await getSiteConfig();
  return site.homepage ? getPublishedPage(site.homepage) : null;
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const page = await homepage();
  return page ? pageMetadata(page, "/") : {};
}

// The page chosen in Setting["site"].homepage, or the latest posts when none is set.
export default async function HomePage() {
  await connection();
  const page = await homepage();
  if (page) return <PageView page={page} colors={(await getTheme()).colors} />;

  const { posts, pages } = await listPublicPosts({}, 1);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="t-h1">Latest posts</h1>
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
