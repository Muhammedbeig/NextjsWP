import Link from "next/link";
import { joinNames } from "@/authors/byline";
import { formatDate } from "@/lib/dates";
import type { PostListItem } from "./queries";

export function PostList({ posts, empty = "No posts yet." }: { posts: PostListItem[]; empty?: string }) {
  if (posts.length === 0) return <p className="py-10 text-center text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {posts.map((post) => (
        <li key={post.id} className="flex gap-5 py-6">
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="t-h4">
              <Link href={`/blog/${post.slug}`} className="hover:underline">
                {post.title || "Untitled"}
              </Link>
            </h2>
            {post.excerpt && <p className="line-clamp-3 text-muted">{post.excerpt}</p>}
            <p className="text-sm text-muted">
              {post.authors.length > 0 && <>By {joinNames(post.authors.map((a) => a.author.name))} · </>}
              {post.publishedAt && <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>}
            </p>
          </div>
          {post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded cover image
            <img src={post.coverImage} alt={post.title || "Article thumbnail"} width={160} height={112} loading="lazy" decoding="async" className="hidden h-28 w-40 shrink-0 rounded-lg object-cover sm:block" />
          )}
        </li>
      ))}
    </ul>
  );
}

export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const join = base.includes("?") ? "&" : "?";
  const href = (p: number) => (p === 1 ? base : `${base}${join}page=${p}`);
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between pt-6 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="font-medium hover:underline">← Newer</Link> : <span />}
      <span className="text-muted">
        Page {page} of {pages}
      </span>
      {page < pages ? <Link href={href(page + 1)} className="font-medium hover:underline">Older →</Link> : <span />}
    </nav>
  );
}
