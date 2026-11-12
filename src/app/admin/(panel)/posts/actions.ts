"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import type { AuthorRole, Prisma, Status } from "@/generated/prisma/client";
import { EMPTY_DOC } from "@/editor/extensions";
import { requireRole, requireUser, type CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { slugify, uniqueSlug } from "@/lib/slug";
import { canDeletePost, canEditPost, canPublish, type Actor, type PostAccess } from "@/posts/permissions";
import { postFormSchema, SAVE_INTENTS, type PostForm, type SaveIntent } from "@/posts/schema";
import { isPostPublic } from "@/posts/status";

export type SaveResult =
  | { ok: true; slug: string; status: Status; publishedAt: string | null; updatedAt: string }
  | { ok: false; error: string };

const LIVE: Status[] = ["PUBLISHED", "SCHEDULED"];

const actorOf = (user: CurrentUser): Actor => ({ id: user.id, role: user.role, authorId: user.authorId });

async function loadAccess(id: string): Promise<(PostAccess & { slug: string; publishedAt: Date | null }) | null> {
  const post = await db.post.findUnique({
    where: { id },
    select: { createdById: true, status: true, slug: true, publishedAt: true, authors: { select: { authorId: true } } },
  });
  return post && { ...post, authorIds: post.authors.map((a) => a.authorId) };
}

const isTaken = (exceptId?: string) => async (slug: string) =>
  !!(await db.post.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } }));

export async function createPost(): Promise<void> {
  const user = await requireUser();
  const post = await db.post.create({
    data: {
      title: "",
      slug: await uniqueSlug("untitled", isTaken()),
      content: EMPTY_DOC as Prisma.InputJsonValue,
      createdById: user.id,
      ...(user.authorId ? { authors: { create: [{ authorId: user.authorId, role: "AUTHOR", order: 0 }] } } : {}),
    },
    select: { id: true },
  });
  redirect(`/admin/posts/${post.id}`);
}

function nextStatus(intent: SaveIntent, current: Status, publishedAt: Date | null, now: Date): Status {
  const timed = (): Status => (publishedAt && publishedAt > now ? "SCHEDULED" : "PUBLISHED");
  switch (intent) {
    case "publish":
      return timed();
    case "review":
      return "REVIEW";
    case "draft":
      return "DRAFT";
    case "archive":
      return "ARCHIVED";
    default:
      // A live post whose date was moved keeps the right live status.
      return current === "PUBLISHED" || current === "SCHEDULED" ? timed() : current;
  }
}

export async function savePost(id: string, input: PostForm, intent: SaveIntent): Promise<SaveResult> {
  const user = await requireUser();
  const actor = actorOf(user);
  const post = await loadAccess(id);
  if (!post || !canEditPost(actor, post)) return { ok: false, error: "You can't edit this post." };
  if (!SAVE_INTENTS.includes(intent)) return { ok: false, error: "Unknown action." };
  if ((intent === "publish" || intent === "archive") && !canPublish(actor)) {
    return { ok: false, error: "Only editors and admins can publish." };
  }

  const parsed = postFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Some fields are invalid." };
  const form = parsed.data;
  if (intent === "publish" && !form.title) return { ok: false, error: "Add a title before publishing." };

  const now = new Date();
  const publishedAt =
    intent === "publish" ? (form.publishedAt ? new Date(form.publishedAt) : (post.publishedAt ?? now))
    : form.publishedAt ? new Date(form.publishedAt)
    : post.publishedAt;
  const status = nextStatus(intent, post.status, publishedAt, now);
  const slug = await uniqueSlug(slugify(form.slug) || slugify(form.title) || "untitled", isTaken(id));

  // Only existing authors and categories; each author+role once.
  const authorIds = new Set((await db.author.findMany({ where: { id: { in: form.authors.map((a) => a.authorId) } }, select: { id: true } })).map((a) => a.id));
  const seen = new Set<string>();
  const authors = form.authors.filter((a) => authorIds.has(a.authorId) && !seen.has(`${a.authorId}:${a.role}`) && seen.add(`${a.authorId}:${a.role}`));
  const categories = await db.category.findMany({ where: { id: { in: form.categoryIds } }, select: { id: true } });
  const tagNames = [...new Map(form.tags.map((t) => [slugify(t), t] as const)).entries()].filter(([s]) => s);

  const saved = await db.$transaction(async (tx) => {
    const tags = await Promise.all(
      tagNames.map(([tagSlug, name]) =>
        tx.tag.upsert({ where: { slug: tagSlug }, update: {}, create: { slug: tagSlug, name }, select: { id: true } }),
      ),
    );
    await tx.postAuthor.deleteMany({ where: { postId: id } });
    return tx.post.update({
      where: { id },
      data: {
        title: form.title,
        slug,
        excerpt: form.excerpt || null,
        content: form.content as Prisma.InputJsonValue,
        coverImage: form.coverImage || null,
        status,
        publishedAt,
        scheduledFor: status === "SCHEDULED" ? publishedAt : null,
        lastReviewedAt: form.lastReviewedAt ? new Date(form.lastReviewedAt) : null,
        showUpdatedAt: form.showUpdatedAt,
        showToc: form.showToc,
        seo: form.seo,
        authors: { create: authors.map((a, order) => ({ authorId: a.authorId, role: a.role as AuthorRole, order })) },
        categories: { set: categories },
        tags: { set: tags },
      },
      select: { slug: true, status: true, publishedAt: true, updatedAt: true },
    });
  });

  if (isPostPublic(post, now) || LIVE.includes(saved.status)) revalidatePath("/", "layout");

  return {
    ok: true,
    slug: saved.slug,
    status: saved.status,
    publishedAt: saved.publishedAt?.toISOString() ?? null,
    updatedAt: saved.updatedAt.toISOString(),
  };
}

export async function deletePost(id: string): Promise<void> {
  const user = await requireUser();
  const post = await loadAccess(id);
  if (!post) notFound();
  if (!canDeletePost(actorOf(user), post)) redirect(`/admin/posts/${id}`);
  await db.post.delete({ where: { id } });
  if (isPostPublic(post)) revalidatePath("/", "layout");
  redirect("/admin/posts");
}

export async function createCategory(name: string): Promise<{ id: string; name: string } | { error: string }> {
  await requireRole("ADMIN", "EDITOR");
  const clean = name.trim().slice(0, 60);
  const slug = slugify(clean);
  if (!slug) return { error: "Enter a category name." };
  return db.category.upsert({ where: { slug }, update: {}, create: { name: clean, slug }, select: { id: true, name: true } });
}
