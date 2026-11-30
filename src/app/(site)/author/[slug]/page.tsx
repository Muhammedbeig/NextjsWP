import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar } from "@/authors/Avatar";
import { REVIEW_ROLES, WRITER_ROLES } from "@/authors/byline";
import { parseExpertise } from "@/authors/profile";
import { SocialLinks } from "@/authors/SocialLinks";
import { personLd } from "@/authors/structured-data";
import { renderRichText } from "@/editor/render";
import { db } from "@/lib/db";
import { jsonLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/url";
import { listPublicPosts, pageNumber } from "@/posts/queries";
import { Pagination, PostList } from "@/posts/PostList";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

const loadAuthor = cache((slug: string) => db.author.findUnique({ where: { slug } }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await loadAuthor((await params).slug);
  if (!author) return {};
  return {
    title: author.name,
    description: author.shortBio ?? undefined,
    alternates: { canonical: siteUrl(`/author/${author.slug}`), types: { "application/rss+xml": siteUrl(`/author/${author.slug}/rss.xml`) } },
    openGraph: { type: "profile", title: author.name, ...(author.avatar ? { images: [author.avatar.startsWith("/") ? siteUrl(author.avatar) : author.avatar] } : {}) },
  };
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const author = await loadAuthor((await params).slug);
  if (!author) notFound();
  const page = pageNumber((await searchParams).page);
  const [written, reviewed] = await Promise.all([
    listPublicPosts({ authors: { some: { authorId: author.id, role: { in: WRITER_ROLES } } } }, page),
    listPublicPosts({ authors: { some: { authorId: author.id, role: { in: REVIEW_ROLES } } } }, 1),
  ]);
  const expertise = parseExpertise(author.expertise);
  const bio = author.bio ? renderRichText(author.bio).html : "";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", ...personLd(author, siteUrl) }) }}
      />
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar name={author.name} src={author.avatar} size={112} />
        <div className="space-y-2">
          <h1 className="t-h1">
            {author.name}
            {author.credentials && <span className="text-xl font-normal text-muted">, {author.credentials}</span>}
          </h1>
          {author.jobTitle && <p className="t-body text-muted">{author.jobTitle}</p>}
          {author.location && <p className="text-sm text-muted">{author.location}</p>}
          {expertise.length > 0 && (
            <ul aria-label="Expertise" className="flex flex-wrap gap-2">
              {expertise.map((e) => (
                <li key={e} className="rounded-full bg-fg/5 px-3 py-0.5 text-sm text-fg">
                  {e}
                </li>
              ))}
            </ul>
          )}
          <SocialLinks socials={author.socials} />
        </div>
      </header>

      {bio ? (
        <div className="rich-text mt-8" dangerouslySetInnerHTML={{ __html: bio }} />
      ) : (
        author.shortBio && <p className="mt-8 text-lg text-fg">{author.shortBio}</p>
      )}

      {written.posts.length > 0 ? (
        <section className="mt-12">
          <h2 className="t-h2">Posts by {author.name}</h2>
          <PostList posts={written.posts} empty="No posts yet." />
          <Pagination page={written.page} pages={written.pages} base={`/author/${author.slug}`} />
        </section>
      ) : (
        <section className="mt-12 rounded-2xl border border-line bg-card p-6">
          <h2 className="t-h2">Featured US Menu Guides</h2>
          <p className="mt-2 text-sm text-muted">
            Explore the core Starbucks US menu, nutrition, and pricing guides maintained under our{" "}
            <Link href="/editorial-policy" className="text-primary underline underline-offset-2">
              Editorial Policy
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/" className="rounded-full border border-line bg-surface-lowest px-4 py-1.5 text-sm font-medium text-primary hover:bg-surface-low">
              Full US Menu
            </Link>
            <Link href="/starbucks-drinks-menu" className="rounded-full border border-line bg-surface-lowest px-4 py-1.5 text-sm font-medium text-primary hover:bg-surface-low">
              Drinks Menu
            </Link>
            <Link href="/starbucks-food-menu" className="rounded-full border border-line bg-surface-lowest px-4 py-1.5 text-sm font-medium text-primary hover:bg-surface-low">
              Food Menu
            </Link>
            <Link href="/starbucks-sizes" className="rounded-full border border-line bg-surface-lowest px-4 py-1.5 text-sm font-medium text-primary hover:bg-surface-low">
              Cup Sizes & Prices
            </Link>
          </div>
        </section>
      )}

      {reviewed.posts.length > 0 && page === 1 && (
        <section className="mt-12">
          <h2 className="t-h2">Reviewed by {author.name}</h2>
          <PostList posts={reviewed.posts} />
        </section>
      )}
    </main>
  );
}
