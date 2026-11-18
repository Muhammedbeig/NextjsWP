import type { Metadata } from "next";
import { listPublicPosts, pageNumber } from "@/posts/queries";
import { Pagination, PostList } from "@/posts/PostList";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

// Posts by title and excerpt. Full site search (pages, collections) arrives in M7.
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const params = await searchParams;
  const q = (typeof params.q === "string" ? params.q : "").trim().slice(0, 100);
  const result = q
    ? await listPublicPosts({ OR: [{ title: { contains: q } }, { excerpt: { contains: q } }] }, pageNumber(params.page))
    : null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="t-h1">Search</h1>
      <form action="/search" role="search" className="mt-6 flex gap-2">
        <label htmlFor="search-page-q" className="sr-only">
          Search
        </label>
        <input
          id="search-page-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search posts"
          className="h-11 flex-1 rounded-full border border-line bg-card px-4 text-fg outline-none focus:border-accent"
        />
        <button type="submit" className="h-11 rounded-(--button-radius) bg-accent px-5 font-semibold text-on-accent">
          Search
        </button>
      </form>
      {result && (
        <>
          <p className="mt-6 text-sm text-muted">Results for “{q}”</p>
          <PostList posts={result.posts} empty="Nothing matched. Try other words." />
          <Pagination page={result.page} pages={result.pages} base={`/search?q=${encodeURIComponent(q)}`} />
        </>
      )}
    </main>
  );
}
