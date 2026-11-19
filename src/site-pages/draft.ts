import { z } from "zod";
import { pageBlocksSchema, pageSeoSchema } from "@/blocks/schema";

// The visual editor's working copy of a page (Page.draft). Validated on every autosave and again on publish.
export const PAGE_SLUG = /^[a-z0-9][a-z0-9-]{0,98}(\/[a-z0-9][a-z0-9-]{0,98}){0,3}$/;

export const pageDraftSchema = z.strictObject({
  title: z.string().trim().min(1, "Give the page a title").max(255),
  slug: z.string().trim().regex(PAGE_SLUG, "URLs use lowercase letters, numbers and dashes (up to 4 levels with /)"),
  blocks: pageBlocksSchema,
  seo: pageSeoSchema,
});
export type PageDraft = z.infer<typeof pageDraftSchema>;
export type PageDraftInput = z.input<typeof pageDraftSchema>;

// Reserved first segments: routes the app already uses.
const RESERVED = new Set(["admin", "api", "blog", "author", "authors", "search", "setup", "uploads", "_next", "sitemap.xml", "robots.txt"]);

export function slugProblem(slug: string): string | null {
  const first = slug.split("/")[0]!;
  return RESERVED.has(first) ? `"/${first}" is used by the site itself; choose another URL` : null;
}

// The page as the editor sees it: the draft if there is one, else the live version.
export function draftOf(page: { title: string; slug: string; blocks: unknown; seo: unknown; draft: unknown }): PageDraft {
  const draft = pageDraftSchema.safeParse(page.draft);
  if (draft.success) return draft.data;
  return {
    title: page.title,
    slug: page.slug,
    blocks: pageBlocksSchema.safeParse(page.blocks).data ?? [],
    seo: pageSeoSchema.safeParse(page.seo ?? {}).data ?? {},
  };
}

export function draftIssue(error: z.ZodError): { error: string; path: string } {
  const i = error.issues[0];
  return { error: i?.message ?? "Check the page", path: (i?.path ?? []).map(String).join(".") };
}
