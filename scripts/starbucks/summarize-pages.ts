// Read-only summary of pages in the database: status, drafts, cards and photos per page.
// Usage: npx tsx scripts/starbucks/summarize-pages.ts
import "dotenv/config";
import { createPrismaClient } from "../../src/lib/db-client";

const db = createPrismaClient();
const pages = await db.page.findMany({ select: { slug: true, status: true, draft: true, blocks: true, updatedAt: true }, orderBy: { slug: "asc" } });
let cards = 0;
let withDraft = 0;
const zero: string[] = [];
for (const p of pages) {
  const blocks = ((p.draft as { blocks?: unknown[] } | null)?.blocks ?? (p.blocks as unknown[])) as { type: string; items?: unknown[] }[];
  if (p.draft) withDraft += 1;
  const n = blocks.filter((b) => b.type === "productGrid").reduce((s, b) => s + (b.items?.length ?? 0), 0);
  cards += n;
  if (n === 0) zero.push(p.slug);
}
console.log({ pages: pages.length, published: pages.filter((p) => p.status === "PUBLISHED").length, withDraft, cards, pagesWithoutCards: zero });
await db.$disconnect();
