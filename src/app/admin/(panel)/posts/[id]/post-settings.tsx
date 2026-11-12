"use client";

import { useState } from "react";
import type { AuthorRole } from "@/generated/prisma/client";
import { AUTHOR_ROLE_LABEL, AUTHOR_ROLES } from "@/authors/byline";
import { ChipsInput } from "@/components/ui/ChipsInput";
import { ImageField } from "@/components/ui/ImageField";
import { ui } from "@/components/ui/styles";
import { fromLocalInput, toLocalInput } from "@/lib/dates";
import type { PostForm } from "@/posts/schema";
import { createCategory } from "../actions";

export type AuthorOption = { id: string; name: string; jobTitle: string | null };
export type CategoryOption = { id: string; name: string };

type Props = {
  form: PostForm;
  update: (patch: Partial<PostForm>) => void;
  authors: AuthorOption[];
  categories: CategoryOption[];
  canCreateCategory: boolean;
  onSlugEdit: () => void;
};

function Section({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="border-b border-slate-200 py-3 last:border-0">
      <summary className="cursor-pointer select-none text-sm font-semibold">{title}</summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
      {label}
    </label>
  );
}

function AuthorsField({ form, update, authors }: Pick<Props, "form" | "update" | "authors">) {
  const [pick, setPick] = useState("");
  const [role, setRole] = useState<AuthorRole>("AUTHOR");
  const byId = new Map(authors.map((a) => [a.id, a]));
  const rows = form.authors;
  const set = (next: PostForm["authors"]) => update({ authors: next });
  const move = (i: number, d: number) => {
    const next = [...rows];
    const [row] = next.splice(i, 1);
    next.splice(i + d, 0, row!);
    set(next);
  };

  return (
    <div className="space-y-2">
      {rows.length === 0 && <p className={ui.muted}>No authors yet.</p>}
      <ol className="space-y-1.5">
        {rows.map((row, i) => (
          <li key={`${row.authorId}:${row.role}`} className="rounded-md border border-slate-200 p-2">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium">{byId.get(row.authorId)?.name ?? "Unknown author"}</span>
              <span className="flex shrink-0 gap-0.5">
                <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="px-1 text-slate-500 disabled:opacity-30">
                  ↑
                </button>
                <button type="button" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="px-1 text-slate-500 disabled:opacity-30">
                  ↓
                </button>
                <button type="button" aria-label="Remove author" onClick={() => set(rows.filter((_, j) => j !== i))} className="px-1 text-slate-500 hover:text-red-600">
                  ×
                </button>
              </span>
            </div>
            <select
              aria-label="Role"
              value={row.role}
              onChange={(e) => set(rows.map((r, j) => (j === i ? { ...r, role: e.target.value } : r)))}
              className="mt-1 w-full rounded border border-slate-200 px-1 py-0.5 text-xs"
            >
              {AUTHOR_ROLES.map((r) => (
                <option key={r} value={r}>
                  {AUTHOR_ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ol>
      <div className="flex gap-1">
        <select aria-label="Add author" value={pick} onChange={(e) => setPick(e.target.value)} className={`${ui.input} min-w-0 flex-1`}>
          <option value="">Add author…</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select aria-label="As role" value={role} onChange={(e) => setRole(e.target.value as AuthorRole)} className="rounded-md border border-slate-300 px-1 text-sm">
          {AUTHOR_ROLES.map((r) => (
            <option key={r} value={r}>
              {AUTHOR_ROLE_LABEL[r]}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!pick}
          onClick={() => {
            if (!rows.some((r) => r.authorId === pick && r.role === role)) set([...rows, { authorId: pick, role }]);
            setPick("");
          }}
          className={ui.button}
        >
          Add
        </button>
      </div>
      {authors.length === 0 && <p className={ui.muted}>Create authors under Authors first.</p>}
    </div>
  );
}

function CategoriesField({ form, update, categories, canCreateCategory }: Pick<Props, "form" | "update" | "categories" | "canCreateCategory">) {
  const [list, setList] = useState(categories);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const toggle = (id: string, on: boolean) =>
    update({ categoryIds: on ? [...form.categoryIds, id] : form.categoryIds.filter((c) => c !== id) });

  const add = async () => {
    if (!name.trim()) return;
    const res = await createCategory(name);
    if ("error" in res) return setError(res.error);
    setError(null);
    setName("");
    if (!list.some((c) => c.id === res.id)) setList([...list, res].sort((a, b) => a.name.localeCompare(b.name)));
    if (!form.categoryIds.includes(res.id)) toggle(res.id, true);
  };

  return (
    <div className="space-y-2">
      <div className="max-h-40 space-y-1 overflow-y-auto">
        {list.length === 0 && <p className={ui.muted}>No categories yet.</p>}
        {list.map((c) => (
          <Check key={c.id} label={c.name} checked={form.categoryIds.includes(c.id)} onChange={(v) => toggle(c.id, v)} />
        ))}
      </div>
      {canCreateCategory && (
        <div className="flex gap-1">
          <input
            aria-label="New category"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void add();
              }
            }}
            placeholder="New category"
            className={ui.input}
          />
          <button type="button" onClick={() => void add()} className={ui.button}>
            Add
          </button>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function PostSettings(props: Props) {
  const { form, update, onSlugEdit } = props;
  const seoTitle = form.seo.title || form.title || "Untitled";
  const seoDescription = form.seo.description || form.excerpt || "Add a description to control what search engines show.";

  return (
    <div>
      <Section title="Publishing">
        <label className="block">
          <span className={ui.label}>Publish date</span>
          <input
            type="datetime-local"
            value={toLocalInput(form.publishedAt)}
            onChange={(e) => update({ publishedAt: fromLocalInput(e.target.value) })}
            className={ui.input}
          />
          <span className="mt-1 block text-xs text-slate-500">Empty = now. A future date schedules the post.</span>
        </label>
        <label className="block">
          <span className={ui.label}>Last reviewed</span>
          <input
            type="date"
            value={form.lastReviewedAt?.slice(0, 10) ?? ""}
            onChange={(e) => update({ lastReviewedAt: e.target.value ? new Date(`${e.target.value}T00:00:00Z`).toISOString() : null })}
            className={ui.input}
          />
        </label>
        <Check label="Show “Updated” date" checked={form.showUpdatedAt} onChange={(v) => update({ showUpdatedAt: v })} />
        <Check label="Show table of contents" checked={form.showToc} onChange={(v) => update({ showToc: v })} />
      </Section>

      <Section title="Authors">
        <AuthorsField {...props} />
      </Section>

      <Section title="Post details">
        <label className="block">
          <span className={ui.label}>URL</span>
          <div className="flex items-center rounded-md border border-slate-300 bg-slate-50 text-sm">
            <span className="pl-2 text-slate-500">/blog/</span>
            <input
              aria-label="URL slug"
              value={form.slug}
              onChange={(e) => {
                onSlugEdit();
                update({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") });
              }}
              className="min-w-0 flex-1 rounded-r-md bg-white px-2 py-1.5 outline-none"
            />
          </div>
        </label>
        <ImageField label="Cover image" value={form.coverImage} onChange={(url) => update({ coverImage: url })} />
        <label className="block">
          <span className={ui.label}>Excerpt</span>
          <textarea
            value={form.excerpt}
            maxLength={500}
            rows={3}
            onChange={(e) => update({ excerpt: e.target.value })}
            placeholder="A short summary for lists and search results"
            className={ui.input}
          />
        </label>
      </Section>

      <Section title="Categories & tags">
        <CategoriesField {...props} />
        <ChipsInput label="Tags" value={form.tags} onChange={(tags) => update({ tags })} placeholder="Type and press Enter" />
      </Section>

      <Section title="Search & social" open={false}>
        <div className="rounded-md border border-slate-200 p-3" aria-label="Google preview">
          <div className="truncate text-xs text-slate-500">yoursite.com › blog › {form.slug}</div>
          <div className="truncate text-base text-blue-700">{seoTitle}</div>
          <div className="line-clamp-2 text-xs text-slate-600">{seoDescription}</div>
        </div>
        <label className="block">
          <span className={ui.label}>Meta title</span>
          <input value={form.seo.title} maxLength={120} onChange={(e) => update({ seo: { ...form.seo, title: e.target.value } })} placeholder={form.title} className={ui.input} />
        </label>
        <label className="block">
          <span className={ui.label}>Meta description</span>
          <textarea
            value={form.seo.description}
            maxLength={300}
            rows={3}
            onChange={(e) => update({ seo: { ...form.seo, description: e.target.value } })}
            className={ui.input}
          />
          <span className="text-xs text-slate-500">{form.seo.description.length}/160 recommended</span>
        </label>
        <ImageField label="Social image" value={form.seo.ogImage} onChange={(url) => update({ seo: { ...form.seo, ogImage: url } })} />
        <Check label="Hide from search engines" checked={form.seo.noindex} onChange={(v) => update({ seo: { ...form.seo, noindex: v } })} />
      </Section>
    </div>
  );
}
