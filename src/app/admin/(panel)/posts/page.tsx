import type { Metadata } from "next";
import Link from "next/link";
import type { Status } from "@/generated/prisma/client";
import { statusBadge, ui } from "@/components/ui/styles";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { isStaff } from "@/posts/permissions";
import { effectiveStatus, STATUS_LABEL } from "@/posts/status";
import { createPost } from "./actions";

export const metadata: Metadata = { title: "Posts" };

const FILTERS: { label: string; status?: Status }[] = [
  { label: "All" },
  { label: "Drafts", status: "DRAFT" },
  { label: "In review", status: "REVIEW" },
  { label: "Scheduled", status: "SCHEDULED" },
  { label: "Published", status: "PUBLISHED" },
  { label: "Archived", status: "ARCHIVED" },
];

const date = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function PostsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireUser();
  const { status } = await searchParams;
  const filter = FILTERS.find((f) => f.status === status) ?? FILTERS[0];

  const posts = await db.post.findMany({
    where: {
      ...(filter.status ? { status: filter.status } : {}),
      ...(isStaff(user) ? {} : { OR: [{ createdById: user.id }, ...(user.authorId ? [{ authors: { some: { authorId: user.authorId } } }] : [])] }),
    },
    orderBy: { updatedAt: "desc" },
    take: 200,
    select: {
      id: true,
      title: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      authors: { orderBy: { order: "asc" }, select: { role: true, author: { select: { name: true } } } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h1 className={ui.h1}>Posts</h1>
        <form action={createPost}>
          <button type="submit" className={ui.primary}>
            New post
          </button>
        </form>
      </div>

      <nav aria-label="Filter posts" className="flex flex-wrap gap-1">
        {FILTERS.map((f) => (
          <Link
            key={f.label}
            href={f.status ? `/admin/posts?status=${f.status}` : "/admin/posts"}
            aria-current={f === filter ? "page" : undefined}
            className={`rounded-md px-3 py-1 text-sm ${f === filter ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {posts.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No posts here yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Title</th>
                <th className="px-4 py-2 font-medium">Authors</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => {
                const s = effectiveStatus(p);
                return (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/posts/${p.id}`} className="font-medium hover:underline">
                        {p.title || "(Untitled)"}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {p.authors.filter((a) => a.role === "AUTHOR" || a.role === "CO_AUTHOR").map((a) => a.author.name).join(", ") || "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={statusBadge(s)}>{STATUS_LABEL[s]}</span>
                      {s === "SCHEDULED" && p.publishedAt && <span className="ml-2 text-xs text-slate-500">{date(p.publishedAt)}</span>}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{date(p.updatedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
