import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { parseExpertise, parseSocials } from "@/authors/profile";
import type { AuthorForm } from "@/authors/schema";
import { ui } from "@/components/ui/styles";
import { asDoc } from "@/editor/extensions";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { canEditAuthor, canManageAuthors } from "@/posts/permissions";
import { AuthorFormView } from "../author-form";

export const metadata: Metadata = { title: "Author" };

const EMPTY: AuthorForm = {
  name: "",
  slug: "",
  avatar: "",
  jobTitle: "",
  credentials: "",
  shortBio: "",
  bio: null,
  expertise: [],
  location: "",
  socials: {},
  userId: null,
};

// Also serves /admin/authors/new (id "new").
export default async function AuthorEditPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const isNew = id === "new";
  if (isNew ? !canManageAuthors(user) : !canEditAuthor(user, id)) redirect("/admin/authors");

  const author = isNew ? null : await db.author.findUnique({ where: { id } });
  if (!isNew && !author) notFound();

  const initial: AuthorForm = author
    ? {
        name: author.name,
        slug: author.slug,
        avatar: author.avatar ?? "",
        jobTitle: author.jobTitle ?? "",
        credentials: author.credentials ?? "",
        shortBio: author.shortBio ?? "",
        bio: author.bio ? asDoc(author.bio) : null,
        expertise: parseExpertise(author.expertise),
        location: author.location ?? "",
        socials: parseSocials(author.socials),
        userId: author.userId,
      }
    : EMPTY;

  const users =
    user.role === "ADMIN" ? await db.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Link href="/admin/authors" className="text-sm text-slate-600 hover:underline">
          ← Authors
        </Link>
        <h1 className={ui.h1}>{author ? author.name : "New author"}</h1>
      </div>
      <AuthorFormView id={author?.id ?? null} initial={initial} users={users} canDelete={canManageAuthors(user)} />
    </div>
  );
}
