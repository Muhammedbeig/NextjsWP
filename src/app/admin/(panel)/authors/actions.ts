"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authorFormSchema, type AuthorForm } from "@/authors/schema";
import type { Prisma } from "@/generated/prisma/client";
import { requireRole, requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { slugify, uniqueSlug } from "@/lib/slug";
import { canEditAuthor, canManageAuthors } from "@/posts/permissions";

export type AuthorResult = { ok: true; id: string; slug: string } | { ok: false; error: string };

const isTaken = (exceptId?: string) => async (slug: string) =>
  !!(await db.author.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } }));

// id null = create. Only admins link profiles to users; others keep the current link.
export async function saveAuthor(id: string | null, input: AuthorForm): Promise<AuthorResult> {
  const user = await requireUser();
  if (id ? !canEditAuthor(user, id) : !canManageAuthors(user)) return { ok: false, error: "You can't edit this author." };

  const parsed = authorFormSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path.at(-1);
    return { ok: false, error: issue ? `${typeof field === "string" ? `${field}: ` : ""}${issue.message}` : "Some fields are invalid." };
  }
  const form = parsed.data;

  let userId: string | null | undefined;
  if (user.role === "ADMIN") {
    userId = form.userId || null;
    if (userId) {
      const linked = await db.author.findFirst({ where: { userId, ...(id ? { NOT: { id } } : {}) }, select: { name: true } });
      if (linked) return { ok: false, error: `That user is already linked to ${linked.name}.` };
      if (!(await db.user.findUnique({ where: { id: userId }, select: { id: true } }))) return { ok: false, error: "That user no longer exists." };
    }
  }

  const slug = await uniqueSlug(slugify(form.slug) || slugify(form.name), isTaken(id ?? undefined));
  const data = {
    name: form.name,
    slug,
    avatar: form.avatar || null,
    jobTitle: form.jobTitle || null,
    credentials: form.credentials || null,
    shortBio: form.shortBio || null,
    bio: (form.bio ?? undefined) as Prisma.InputJsonValue | undefined,
    expertise: form.expertise,
    location: form.location || null,
    socials: form.socials as Prisma.InputJsonValue,
    ...(userId !== undefined ? { userId } : {}),
  };

  const saved = id
    ? await db.author.update({ where: { id }, data, select: { id: true, slug: true } })
    : await db.author.create({ data, select: { id: true, slug: true } });

  revalidatePath("/", "layout");
  return { ok: true, ...saved };
}

export async function deleteAuthor(id: string): Promise<{ error: string } | void> {
  await requireRole("ADMIN", "EDITOR");
  const bylines = await db.postAuthor.count({ where: { authorId: id } });
  if (bylines > 0) return { error: `Remove this author from ${bylines} post byline${bylines === 1 ? "" : "s"} first.` };
  await db.author.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/authors");
}
