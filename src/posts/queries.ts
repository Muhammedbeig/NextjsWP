import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { WRITER_ROLES } from "@/authors/byline";
import { db } from "@/lib/db";
import { publicPostWhere } from "./status";

export const PAGE_SIZE = 10;

export const authorCardSelect = {
  id: true,
  slug: true,
  name: true,
  avatar: true,
  jobTitle: true,
  credentials: true,
  shortBio: true,
  socials: true,
  expertise: true,
} satisfies Prisma.AuthorSelect;

export type AuthorCard = Prisma.AuthorGetPayload<{ select: typeof authorCardSelect }>;

export const postInclude = {
  authors: { orderBy: { order: "asc" }, include: { author: { select: authorCardSelect } } },
  categories: { select: { name: true, slug: true }, orderBy: { name: "asc" } },
  tags: { select: { name: true, slug: true }, orderBy: { name: "asc" } },
} satisfies Prisma.PostInclude;

export type FullPost = Prisma.PostGetPayload<{ include: typeof postInclude }>;

export function getPublicPost(slug: string): Promise<FullPost | null> {
  return db.post.findFirst({ where: { slug, ...publicPostWhere() }, include: postInclude });
}

export const postListSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  publishedAt: true,
  authors: {
    where: { role: { in: WRITER_ROLES } },
    orderBy: { order: "asc" },
    select: { author: { select: { name: true, slug: true } } },
  },
} satisfies Prisma.PostSelect;

export type PostListItem = Prisma.PostGetPayload<{ select: typeof postListSelect }>;

export async function listPublicPosts(where: Prisma.PostWhereInput, page: number) {
  const filter = { AND: [publicPostWhere(), where] };
  const [posts, total] = await Promise.all([
    db.post.findMany({
      where: filter,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: postListSelect,
    }),
    db.post.count({ where: filter }),
  ]);
  return { posts, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function pageNumber(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
}
