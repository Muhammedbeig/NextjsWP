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
          <h1 className="text-3xl font-bold tracking-tight">
            {author.name}
            {author.credentials && <span className="text-xl font-normal text-slate-500">, {author.credentials}</span>}
          </h1>
          {author.jobTitle && <p className="text-lg text-slate-600">{author.jobTitle}</p>}
          {author.location && <p className="text-sm text-slate-500">{author.location}</p>}
          {expertise.length > 0 && (
            <ul aria-label="Expertise" className="flex flex-wrap gap-2">
              {expertise.map((e) => (
                <li key={e} className="rounded-full bg-slate-100 px-3 py-0.5 text-sm text-slate-700">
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
        author.shortBio && <p className="mt-8 text-lg text-slate-700">{author.shortBio}</p>
      )}

      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">Posts by {author.name}</h2>
        <PostList posts={written.posts} empty="No posts yet." />
        <Pagination page={written.page} pages={written.pages} base={`/author/${author.slug}`} />
      </section>

      {reviewed.posts.length > 0 && page === 1 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Reviewed by {author.name}</h2>
          <PostList posts={reviewed.posts} />
        </section>
      )}
    </main>
  );
}
