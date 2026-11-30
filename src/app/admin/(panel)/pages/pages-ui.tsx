"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { statusBadge, ui } from "@/components/ui/styles";
import { publishManyAction } from "@/site-pages/import-actions";
import {
  createPageAction,
  deletePageAction,
  duplicatePageAction,
  setHomepageAction,
  unpublishPageAction,
  type PageActionState,
} from "@/site-pages/actions";

export function NewPageForm() {
  const [state, action, pending] = useActionState(createPageAction, undefined);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <label className="block">
        <span className={ui.label}>New page title</span>
        <input name="title" required maxLength={255} placeholder="e.g. Starbucks Coffee Menu" className={`${ui.input} w-64`} />
      </label>
      <button type="submit" disabled={pending} className={ui.primary}>
        {pending ? "Creating…" : "Create and edit"}
      </button>
      {state?.error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}

function RowButton({
  id,
  label,
  action,
  confirmText,
  danger,
}: {
  id: string;
  label: string;
  action: (prev: PageActionState, formData: FormData) => Promise<PageActionState>;
  confirmText?: string;
  danger?: boolean;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} onSubmit={(e) => confirmText && !confirm(confirmText) && e.preventDefault()} className="inline">
      <input type="hidden" name="id" value={id} />
      <button type="submit" disabled={pending} className={danger ? ui.danger : ui.button} title={state?.error ?? state?.ok}>
        {label}
      </button>
      {(state?.error || state?.ok) && (
        <span role={state.error ? "alert" : "status"} className={`ml-1 text-xs ${state.error ? "text-red-700" : "text-emerald-700"}`}>
          {state.error ?? state.ok}
        </span>
      )}
    </form>
  );
}

type Row = { id: string; title: string; url: string; status: string; changed: boolean; isHome: boolean; updated: string };

const STATUS: Record<string, string> = { DRAFT: "Draft", REVIEW: "In review", SCHEDULED: "Scheduled", PUBLISHED: "Published", ARCHIVED: "Archived" };

// The page list with selection and "Publish selected" (each page is validated like the editor's Publish).
export function PagesTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const publishable = rows.filter((r) => r.status !== "PUBLISHED" || r.changed);
  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const publish = () =>
    start(async () => {
      const res = await publishManyAction([...selected]);
      setMessage(`Published ${res.published} page(s).${res.errors.length ? ` ${res.errors.length} failed: ${res.errors.map((e) => `${rows.find((r) => r.id === e.id)?.title}: ${e.error}`).join("; ")}` : ""}`);
      setSelected(new Set());
      router.refresh();
    });

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" className={ui.button} disabled={!publishable.length} onClick={() => setSelected(new Set(publishable.map((r) => r.id)))}>
          Select all unpublished ({publishable.length})
        </button>
        {selected.size > 0 && (
          <>
            <button type="button" className={ui.button} onClick={() => setSelected(new Set())}>
              Clear
            </button>
            <button type="button" className={ui.primary} disabled={pending} onClick={publish}>
              {pending ? "Publishing…" : `Publish ${selected.size} selected`}
            </button>
          </>
        )}
        <span className="text-slate-500">{rows.length} pages</span>
        {message && (
          <span role="status" className="text-emerald-800">
            {message}
          </span>
        )}
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="w-8 px-3 py-2">
                <span className="sr-only">Select</span>
              </th>
              <th scope="col" className="px-3 py-2">Title</th>
              <th scope="col" className="px-3 py-2">Status</th>
              <th scope="col" className="px-3 py-2">Updated</th>
              <th scope="col" className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 align-top">
                <td className="px-3 py-3">
                  <input type="checkbox" aria-label={`Select ${p.title}`} checked={selected.has(p.id)} onChange={(e) => toggle(p.id, e.target.checked)} />
                </td>
                <td className="px-3 py-3">
                  <Link href={`/admin/pages/${p.id}/edit`} className="font-medium hover:underline">
                    {p.title}
                  </Link>
                  {p.isHome && <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800">Homepage</span>}
                  <div className="text-xs text-slate-500">{p.url}</div>
                </td>
                <td className="px-3 py-3">
                  <span className={statusBadge(p.status)}>{STATUS[p.status] ?? p.status}</span>
                  {p.changed && p.status === "PUBLISHED" && <div className="mt-1 text-xs text-amber-700">Unpublished changes</div>}
                </td>
                <td className="px-3 py-3 text-slate-500">{new Date(p.updated).toLocaleString()}</td>
                <td className="px-3 py-3">
                  <PageRowActions id={p.id} title={p.title} url={p.url} published={p.status === "PUBLISHED"} isHome={p.isHome} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PageRowActions({ id, title, url, published, isHome }: { id: string; title: string; url: string; published: boolean; isHome: boolean }) {
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      <Link href={`/admin/pages/${id}/edit`} className={ui.primary}>
        Edit
      </Link>
      {published && (
        <a href={url} target="_blank" rel="noreferrer" className={ui.button}>
          View
        </a>
      )}
      {published && !isHome && <RowButton id={id} label="Set as homepage" action={setHomepageAction} />}
      <RowButton id={id} label="Duplicate" action={duplicatePageAction} />
      {published && <RowButton id={id} label="Unpublish" action={unpublishPageAction} confirmText={`Take "${title}" off the public site? It stays here as a draft.`} />}
      <RowButton id={id} label="Delete" action={deletePageAction} danger confirmText={`Delete "${title}" permanently? This can't be undone.`} />
    </div>
  );
}
