"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui/styles";
import type { SavedPackage } from "@/site-packages/store";
import { completeSetup, enterSetupKey } from "./actions";

function Alert({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {text}
    </p>
  ) : null;
}

export function SetupKeyForm() {
  const [state, action, pending] = useActionState(enterSetupKey, undefined);
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className={ui.label}>Setup key</span>
        <input name="key" type="password" autoComplete="off" required className={ui.input} />
      </label>
      <Alert text={state?.error} />
      <button type="submit" disabled={pending} className={`${ui.primary} w-full`}>
        {pending ? "Checking…" : "Continue"}
      </button>
    </form>
  );
}

export function SetupForm({ packages }: { packages: SavedPackage[] }) {
  const [state, action, pending] = useActionState(completeSetup, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className={ui.label}>Site title</span>
        <input name="siteTitle" required maxLength={120} className={ui.input} />
        <span className="mt-1 block text-xs text-slate-500">Used when you start empty; a package brings its own title.</span>
      </label>
      <fieldset className="space-y-3 rounded-md border border-slate-200 p-3">
        <legend className="px-1 text-sm font-medium">Your admin account</legend>
        <label className="block">
          <span className={ui.label}>Name</span>
          <input name="name" required maxLength={100} autoComplete="name" className={ui.input} />
        </label>
        <label className="block">
          <span className={ui.label}>Email</span>
          <input name="email" type="email" required autoComplete="username" className={ui.input} />
        </label>
        <label className="block">
          <span className={ui.label}>Password (at least 12 characters)</span>
          <input name="password" type="password" required minLength={12} autoComplete="new-password" className={ui.input} />
        </label>
        <label className="block">
          <span className={ui.label}>Password again</span>
          <input name="password2" type="password" required minLength={12} autoComplete="new-password" className={ui.input} />
        </label>
      </fieldset>
      <fieldset className="space-y-2 rounded-md border border-slate-200 p-3">
        <legend className="px-1 text-sm font-medium">Start with</legend>
        <label className="flex items-start gap-2 text-sm">
          <input type="radio" name="start" value="empty" defaultChecked className="mt-1" />
          <span>An empty site</span>
        </label>
        {packages.map((p) => (
          <label key={p.name} className="flex items-start gap-2 text-sm">
            <input type="radio" name="start" value={`package:${p.name}`} className="mt-1" />
            <span>
              <span className="font-medium">{p.manifest.title}</span>
              <span className="block text-xs text-slate-500">
                Saved package · {new Date(p.manifest.createdAt).toLocaleString()} · {p.manifest.counts.pages} pages, {p.manifest.counts.posts} posts, {p.manifest.counts.files} images
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      <Alert text={state?.error} />
      <button type="submit" disabled={pending} className={`${ui.primary} w-full`}>
        {pending ? "Setting up…" : "Create admin and finish"}
      </button>
    </form>
  );
}
