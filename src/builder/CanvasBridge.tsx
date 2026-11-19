"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FROM_CANVAS, FROM_EDITOR, type CanvasEvent, type CanvasMessage, type EditorMessage, type SelectionKind } from "./protocol";

const MARKERS = "[data-edit-text],[data-edit-item],[data-edit-block]";

const OUTLINE_STYLE = `
[data-edit-block],[data-edit-item],[data-edit-text]{cursor:pointer}
[data-edit-text]{cursor:text}
[data-nc-hover]{outline:2px dashed #60a5fa !important;outline-offset:2px}
[data-nc-selected]{outline:2px solid #2563eb !important;outline-offset:2px}
[data-nc-editing]{outline:2px solid #f59e0b !important;outline-offset:2px;background:rgba(245,158,11,.08);cursor:text}
`;

const pathOf = (el: Element) => el.getAttribute("data-edit-text") ?? el.getAttribute("data-edit-item") ?? el.getAttribute("data-edit-block") ?? "";
const kindOf = (el: Element): SelectionKind => (el.hasAttribute("data-edit-text") ? "text" : el.hasAttribute("data-edit-item") ? "item" : "block");

function findByPath(path: string): HTMLElement | null {
  const v = CSS.escape(path);
  return document.querySelector<HTMLElement>(`[data-edit-text="${v}"],[data-edit-item="${v}"],[data-edit-block="${v}"]`);
}

// Runs inside the canvas iframe only. Selection, inline text editing and keys go to the editor window.
export function CanvasBridge() {
  const router = useRouter();

  useEffect(() => {
    if (window.parent === window) return;
    const origin = window.location.origin;
    const post = (msg: CanvasEvent) => window.parent.postMessage({ type: FROM_CANVAS, ...msg } as CanvasMessage, origin);

    const style = document.createElement("style");
    style.textContent = OUTLINE_STYLE;
    document.head.append(style);

    let hovered: Element | null = null;
    let selectedPath: string | null = null;
    let editing: HTMLElement | null = null;
    let original = "";

    const mark = (path: string | null, scroll: boolean) => {
      document.querySelectorAll("[data-nc-selected]").forEach((e) => e.removeAttribute("data-nc-selected"));
      selectedPath = path;
      const el = path ? findByPath(path) : null;
      if (!el) return;
      el.setAttribute("data-nc-selected", "");
      if (scroll) {
        const r = el.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    };

    const finish = (cancel = false) => {
      const el = editing;
      if (!el) return;
      if (cancel) el.textContent = original;
      const path = pathOf(el);
      if (cancel) post({ event: "text", path, value: original });
      el.removeAttribute("contenteditable");
      el.removeAttribute("data-nc-editing");
      editing = null;
      post({ event: "text-end", path });
    };

    const startEdit = (el: HTMLElement) => {
      if (editing === el) return;
      finish();
      editing = el;
      original = el.textContent ?? "";
      el.setAttribute("contenteditable", "plaintext-only");
      el.setAttribute("data-nc-editing", "");
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    };

    const onOver = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.(MARKERS) ?? null;
      if (el === hovered) return;
      hovered?.removeAttribute("data-nc-hover");
      hovered = el;
      el?.setAttribute("data-nc-hover", "");
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (editing?.contains(target)) return;
      e.preventDefault();
      e.stopPropagation();
      finish();
      const el = target.closest?.(MARKERS);
      if (!el) {
        mark(null, false);
        post({ event: "select", path: null });
        return;
      }
      mark(pathOf(el), false);
      post({ event: "select", path: pathOf(el), kind: kindOf(el) });
    };

    const onDblClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.("[data-edit-text]") as HTMLElement | null;
      if (!el) return;
      e.preventDefault();
      mark(pathOf(el), false);
      post({ event: "select", path: pathOf(el), kind: "text" });
      startEdit(el);
    };

    const onInput = (e: Event) => {
      if (editing && e.target === editing) post({ event: "text", path: pathOf(editing), value: editing.textContent ?? "" });
    };

    const onKey = (e: KeyboardEvent) => {
      if (editing) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          finish();
        } else if (e.key === "Escape") {
          e.preventDefault();
          finish(true);
        }
        return;
      }
      const target = e.target as HTMLElement;
      if (target.closest("input,textarea,select,[contenteditable]")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        post({ event: "key", key: e.shiftKey ? "redo" : "undo" });
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        post({ event: "key", key: "redo" });
      } else if (e.key === "Delete") {
        post({ event: "key", key: "delete" });
      } else if (e.key === "Escape") {
        mark(null, false);
        post({ event: "key", key: "escape" });
      } else if (e.key === "Enter" && selectedPath) {
        const el = findByPath(selectedPath);
        if (el?.hasAttribute("data-edit-text")) {
          e.preventDefault();
          startEdit(el);
        }
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      if (editing && e.target === editing) finish();
    };
    const onSubmit = (e: Event) => e.preventDefault();

    const onMessage = (e: MessageEvent<EditorMessage>) => {
      if (e.origin !== origin || e.source !== window.parent || e.data?.type !== FROM_EDITOR) return;
      if (e.data.event === "select") mark(e.data.path, true);
      if (e.data.event === "refresh" && !editing) router.refresh();
    };

    // After a refresh React re-renders the blocks; put the selection outline back.
    const observer = new MutationObserver(() => {
      if (selectedPath && !document.querySelector("[data-nc-selected]")) mark(selectedPath, false);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("mouseover", onOver);
    document.addEventListener("click", onClick, true);
    document.addEventListener("dblclick", onDblClick, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("focusout", onFocusOut, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("message", onMessage);
    post({ event: "ready" });

    return () => {
      observer.disconnect();
      style.remove();
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("dblclick", onDblClick, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("focusout", onFocusOut, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("message", onMessage);
    };
  }, [router]);

  return null;
}
