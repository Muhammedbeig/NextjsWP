import "server-only";
import { cache } from "react";
import { pageBlocksSchema, pageSeoSchema, type Block, type PageSeo } from "@/blocks/schema";
import { db } from "@/lib/db";
import { publicPostWhere } from "@/posts/status";

export type PublicPage = { id: string; title: string; slug: string; blocks: Block[]; seo: PageSeo; updatedAt: Date };

// Published pages only (same visibility rule as posts). Stored blocks are re-validated on read.
export const getPublishedPage = cache(async (slug: string): Promise<PublicPage | null> => {
  const page = await db.page.findFirst({ where: { slug, ...publicPostWhere() } });
  if (!page) return null;
  const blocks = pageBlocksSchema.safeParse(page.blocks);
  if (!blocks.success) {
    console.error(`Page "${slug}" has invalid blocks`, blocks.error.issues.slice(0, 3));
    return null;
  }
  const seo = pageSeoSchema.safeParse(page.seo ?? {});
  return { id: page.id, title: page.title, slug: page.slug, blocks: blocks.data, seo: seo.success ? seo.data : {}, updatedAt: page.updatedAt };
});
