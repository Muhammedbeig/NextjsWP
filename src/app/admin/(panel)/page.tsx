import type { Metadata } from "next";
import Link from "next/link";
import { statusBadge, ui } from "@/components/ui/styles";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/dates";
import { isStaff } from "@/posts/permissions";
import { STATUS_LABEL } from "@/posts/status";
import { createPost } from "./posts/actions";

export const metadata: Metadata = { title: "Dashboard" };

const NEXT_UP = [
  "Theme colors, fonts and a header & footer builder with live preview",
  "A visual page builder with nested, responsive blocks",
  "Collections with search, filters and sorting, no code",
  "JSON templates: import and export pages or whole sites",
];

export default async function DashboardPage() {
  const user = await requireUser();
  const mine = isStaff(user) ? {} : { OR: [{ createdById: user.id }, ...(user.authorId ? [{ authors: { some: { authorId: user.authorId } } }] : [])] };
  const select = { id: true, title: true, status: true, updatedAt: true, publishedAt: true } as const;
  const [drafts, scheduled] = await Promise.all([
    db.post.findMany({ where: { ...mine, status: { in: ["DRAFT", "REVIEW"] } }, orderBy: { updatedAt: "desc" }, take: 5, select }),
    db.post.findMany({ where: { ...mine, status: "SCHEDULED", publishedAt: { gt: new Date() } }, orderBy: { publishedAt: "asc" }, take: 5, select }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className={`${ui.card} flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h1 className={ui.h1}>Welcome, {user.name}</h1>
          <p className={ui.muted}>Write, review and publish from here.</p>
        </div>
        <form action={createPost}>
          <button type="submit" className={ui.primary}>
            New post
          </button>
        </form>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className={ui.card}>
          <h2 className="mb-3 font-semibold">Drafts & in review</h2>
          {drafts.length === 0 ? (
            <p className={ui.muted}>No drafts.</p>
          ) : (
            <ul className="space-y-2">
              {drafts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/admin/posts/${p.id}`} className="truncate font-medium hover:underline">
                    {p.title || "(Untitled)"}
                  </Link>
                  <span className={statusBadge(p.status)}>{STATUS_LABEL[p.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={ui.card}>
          <h2 className="mb-3 font-semibold">Scheduled</h2>
          {scheduled.length === 0 ? (
            <p className={ui.muted}>Nothing scheduled.</p>
          ) : (
            <ul className="space-y-2">
              {scheduled.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/admin/posts/${p.id}`} className="truncate font-medium hover:underline">
                    {p.title || "(Untitled)"}
                  </Link>
                  <span className="shrink-0 text-slate-500">{p.publishedAt && formatDate(p.publishedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={ui.card}>
        <h2 className="mb-3 font-semibold">Coming next</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          {NEXT_UP.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
