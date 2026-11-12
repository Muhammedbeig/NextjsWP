import Link from "next/link";
import { Avatar } from "./Avatar";
import { SocialLinks } from "./SocialLinks";

export function AuthorBox({
  author,
}: {
  author: { slug: string; name: string; avatar: string | null; jobTitle: string | null; credentials: string | null; shortBio: string | null; socials: unknown };
}) {
  return (
    <section aria-label={`About ${author.name}`} className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
      <Avatar name={author.name} src={author.avatar} size={64} />
      <div className="min-w-0 space-y-1">
        <p className="font-semibold">
          <Link href={`/author/${author.slug}`} className="hover:underline">
            {author.name}
          </Link>
          {author.credentials && <span className="font-normal text-slate-500">, {author.credentials}</span>}
        </p>
        {author.jobTitle && <p className="text-sm text-slate-600">{author.jobTitle}</p>}
        {author.shortBio && <p className="text-sm text-slate-700">{author.shortBio}</p>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
          <SocialLinks socials={author.socials} />
          <Link href={`/author/${author.slug}`} className="text-sm font-medium text-slate-900 hover:underline">
            More from {author.name.split(" ")[0]} →
          </Link>
        </div>
      </div>
    </section>
  );
}
