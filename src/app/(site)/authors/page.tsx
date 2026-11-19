import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/authors/Avatar";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Authors" };

// Cached; admin saves clear it.
export const revalidate = 300;

export default async function AuthorsPage() {
  const authors = await db.author.findMany({
    orderBy: { name: "asc" },
    select: { id: true, slug: true, name: true, avatar: true, jobTitle: true, shortBio: true },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="t-h1">Authors</h1>
      {authors.length === 0 ? (
        <p className="py-10 text-center text-muted">No authors yet.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((a) => (
            <li key={a.id} className="rounded-xl border border-line p-5">
              <Link href={`/author/${a.slug}`} className="flex items-center gap-3">
                <Avatar name={a.name} src={a.avatar} size={56} />
                <span>
                  <span className="block font-semibold hover:underline">{a.name}</span>
                  {a.jobTitle && <span className="block text-sm text-muted">{a.jobTitle}</span>}
                </span>
              </Link>
              {a.shortBio && <p className="mt-3 line-clamp-3 text-sm text-fg">{a.shortBio}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
