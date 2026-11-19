import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageEditor } from "@/builder/PageEditor";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getSiteConfig, getTheme } from "@/lib/settings";
import { draftOf } from "@/site-pages/draft";

export const metadata: Metadata = { title: "Edit page", robots: { index: false } };

// Full-screen visual editor (outside the admin sidebar). Admins and Editors.
export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("ADMIN", "EDITOR");
  const page = await db.page.findUnique({ where: { id: (await params).id } });
  if (!page) notFound();
  const [site, theme] = await Promise.all([getSiteConfig(), getTheme()]);
  return (
    <PageEditor
      id={page.id}
      initial={draftOf(page)}
      published={page.status === "PUBLISHED"}
      hasDraft={page.draft !== null}
      liveUrl={site.homepage === page.slug ? "/" : `/${page.slug}`}
      colors={theme.colors}
      isAdmin={user.role === "ADMIN"}
    />
  );
}
