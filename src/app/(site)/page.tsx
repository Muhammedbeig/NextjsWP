import type { Metadata } from "next";
import Link from "next/link";
import { getSiteConfig, getTheme } from "@/lib/settings";
import { usesBlurFill } from "@/theme/css";
import { listPublicPosts } from "@/posts/queries";
import { PostList } from "@/posts/PostList";
import { getPublishedPage } from "@/site-pages/queries";
import { siteUrl } from "@/lib/url";
import { siteGraph } from "@/seo/graph";
import { JsonLd, pageMetadata, PageView } from "@/site-pages/PageView";

async function homepage() {
  const site = await getSiteConfig();
  return site.homepage ? getPublishedPage(site.homepage) : null;
}

// Cached; every admin save clears the cache (revalidatePath), and it refreshes itself at most every 5 minutes.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await homepage();
  return page ? pageMetadata(page, "/") : {};
}

// The page chosen in Setting["site"].homepage, or the latest posts when none is set.
export default async function HomePage() {
  const page = await homepage();
  const site = await getSiteConfig();
  if (page) {
    const theme = await getTheme();
    return <PageView page={page} colors={theme.colors} blurFill={usesBlurFill(theme)} site={site} isHome />;
  }

  const { posts, pages } = await listPublicPosts({}, 1);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd data={siteGraph(site, siteUrl)} />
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
