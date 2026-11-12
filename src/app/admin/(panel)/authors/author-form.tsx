"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SOCIAL_KEYS, SOCIAL_LABEL } from "@/authors/profile";
import type { AuthorForm } from "@/authors/schema";
import { ChipsInput } from "@/components/ui/ChipsInput";
import { ImageField } from "@/components/ui/ImageField";
import { ui } from "@/components/ui/styles";
import { EMPTY_DOC } from "@/editor/extensions";
import { RichTextEditor } from "@/editor/Editor";
import { slugify } from "@/lib/slug";
import { deleteAuthor, saveAuthor } from "./actions";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={ui.label}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function AuthorFormView({
  id,
  initial,
  users,
  canDelete,
}: {
  id: string | null;
  initial: AuthorForm;
  users: { id: string; name: string; email: string }[] | null;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [autoSlug, setAutoSlug] = useState(!id);
  const [message, setMessage] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const update = (patch: Partial<AuthorForm>) =>
    setForm((f) => ({ ...f, ...patch, ...(autoSlug && patch.name !== undefined ? { slug: slugify(patch.name) } : {}) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveAuthor(id, form);
      if (!res.ok) return setMessage({ error: res.error });
      setMessage({ ok: "Saved" });
      setForm((f) => ({ ...f, slug: res.slug }));
      if (!id) router.replace(`/admin/authors/${res.id}`);
      else router.refresh();
    });
  };

  const remove = () => {
    if (!id || !window.confirm("Delete this author? This can't be undone.")) return;
    startTransition(async () => {
      const res = await deleteAuthor(id);
      if (res?.error) setMessage({ error: res.error });
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className={`${ui.card} grid gap-5 md:grid-cols-[auto_1fr]`}>
        <ImageField label="Photo" round value={form.avatar} onChange={(avatar) => update({ avatar })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input required value={form.name} onChange={(e) => update({ name: e.target.value })} className={ui.input} />
          </Field>
          <Field label="Profile URL" hint={`/author/${form.slug || "…"}`}>
            <input
              value={form.slug}
              onChange={(e) => {
                setAutoSlug(false);
                update({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") });
              }}
              className={ui.input}
            />
          </Field>
          <Field label="Job title">
            <input value={form.jobTitle} onChange={(e) => update({ jobTitle: e.target.value })} placeholder="Senior Food Editor" className={ui.input} />
          </Field>
          <Field label="Credentials">
            <input value={form.credentials} onChange={(e) => update({ credentials: e.target.value })} placeholder="RD, MSc Nutrition" className={ui.input} />
          </Field>
          <Field label="Location">
            <input value={form.location} onChange={(e) => update({ location: e.target.value })} className={ui.input} />
          </Field>
          <ChipsInput label="Expertise" value={form.expertise} onChange={(expertise) => update({ expertise })} placeholder="Coffee, Nutrition…" max={20} />
        </div>
      </div>

      <div className={`${ui.card} space-y-4`}>
        <Field label="Short bio" hint="One or two sentences, shown in author boxes.">
          <textarea value={form.shortBio} maxLength={400} rows={2} onChange={(e) => update({ shortBio: e.target.value })} className={ui.input} />
        </Field>
        <div>
          <span className={ui.label}>Full bio</span>
          <RichTextEditor label="Full bio" minHeight="10rem" placeholder="Shown on the author page." value={form.bio ?? EMPTY_DOC} onChange={(bio) => update({ bio: bio as AuthorForm["bio"] })} />
        </div>
      </div>

      <div className={`${ui.card} grid gap-4 sm:grid-cols-2`}>
        <h2 className="font-semibold sm:col-span-2">Links</h2>
        {SOCIAL_KEYS.map((key) => (
          <Field key={key} label={SOCIAL_LABEL[key]}>
            <input
              type={key === "email" ? "email" : "url"}
              value={form.socials[key] ?? ""}
              onChange={(e) => update({ socials: { ...form.socials, [key]: e.target.value } })}
              placeholder={key === "email" ? "name@example.com" : "https://"}
              className={ui.input}
            />
          </Field>
        ))}
      </div>

      {users && (
        <div className={ui.card}>
          <Field label="Linked user" hint="Lets that user edit this profile. Leave empty for a guest author without a login.">
            <select value={form.userId ?? ""} onChange={(e) => update({ userId: e.target.value || null })} className={ui.input}>
              <option value="">No login (guest author)</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </Field>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={ui.primary}>
          {pending ? "Saving…" : id ? "Save changes" : "Create author"}
        </button>
        {id && (
          <a href={`/author/${form.slug}`} target="_blank" rel="noreferrer" className={ui.button}>
            View page
          </a>
        )}
        {message?.ok && <span role="status" className="text-sm text-emerald-700">{message.ok}</span>}
        {message?.error && <span role="alert" className="text-sm text-red-600">{message.error}</span>}
        {canDelete && id && (
          <button type="button" onClick={remove} disabled={pending} className={`${ui.danger} ml-auto`}>
            Delete author
          </button>
        )}
      </div>
    </form>
  );
}
