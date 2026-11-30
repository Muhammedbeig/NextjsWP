import type { Metadata } from "next";
import { ui } from "@/components/ui/styles";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getSiteConfig } from "@/lib/settings";
import { listFolderPages } from "@/site-pages/import-page";
import { importJobState } from "@/site-pages/import-job";
import { ImportPanel } from "./import-panel";
import { NewPageForm, PagesTable } from "./pages-ui";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesPage() {
  await requireRole("ADMIN", "EDITOR");
  const [pages, site, folderPages] = await Promise.all([
    db.page.findMany({ orderBy: [{ status: "asc" }, { title: "asc" }], select: { id: true, title: true, slug: true, status: true, updatedAt: true, draft: true } }),
    getSiteConfig(),
    listFolderPages().catch(() => []),
  ]);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={ui.h1}>Pages</h1>
          <p className={ui.muted}>Landing pages, menus and guides, built from sections. Click Edit to change any text, card, price or image on the page.</p>
        </div>
        <NewPageForm />
      </div>

      <ImportPanel folderPages={folderPages} initialJob={importJobState()} />

      {pages.length === 0 ? (
        <p className={`${ui.card} text-sm text-slate-500`}>No pages yet. Create one above, import pages, or install a site package in Site tools.</p>
      ) : (
        <PagesTable
          rows={pages.map((p) => ({
            id: p.id,
            title: p.title,
            url: site.homepage === p.slug ? "/" : `/${p.slug}`,
            status: p.status,
            changed: p.draft !== null,
            isHome: site.homepage === p.slug,
            updated: p.updatedAt.toISOString(),
          }))}
        />
      )}
    </div>
  );
}
