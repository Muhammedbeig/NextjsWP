"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ui } from "@/components/ui/styles";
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
