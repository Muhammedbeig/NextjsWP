import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Avatar } from "@/authors/Avatar";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Authors" };

export default async function AuthorsPage() {
  await connection();
  const authors = await db.author.findMany({
    orderBy: { name: "asc" },
    select: { id: true, slug: true, name: true, avatar: true, jobTitle: true, shortBio: true },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Authors</h1>
      {authors.length === 0 ? (
        <p className="py-10 text-center text-slate-500">No authors yet.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((a) => (
            <li key={a.id} className="rounded-xl border border-slate-200 p-5">
              <Link href={`/author/${a.slug}`} className="flex items-center gap-3">
                <Avatar name={a.name} src={a.avatar} size={56} />
                <span>
                  <span className="block font-semibold hover:underline">{a.name}</span>
                  {a.jobTitle && <span className="block text-sm text-slate-600">{a.jobTitle}</span>}
                </span>
              </Link>
              {a.shortBio && <p className="mt-3 line-clamp-3 text-sm text-slate-700">{a.shortBio}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
