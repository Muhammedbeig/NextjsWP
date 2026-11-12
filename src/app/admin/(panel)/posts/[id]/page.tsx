import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ui } from "@/components/ui/styles";
import { asDoc } from "@/editor/extensions";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { canDeletePost, canEditPost, canPublish, canViewPost, isStaff } from "@/posts/permissions";
import { parseSeo, type PostForm } from "@/posts/schema";
import { PostEditor } from "./post-editor";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const post = await db.post.findUnique({
    where: { id },
    include: {
      authors: { orderBy: { order: "asc" } },
      categories: { select: { id: true } },
      tags: { select: { name: true } },
    },
  });
  if (!post) notFound();
  const access = { createdById: post.createdById, status: post.status, authorIds: post.authors.map((a) => a.authorId) };
  if (!canViewPost(user, access)) notFound();

  if (!canEditPost(user, access)) {
    return (
      <div className={`mx-auto max-w-2xl ${ui.card}`}>
        <h1 className="text-lg font-semibold">{post.title || "(Untitled)"}</h1>
        <p className="mt-2 text-slate-600">This post is live. Only editors and admins can change published or scheduled posts.</p>
        <div className="mt-4 flex gap-2">
          <Link href={`/admin/preview/posts/${post.id}`} className={ui.button}>
            View post
          </Link>
          <Link href="/admin/posts" className={ui.button}>
            Back to posts
          </Link>
        </div>
      </div>
    );
  }

  const [authors, categories] = await Promise.all([
    db.author.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, jobTitle: true } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const initial: PostForm = {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt ?? "",
    content: asDoc(post.content),
    coverImage: post.coverImage ?? "",
    publishedAt: post.publishedAt?.toISOString() ?? null,
    lastReviewedAt: post.lastReviewedAt?.toISOString() ?? null,
    showUpdatedAt: post.showUpdatedAt,
    showToc: post.showToc,
    authors: post.authors.map((a) => ({ authorId: a.authorId, role: a.role })),
    categoryIds: post.categories.map((c) => c.id),
    tags: post.tags.map((t) => t.name),
    seo: parseSeo(post.seo),
  };

  return (
    <PostEditor
      id={post.id}
      initial={initial}
      initialMeta={{ status: post.status, publishedAt: initial.publishedAt, updatedAt: post.updatedAt.toISOString() }}
      autoSlug={!post.publishedAt && post.slug.startsWith("untitled")}
      authors={authors}
      categories={categories}
      can={{ publish: canPublish(user), delete: canDeletePost(user, access), createCategory: isStaff(user) }}
    />
  );
}
