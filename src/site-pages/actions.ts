"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getSiteConfig, saveSiteConfig } from "@/lib/settings";
import { uniqueSlug } from "@/lib/slug";
import { draftIssue, draftOf, pageDraftSchema, slugProblem, type PageDraft } from "./draft";

// Pages: Admins and Editors (SPEC.md §2). Every action checks the role itself.
const canEdit = () => requireRole("ADMIN", "EDITOR");

export type DraftResult = { ok: true; savedAt: string } | { ok: false; error: string; path?: string };
export type PageActionState = { error?: string; ok?: string } | undefined;

const asJson = (v: unknown) => v as Prisma.InputJsonValue;

async function slugTaken(slug: string, exceptId?: string) {
  const other = await db.page.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
  return !!other;
}

export async function createPageAction(_prev: PageActionState, formData: FormData): Promise<PageActionState> {
  await canEdit();
  const title = String(formData.get("title") ?? "").trim().slice(0, 255);
  if (!title) return { error: "Give the page a title" };
  const slug = await uniqueSlug(title, async (s) => !!slugProblem(s) || (await slugTaken(s)));
  const draft: PageDraft = { title, slug, blocks: [], seo: {} };
  const page = await db.page.create({ data: { title, slug, blocks: [], status: "DRAFT", draft: asJson(draft) }, select: { id: true } });
  redirect(`/admin/pages/${page.id}/edit`);
}

export async function saveDraftAction(id: string, input: unknown): Promise<DraftResult> {
  await canEdit();
  const parsed = pageDraftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, ...draftIssue(parsed.error) };
  const problem = slugProblem(parsed.data.slug);
  if (problem) return { ok: false, error: problem, path: "slug" };
  if (await slugTaken(parsed.data.slug, id)) return { ok: false, error: "Another page already uses this URL", path: "slug" };
  const updated = await db.page.updateMany({ where: { id }, data: { draft: asJson(parsed.data) } });
  if (!updated.count) return { ok: false, error: "This page no longer exists" };
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function publishPageAction(id: string): Promise<DraftResult> {
  await canEdit();
  const page = await db.page.findUnique({ where: { id } });
  if (!page) return { ok: false, error: "This page no longer exists" };
  const parsed = pageDraftSchema.safeParse(draftOf(page));
  if (!parsed.success) return { ok: false, ...draftIssue(parsed.error) };
  const d = parsed.data;
  if (slugProblem(d.slug) || (await slugTaken(d.slug, id))) return { ok: false, error: "Another page already uses this URL", path: "slug" };

  await db.page.update({
    where: { id },
    data: { title: d.title, slug: d.slug, blocks: asJson(d.blocks), seo: asJson(d.seo), status: "PUBLISHED", publishedAt: page.publishedAt ?? new Date(), draft: Prisma.DbNull },
  });
  // The homepage follows its page when the URL changes.
  const site = await getSiteConfig();
  if (site.homepage === page.slug && d.slug !== page.slug) await saveSiteConfig({ ...site, homepage: d.slug });
  revalidatePath("/", "layout");
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function discardDraftAction(id: string): Promise<DraftResult> {
  await canEdit();
  await db.page.updateMany({ where: { id }, data: { draft: Prisma.DbNull } });
  return { ok: true, savedAt: new Date().toISOString() };
}

async function rowAction(formData: FormData, run: (page: { id: string; slug: string; title: string; status: string }) => Promise<string>): Promise<PageActionState> {
  await canEdit();
  const page = await db.page.findUnique({ where: { id: String(formData.get("id") ?? "") }, select: { id: true, slug: true, title: true, status: true } });
  if (!page) return { error: "This page no longer exists" };
  const ok = await run(page);
  revalidatePath("/", "layout");
  revalidatePath("/admin/pages");
  return { ok };
}

export async function unpublishPageAction(_prev: PageActionState, formData: FormData) {
  return rowAction(formData, async (p) => {
    await db.page.update({ where: { id: p.id }, data: { status: "DRAFT" } });
    return `"${p.title}" is no longer public.`;
  });
}

export async function setHomepageAction(_prev: PageActionState, formData: FormData) {
  return rowAction(formData, async (p) => {
    if (p.status !== "PUBLISHED") return `Publish "${p.title}" first; the homepage must be public.`;
    await saveSiteConfig({ ...(await getSiteConfig()), homepage: p.slug });
    return `"${p.title}" is now the homepage.`;
  });
}

export async function duplicatePageAction(_prev: PageActionState, formData: FormData) {
  return rowAction(formData, async (p) => {
    const src = await db.page.findUniqueOrThrow({ where: { id: p.id } });
    const draft = draftOf(src);
    const slug = await uniqueSlug(`${draft.slug.replace(/\//g, "-")}-copy`, async (s) => await slugTaken(s));
    const copy: PageDraft = { ...draft, title: `${draft.title} (copy)`, slug };
    await db.page.create({ data: { title: copy.title, slug, blocks: asJson(copy.blocks), seo: asJson(copy.seo), status: "DRAFT", draft: asJson(copy) } });
    return `Duplicated as "${copy.title}" (draft).`;
  });
}

export async function deletePageAction(_prev: PageActionState, formData: FormData) {
  return rowAction(formData, async (p) => {
    await db.page.delete({ where: { id: p.id } });
    const site = await getSiteConfig();
    if (site.homepage === p.slug) await saveSiteConfig({ ...site, homepage: undefined });
    return `Deleted "${p.title}".`;
  });
}
