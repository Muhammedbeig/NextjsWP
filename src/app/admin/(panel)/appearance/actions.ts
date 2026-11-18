"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { saveSiteConfig, saveTheme } from "@/lib/settings";
import { menuIdSchema, menuItemsSchema, type MenuItem } from "@/site-parts/menus";
import { siteSchema, type SiteConfigInput } from "@/site-parts/schema";
import { themeSchema, type ThemeInput } from "@/theme/schema";

export type Result = { ok: true } | { ok: false; error: string };

function firstIssue(error: { issues: { path: PropertyKey[]; message: string }[] }): string {
  const issue = error.issues[0];
  if (!issue) return "Some values are invalid.";
  const where = issue.path.filter((p) => typeof p !== "symbol").join(" › ");
  return where ? `${where}: ${issue.message}` : issue.message;
}

// Admin only (SPEC.md §2). Saving revalidates every public page (§7.4).
export async function saveThemeAction(input: ThemeInput): Promise<Result> {
  await requireRole("ADMIN");
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  await saveTheme(parsed.data);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveSiteAction(input: SiteConfigInput): Promise<Result> {
  await requireRole("ADMIN");
  const parsed = siteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  await saveSiteConfig(parsed.data);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveMenuAction(id: string, name: string, items: MenuItem[]): Promise<Result> {
  await requireRole("ADMIN");
  const idOk = menuIdSchema.safeParse(id);
  if (!idOk.success) return { ok: false, error: "Menu IDs use lowercase letters, numbers and dashes." };
  const cleanName = name.trim().slice(0, 80) || id;
  const parsed = menuItemsSchema.safeParse(items);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const json = parsed.data as Prisma.InputJsonValue;
  await db.menu.upsert({ where: { id }, update: { name: cleanName, items: json }, create: { id, name: cleanName, items: json } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteMenuAction(id: string): Promise<Result> {
  await requireRole("ADMIN");
  await db.menu.deleteMany({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}
