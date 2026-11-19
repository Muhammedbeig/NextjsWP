"use client";

import { useActionState, useState, useTransition } from "react";
import { ui } from "@/components/ui/styles";
import type { SavedPackage } from "@/site-packages/store";
import { deletePackageAction, installPackageAction, saveSiteNowAction, wipeSiteAction, type ToolState } from "./actions";

function Message({ state }: { state: ToolState }) {
  if (!state) return null;
  return (
    <p role={state.error ? "alert" : "status"} className={`mt-2 rounded-md px-3 py-2 text-sm ${state.error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}>
      {state.error ?? state.ok}
    </p>
  );
}

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function SaveNow() {
  const [state, setState] = useState<ToolState>();
  const [pending, start] = useTransition();
  return (
    <div className="text-right">
      <button type="button" className={ui.primary} disabled={pending} onClick={() => start(async () => setState(await saveSiteNowAction()))}>
        {pending ? "Saving…" : "Save this site now"}
      </button>
      <Message state={state} />
    </div>
  );
}

function InstallForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(installPackageAction, undefined);
  return (
    <form action={action} className="mt-3 space-y-2 rounded-md bg-slate-50 p-3 text-sm">
      <input type="hidden" name="name" value={name} />
      <p>Replaces this site&apos;s content, design and images with the package. User accounts stay.</p>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="saveFirst" defaultChecked className="h-4 w-4" /> Save the current site first
      </label>
      <label className="block">
        <span className={ui.label}>Type REPLACE to confirm</span>
        <input name="confirm" autoComplete="off" required className={`${ui.input} max-w-48`} />
      </label>
      <button type="submit" disabled={pending} className={ui.danger}>
        {pending ? "Installing…" : "Install this package"}
      </button>
      <Message state={state} />
    </form>
  );
}

function PackageRow({ pkg }: { pkg: SavedPackage }) {
  const [open, setOpen] = useState(false);
  const [state, del, deleting] = useActionState(deletePackageAction, undefined);
  const c = pkg.manifest.counts;
  return (
    <li className="border-t border-slate-100 py-3 first:border-t-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium">{pkg.manifest.title}</p>
          <p className="text-xs text-slate-500">
            {new Date(pkg.manifest.createdAt).toLocaleString()} · {mb(pkg.size)} · {c.pages} pages, {c.posts} posts, {c.authors} authors, {c.menus} menus, {c.files} images
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/site/packages/${pkg.name}`} className={ui.button} download>
            Download
          </a>
          <button type="button" className={ui.button} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            Install…
          </button>
          <form action={del} onSubmit={(e) => !confirm(`Delete the package "${pkg.manifest.title}" (${pkg.name})? This can't be undone.`) && e.preventDefault()}>
            <input type="hidden" name="name" value={pkg.name} />
            <button type="submit" disabled={deleting} className={ui.danger}>
              Delete
            </button>
          </form>
        </div>
      </div>
      {open && <InstallForm name={pkg.name} />}
      <Message state={state} />
    </li>
  );
}

export function PackageList({ packages }: { packages: SavedPackage[] }) {
  if (!packages.length) return <p className="mb-4 text-sm text-slate-500">No saved packages yet.</p>;
  return <ul className="mb-4">{packages.map((p) => <PackageRow key={p.name} pkg={p} />)}</ul>;
}

export function WipeSite({ siteTitle }: { siteTitle: string }) {
  const [state, action, pending] = useActionState(wipeSiteAction, undefined);
  return (
    <form action={action} className="space-y-3 text-sm">
      <label className="flex items-center gap-2">
        <input type="checkbox" name="saveFirst" defaultChecked className="h-4 w-4" /> Save the current site as a package first
      </label>
      <label className="block">
        <span className={ui.label}>
          Type the site title to confirm: <strong>{siteTitle}</strong>
        </span>
        <input name="title" autoComplete="off" required className={`${ui.input} max-w-sm`} />
      </label>
      <label className="block">
        <span className={ui.label}>Your password</span>
        <input name="password" type="password" autoComplete="current-password" required className={`${ui.input} max-w-sm`} />
      </label>
      <button type="submit" disabled={pending} className="rounded-md bg-red-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50">
        {pending ? "Removing…" : "Remove everything and start over"}
      </button>
      <Message state={state} />
    </form>
  );
}
