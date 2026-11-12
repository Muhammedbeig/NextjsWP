import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getSession } from "./session";

export type CurrentUser = { id: string; email: string; name: string; role: Role; authorId: string | null };

// The session's user, loaded from the database (so deleted users and role changes take effect at once).
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.sub },
    select: { id: true, email: true, name: true, role: true, author: { select: { id: true } } },
  });
  if (!user) return null;
  const { author, ...rest } = user;
  return { ...rest, authorId: author?.id ?? null };
});

// Every admin page and every mutating server action calls requireUser or requireRole.
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/admin");
  return user;
}
