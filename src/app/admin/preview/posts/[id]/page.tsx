import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getBylineSettings, getTheme } from "@/lib/settings";
import { ThemeStyle } from "@/site-parts/ThemeStyle";
import { canViewPost } from "@/posts/permissions";
import { postInclude } from "@/posts/queries";
import { PostView } from "@/posts/PostView";
import { isPostPublic, STATUS_LABEL } from "@/posts/status";

export const metadata: Metadata = { title: "Preview", robots: { index: false } };

// Drafts are shown here, behind the login, and never on public routes.
export default async function PreviewPostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const post = await db.post.findUnique({ where: { id: (await params).id }, include: postInclude });
  if (!post || !canViewPost(user, { createdById: post.createdById, status: post.status, authorIds: post.authors.map((a) => a.authorId) })) {
    notFound();
  }
  const [settings, theme] = await Promise.all([getBylineSettings(), getTheme()]);

  return (
    <div className="site min-h-screen">
      <ThemeStyle theme={theme} />
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-amber-100 px-4 py-2 text-sm text-amber-900">
        <span>
          Preview · {STATUS_LABEL[post.status]}
          {isPostPublic(post) && (
            <>
              {" · "}
              <Link href={`/blog/${post.slug}`} className="underline">
                View live
              </Link>
            </>
          )}
        </span>
        <Link href={`/admin/posts/${post.id}`} className="font-medium underline">
          Back to editor
        </Link>
      </div>
      <PostView post={post} settings={settings} />
    </div>
  );
}
