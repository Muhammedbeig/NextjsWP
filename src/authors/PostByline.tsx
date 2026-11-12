import Link from "next/link";
import { Fragment } from "react";
import { formatDate } from "@/lib/dates";
import { Avatar } from "./Avatar";
import { groupByline, showUpdated, type BylineEntry, type BylineSettings } from "./byline";

type Person = { id: string; slug: string; name: string; avatar: string | null };

function Names({ people }: { people: Person[] }) {
  return people.map((p, i) => (
    <Fragment key={p.id}>
      {i > 0 && (i === people.length - 1 ? " and " : ", ")}
      <Link href={`/author/${p.slug}`} className="font-medium text-slate-900 hover:underline">
        {p.name}
      </Link>
    </Fragment>
  ));
}

// "By Jane Doe and Sam Lee · Reviewed by Dr. A. Khan, RD · Updated Oct 27, 2026 · 6 min read" (SPEC.md §6.2)
export function Byline({
  entries,
  settings,
  publishedAt,
  updatedAt,
  showUpdatedAt,
  readingMinutes,
}: {
  entries: BylineEntry<Person & { credentials?: string | null }>[];
  settings: BylineSettings;
  publishedAt: Date | null;
  updatedAt: Date;
  showUpdatedAt: boolean;
  readingMinutes: number;
}) {
  const g = groupByline(entries);
  const updated = showUpdated(publishedAt, updatedAt, showUpdatedAt);
  const parts: React.ReactNode[] = [];

  if (g.writers.length) parts.push(<span key="by">By <Names people={g.writers} /></span>);
  if (settings.showReviewer && g.reviewers.length) {
    const reviewers = g.reviewers.map((r) => ({ ...r, name: r.credentials ? `${r.name}, ${r.credentials}` : r.name }));
    parts.push(<span key="rev">Reviewed by <Names people={reviewers} /></span>);
  }
  if (settings.showReviewer && g.factCheckers.length) parts.push(<span key="fc">Fact-checked by <Names people={g.factCheckers} /></span>);
  if (publishedAt && (settings.dateMode !== "updated" || !updated)) {
    parts.push(<time key="pub" dateTime={publishedAt.toISOString()}>{formatDate(publishedAt)}</time>);
  }
  if (updated && settings.dateMode !== "published") {
    parts.push(<span key="upd">Updated <time dateTime={updatedAt.toISOString()}>{formatDate(updatedAt)}</time></span>);
  }
  if (settings.showReadingTime) parts.push(<span key="rt">{readingMinutes} min read</span>);

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
      {settings.showAvatars && g.writers.length > 0 && (
        <span className="flex -space-x-2">
          {g.writers.slice(0, 3).map((a) => (
            <Avatar key={a.id} name={a.name} src={a.avatar} size={36} />
          ))}
        </span>
      )}
      <p>
        {parts.map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <span aria-hidden> · </span>}
            {part}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
