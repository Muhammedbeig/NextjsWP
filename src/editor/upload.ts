"use client";

import type { Editor } from "@tiptap/core";
import type { EditorView } from "@tiptap/pm/view";

export type UploadedImage = { id: string; url: string; width: number; height: number };

export async function uploadImage(file: File): Promise<UploadedImage> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/uploads", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as Partial<UploadedImage> & { error?: string };
  if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
  return data as UploadedImage;
}

export function pickFile(accept = "image/*"): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}

export function imageFiles(list: FileList | null | undefined): File[] {
  return Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));
}

// Uploads and inserts at pos (or the selection). Errors are reported, never thrown into the editor.
export async function insertUploadedImage(view: EditorView, file: File, pos?: number, onError?: (m: string) => void) {
  try {
    const { url } = await uploadImage(file);
    const node = view.state.schema.nodes.image?.create({ src: url, alt: "" });
    if (!node) return;
    const tr =
      pos === undefined ? view.state.tr.replaceSelectionWith(node) : view.state.tr.insert(Math.min(pos, view.state.doc.content.size), node);
    view.dispatch(tr);
  } catch (error) {
    onError?.(error instanceof Error ? error.message : "Upload failed");
  }
}

export async function chooseAndInsertImage(editor: Editor, onError?: (m: string) => void) {
  const file = await pickFile();
  if (file) await insertUploadedImage(editor.view, file, undefined, onError);
}
