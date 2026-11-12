import type { Role, Status } from "@/generated/prisma/client";

// Pure permission rules (SPEC.md §2). Server actions load the data and call these.

export type Actor = { id: string; role: Role; authorId: string | null };
export type PostAccess = { createdById: string; status: Status; authorIds: string[] };

const LIVE: Status[] = ["PUBLISHED", "SCHEDULED"];

export const isStaff = (actor: Actor) => actor.role === "ADMIN" || actor.role === "EDITOR";

export function ownsPost(actor: Actor, post: PostAccess): boolean {
  return post.createdById === actor.id || (!!actor.authorId && post.authorIds.includes(actor.authorId));
}

export function canViewPost(actor: Actor, post: PostAccess): boolean {
  return isStaff(actor) || ownsPost(actor, post);
}

// Authors can't change live posts: that would publish without review.
export function canEditPost(actor: Actor, post: PostAccess): boolean {
  return isStaff(actor) || (ownsPost(actor, post) && !LIVE.includes(post.status));
}

export function canDeletePost(actor: Actor, post: PostAccess): boolean {
  return isStaff(actor) || (ownsPost(actor, post) && post.status === "DRAFT");
}

export function canPublish(actor: Actor): boolean {
  return isStaff(actor);
}

export function canEditAuthor(actor: Actor, authorId: string): boolean {
  return isStaff(actor) || actor.authorId === authorId;
}

export function canManageAuthors(actor: Actor): boolean {
  return isStaff(actor);
}
