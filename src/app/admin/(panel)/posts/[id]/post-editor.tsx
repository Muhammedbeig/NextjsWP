"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import type { Status } from "@/generated/prisma/client";
import { statusBadge, ui } from "@/components/ui/styles";
import { RichTextEditor } from "@/editor/Editor";
import { slugify } from "@/lib/slug";
import type { PostForm, SaveIntent } from "@/posts/schema";
import { effectiveStatus, STATUS_LABEL } from "@/posts/status";
import { deletePost, savePost } from "../actions";
import { PostSettings, type AuthorOption, type CategoryOption } from "./post-settings";

type Meta = { status: Status; publishedAt: string | null; updatedAt: string };
type SaveState = "saved" | "dirty" | "saving" | "error";

const AUTOSAVE_MS = 2000;

export function PostEditor({
  id,
  initial,
  initialMeta,
  autoSlug: initialAutoSlug,
  authors,
  categories,
  can,
}: {
  id: string;
  initial: PostForm;
  initialMeta: Meta;
  autoSlug: boolean;
  authors: AuthorOption[];
  categories: CategoryOption[];
  can: { publish: boolean; delete: boolean; createCategory: boolean };
}) {
  const [form, setForm] = useState(initial);
  const [meta, setMeta] = useState(initialMeta);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [error, setError] = useState<string | null>(null);
  const [autoSlug, setAutoSlug] = useState(initialAutoSlug);
  const [pending, startTransition] = useTransition();
  const version = useRef(0);
  const formRef = useRef(form);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  const status = effectiveStatus({ status: meta.status, publishedAt: meta.publishedAt ? new Date(meta.publishedAt) : null });
  const live = meta.status === "PUBLISHED" || meta.status === "SCHEDULED";
  const autosave = meta.status === "DRAFT" || meta.status === "REVIEW";

  const update = useCallback(
    (patch: Partial<PostForm>) => {
      version.current += 1;
      setForm((f) => {
        const next = { ...f, ...patch };
        if (autoSlug && patch.title !== undefined) next.slug = slugify(patch.title);
        return next;
      });
      setSaveState("dirty");
    },
    [autoSlug],
  );

  const save = useCallback(
    (intent: SaveIntent) => {
      const startedAt = version.current;
      setSaveState("saving");
      startTransition(async () => {
        const res = await savePost(id, formRef.current, intent);
        if (!res.ok) {
          setError(res.error);
          setSaveState("error");
          return;
        }
        setError(null);
        setMeta({ status: res.status, publishedAt: res.publishedAt, updatedAt: res.updatedAt });
        setForm((f) => (f.slug === res.slug ? f : { ...f, slug: res.slug }));
        setSaveState(version.current === startedAt ? "saved" : "dirty");
      });
    },
    [id],
  );

  // Autosave drafts; live posts wait for an explicit Update.
  useEffect(() => {
    if (saveState !== "dirty" || !autosave) return;
    const timer = setTimeout(() => save("save"), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [form, saveState, autosave, save]);

  useEffect(() => {
    if (saveState !== "dirty" && saveState !== "error") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saveState]);

  const future = form.publishedAt && new Date(form.publishedAt) > new Date();
  const saveLabel =
    saveState === "saving" ? "Saving…"
    : saveState === "dirty" ? (autosave ? "Unsaved changes…" : "Unsaved changes")
    : saveState === "error" ? "Not saved"
    : "Saved";

  return (
    <div className="-m-4 md:-m-8">
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2">
        <Link href="/admin/posts" className="text-sm text-slate-600 hover:underline">
          ← Posts
        </Link>
        <span className={statusBadge(status)}>{STATUS_LABEL[status]}</span>
        <span role="status" className={`text-sm ${saveState === "error" ? "text-red-600" : "text-slate-500"}`}>
          {saveLabel}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <a href={`/admin/preview/posts/${id}`} target="_blank" rel="noreferrer" className={ui.button}>
            Preview
          </a>
          {!live && (
            <button type="button" disabled={pending} onClick={() => save("save")} className={ui.button}>
              Save
            </button>
          )}
          {!can.publish && meta.status === "DRAFT" && (
            <button type="button" disabled={pending} onClick={() => save("review")} className={ui.primary}>
              Submit for review
            </button>
          )}
          {!can.publish && meta.status === "REVIEW" && (
            <button type="button" disabled={pending} onClick={() => save("draft")} className={ui.button}>
              Back to draft
            </button>
          )}
          {can.publish && live && (
            <>
              <button type="button" disabled={pending} onClick={() => save("draft")} className={ui.button}>
                Unpublish
              </button>
              <button type="button" disabled={pending} onClick={() => save("save")} className={ui.primary}>
                Update
              </button>
            </>
          )}
          {can.publish && !live && (
            <button type="button" disabled={pending} onClick={() => save("publish")} className={ui.primary}>
              {future ? "Schedule" : "Publish"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mx-4 mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col lg:flex-row">
        <div className="min-w-0 flex-1 px-4 py-6 md:px-8">
          <div className="mx-auto max-w-3xl space-y-4">
            <textarea
              aria-label="Title"
              value={form.title}
              onChange={(e) => update({ title: e.target.value.replace(/\n/g, " ") })}
              placeholder="Post title"
              rows={1}
              className="field-sizing-content w-full resize-none bg-transparent text-4xl font-bold tracking-tight outline-none placeholder:text-slate-300"
            />
            <RichTextEditor label="Post content" value={form.content} onChange={(content) => update({ content: content as PostForm["content"] })} />
          </div>
        </div>
        <aside aria-label="Post settings" className="w-full shrink-0 border-t border-slate-200 bg-white px-4 lg:w-80 lg:border-l lg:border-t-0">
          <PostSettings
            form={form}
            update={update}
            authors={authors}
            categories={categories}
            canCreateCategory={can.createCategory}
            onSlugEdit={() => setAutoSlug(false)}
          />
          <div className="space-y-2 border-t border-slate-200 py-4">
            {can.publish && meta.status !== "ARCHIVED" && (
              <button type="button" disabled={pending} onClick={() => save("archive")} className={`${ui.button} w-full`}>
                Archive
              </button>
            )}
            {can.publish && meta.status === "ARCHIVED" && (
              <button type="button" disabled={pending} onClick={() => save("draft")} className={`${ui.button} w-full`}>
                Move back to drafts
              </button>
            )}
            {can.delete && (
              <form
                action={deletePost.bind(null, id)}
                onSubmit={(e) => {
                  if (!window.confirm("Delete this post? This can't be undone.")) e.preventDefault();
                }}
              >
                <button type="submit" className={`${ui.danger} w-full`}>
                  Delete post
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
