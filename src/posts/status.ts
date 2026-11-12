import type { Status } from "@/generated/prisma/client";

// Scheduled posts go live once publishedAt passes; no cron needed (public pages revalidate).
export const PUBLIC_STATUSES: Status[] = ["PUBLISHED", "SCHEDULED"];

export function publicPostWhere(now = new Date()) {
  return { status: { in: PUBLIC_STATUSES }, publishedAt: { lte: now } };
}

export function isPostPublic(post: { status: Status; publishedAt: Date | null }, now = new Date()): boolean {
  return PUBLIC_STATUSES.includes(post.status) && !!post.publishedAt && post.publishedAt <= now;
}

export function effectiveStatus(post: { status: Status; publishedAt: Date | null }, now = new Date()): Status {
  return post.status === "SCHEDULED" && isPostPublic(post, now) ? "PUBLISHED" : post.status;
}

export const STATUS_LABEL: Record<Status, string> = {
  DRAFT: "Draft",
  REVIEW: "In review",
  SCHEDULED: "Scheduled",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};
