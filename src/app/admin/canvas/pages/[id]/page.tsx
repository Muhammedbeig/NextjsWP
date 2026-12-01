import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blockIcons } from "@/blocks/icons";
import { BlockList } from "@/blocks/BlockList";
import { CanvasBridge } from "@/builder/CanvasBridge";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getTheme } from "@/lib/settings";
import { usesBlurFill } from "@/theme/css";
import { draftOf } from "@/site-pages/draft";
import { SiteChrome } from "@/site-parts/SiteChrome";

export const metadata: Metadata = { title: "Canvas", robots: { index: false } };

// The visual editor's canvas: the page's draft with the real header and footer, plus edit markers.
// Behind the login (Admins and Editors); never cached.
export default async function CanvasPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("ADMIN", "EDITOR");
  const page = await db.page.findUnique({ where: { id: (await params).id } });
  if (!page) notFound();
  const draft = draftOf(page);
  const theme = await getTheme();

  return (
    <SiteChrome extraIcons={blockIcons(draft.blocks)}>
      {/* Keyed by the last save: text edited in place (contentEditable) is invisible to React, so after every save
          (undo, redo, sidebar edits) the blocks are rebuilt from the saved draft instead of reconciled. */}
      <main key={page.updatedAt.getTime()}>
        {draft.blocks.length === 0 ? (
          <div className="mx-auto max-w-xl px-4 py-24 text-center text-muted">
            <p className="t-h3 text-fg">This page is empty</p>
            <p className="mt-2">Use “Add section” in the outline on the left to add your first section.</p>
          </div>
        ) : (
          <BlockList blocks={draft.blocks} colors={theme.colors} blurFill={usesBlurFill(theme)} editing />
        )}
      </main>
      <CanvasBridge />
    </SiteChrome>
  );
}
