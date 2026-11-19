import type { Metadata } from "next";
import Link from "next/link";
import { statusBadge, ui } from "@/components/ui/styles";
import { requireRole } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { getSiteConfig } from "@/lib/settings";
import { STATUS_LABEL } from "@/posts/status";
import { NewPageForm, PageRowActions } from "./pages-ui";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesPage() {
  await requireRole("ADMIN", "EDITOR");
  const [pages, site] = await Promise.all([
    db.page.findMany({ orderBy: { updatedAt: "desc" }, select: { id: true, title: true, slug: true, status: true, updatedAt: true, draft: true } }),
    getSiteConfig(),
  ]);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={ui.h1}>Pages</h1>
          <p className={ui.muted}>Landing pages, menus and guides, built from sections. Click Edit to change any text, card, price or image on the page.</p>
        </div>
        <NewPageForm />
      </div>

      {pages.length === 0 ? (
        <p className={`${ui.card} text-sm text-slate-500`}>No pages yet. Create one above, or install a site package in Site tools.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2">Title</th>
                <th scope="col" className="px-4 py-2">Status</th>
                <th scope="col" className="px-4 py-2">Updated</th>
                <th scope="col" className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => {
                const isHome = site.homepage === p.slug;
                const url = isHome ? "/" : `/${p.slug}`;
                return (
                  <tr key={p.id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-3">
                      <Link href={`/admin/pages/${p.id}/edit`} className="font-medium hover:underline">
                        {p.title}
                      </Link>
                      {isHome && <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800">Homepage</span>}
                      <div className="text-xs text-slate-500">{url}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={statusBadge(p.status)}>{STATUS_LABEL[p.status]}</span>
                      {p.draft !== null && p.status === "PUBLISHED" && <div className="mt-1 text-xs text-amber-700">Unpublished changes</div>}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{p.updatedAt.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <PageRowActions id={p.id} title={p.title} url={url} published={p.status === "PUBLISHED"} isHome={isHome} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
