import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/authors/Avatar";
import { ui } from "@/components/ui/styles";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { canManageAuthors } from "@/posts/permissions";

export const metadata: Metadata = { title: "Authors" };

export default async function AuthorsAdminPage() {
  const user = await requireUser();
  const manage = canManageAuthors(user);
  const authors = await db.author.findMany({
    where: manage ? {} : { id: user.authorId ?? "-" },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      avatar: true,
      jobTitle: true,
      user: { select: { email: true } },
      _count: { select: { posts: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className={ui.h1}>Authors</h1>
          <p className={ui.muted}>Public bylines. An author can be linked to a user login, or be a guest.</p>
        </div>
        {manage && (
          <Link href="/admin/authors/new" className={ui.primary}>
            New author
          </Link>
        )}
      </div>

      {authors.length === 0 ? (
        <p className={`${ui.card} text-center text-slate-500`}>
          {manage ? "No authors yet. Create one to add bylines to posts." : "You don't have an author profile yet. Ask an editor to create one."}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {authors.map((a) => (
            <li key={a.id}>
              <Link href={`/admin/authors/${a.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50">
                <Avatar name={a.name} src={a.avatar} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{a.name}</span>
                  <span className="block truncate text-sm text-slate-500">{a.jobTitle || "—"}</span>
                </span>
                <span className="hidden text-sm text-slate-500 sm:block">{a.user ? `Login: ${a.user.email}` : "Guest author"}</span>
                <span className="w-20 text-right text-sm text-slate-500">
                  {a._count.posts} post{a._count.posts === 1 ? "" : "s"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
