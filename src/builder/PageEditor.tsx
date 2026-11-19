"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pageBlocksSchema, type Block, type BlockInput } from "@/blocks/schema";
import { discardDraftAction, publishPageAction, saveDraftAction } from "@/site-pages/actions";
import type { PageDraft } from "@/site-pages/draft";
import { createHistory, push, redo, undo, type History } from "./history";
import { blockLabel, Outline } from "./Outline";
import { PageSettings } from "./PageSettings";
import { getAt, insertAt, moveItem, parsePath, removeAt, duplicateAt, setAt, type Path } from "./paths";
import { FROM_CANVAS, FROM_EDITOR, type CanvasMessage, type EditorEvent, type EditorMessage, type SelectionKind } from "./protocol";
import { SchemaForm } from "./SchemaForm";
import { itemLabel, schemaAt } from "./schema-walk";

const DEVICES = { desktop: "100%", tablet: "820px", phone: "390px" } as const;
type Device = keyof typeof DEVICES;
type Status = { state: "saved" | "saving" | "error" | "unsaved"; error?: string; path?: string; at?: string };

const btn = "rounded border border-slate-300 bg-white px-2.5 py-1 text-sm hover:bg-slate-100 disabled:opacity-40";

// "blocks.3.items.2.name" → the editable node it belongs to: the text's parent object, or the item/block itself.
function nodeOf(path: string, kind: SelectionKind): Path {
  const p = parsePath(path);
  return kind === "text" ? p.slice(0, -1) : p;
}

export function PageEditor({
  id,
  initial,
  published,
  hasDraft: initialHasDraft,
  liveUrl,
  colors,
  isAdmin,
}: {
  id: string;
  initial: PageDraft;
  published: boolean;
  hasDraft: boolean;
  liveUrl: string;
  colors: Record<string, string>;
  isAdmin: boolean;
}) {
  const [hist, setHist] = useState<History<PageDraft>>(() => createHistory(initial));
  const draft = hist.present;
  const [selection, setSelection] = useState<{ path: string; kind: SelectionKind } | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [panels, setPanels] = useState(true);
  const [status, setStatus] = useState<Status>({ state: "saved" });
  const [isPublished, setPublished] = useState(published);
  const [hasDraft, setHasDraft] = useState(initialHasDraft);
  const [busy, setBusy] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<{ draft: PageDraft; reload: boolean } | null>(null);
  const lastEdit = useRef<{ key: string; at: number } | null>(null);

  const toCanvas = useCallback((msg: EditorEvent) => {
    frame.current?.contentWindow?.postMessage({ type: FROM_EDITOR, ...msg } as EditorMessage, window.location.origin);
  }, []);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const job = pending.current;
    if (!job) return;
    pending.current = null;
    setStatus({ state: "saving" });
    const res = await saveDraftAction(id, job.draft);
    if (res.ok) {
      setStatus({ state: "saved", at: res.savedAt });
      setHasDraft(true);
      if (job.reload) toCanvas({ event: "refresh" });
    } else setStatus({ state: "error", error: res.error, path: res.path });
  }, [id, toCanvas]);

  const scheduleSave = useCallback(
    (next: PageDraft, reload: boolean) => {
      pending.current = { draft: next, reload: reload || !!pending.current?.reload };
      setStatus({ state: "unsaved" });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), 600);
    },
    [flush],
  );

  // Every change goes through here: history (typing in one field merges into one undo step), then autosave.
  const change = useCallback(
    (next: PageDraft, opts: { mergeKey?: string; fromCanvas?: boolean } = {}) => {
      const now = Date.now();
      const merge = !!opts.mergeKey && lastEdit.current?.key === opts.mergeKey && now - lastEdit.current.at < 1500;
      lastEdit.current = opts.mergeKey ? { key: opts.mergeKey, at: now } : null;
      setHist((h) => push(h, next, merge));
      scheduleSave(next, !opts.fromCanvas);
    },
    [scheduleSave],
  );

  const setBlocks = useCallback((blocks: unknown, opts?: { mergeKey?: string }) => change({ ...draft, blocks: blocks as Block[] }, opts), [change, draft]);

  const select = useCallback(
    (path: string | null, kind: SelectionKind = "block") => {
      setSelection(path ? { path, kind } : null);
      toCanvas({ event: "select", path });
    },
    [toCanvas],
  );

  const doUndo = useCallback(() => {
    setHist((h) => {
      const next = undo(h);
      if (next !== h) scheduleSave(next.present, true);
      return next;
    });
  }, [scheduleSave]);
  const doRedo = useCallback(() => {
    setHist((h) => {
      const next = redo(h);
      if (next !== h) scheduleSave(next.present, true);
      return next;
    });
  }, [scheduleSave]);

  const removeSelected = useCallback(() => {
    if (!selection || selection.kind === "text") return;
    const p = parsePath(selection.path);
    const index = p.at(-1);
    if (typeof index !== "number") return;
    change(removeAt(draft, p.slice(0, -1), index));
    select(null);
  }, [change, draft, select, selection]);

  // Messages from the canvas iframe.
  useEffect(() => {
    const onMessage = (e: MessageEvent<CanvasMessage>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== FROM_CANVAS) return;
      const m = e.data;
      if (m.event === "ready" && selection) toCanvas({ event: "select", path: selection.path });
      if (m.event === "select") setSelection(m.path ? { path: m.path, kind: m.kind ?? "block" } : null);
      if (m.event === "text") change(setAt(draft, parsePath(m.path), m.value), { mergeKey: m.path, fromCanvas: true });
      if (m.event === "text-end") void flush();
      if (m.event === "key") {
        if (m.key === "undo") doUndo();
        if (m.key === "redo") doRedo();
        if (m.key === "delete") removeSelected();
        if (m.key === "escape") setSelection(null);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [change, doRedo, doUndo, draft, flush, removeSelected, selection, toCanvas]);

  // Keyboard shortcuts in the editor window (not while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input,textarea,select,[contenteditable]");
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void flush();
      } else if (!typing && mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) doRedo();
        else doUndo();
      } else if (!typing && mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        doRedo();
      } else if (!typing && e.key === "Escape") select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doRedo, doUndo, flush, select]);

  // Unsaved work: save before leaving, and warn if a save is still pending.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (pending.current || status.state === "saving") e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status.state]);

  const publish = async () => {
    setBusy(true);
    await flush();
    const res = await publishPageAction(id);
    setBusy(false);
    if (res.ok) {
      setPublished(true);
      setHasDraft(false);
      setStatus({ state: "saved", at: res.savedAt });
    } else setStatus({ state: "error", error: res.error, path: res.path });
  };

  const discard = async () => {
    if (!confirm("Discard all unpublished changes and go back to the live version?")) return;
    setBusy(true);
    if (timer.current) clearTimeout(timer.current);
    pending.current = null;
    await discardDraftAction(id);
    window.location.reload();
  };

  // What the sidebar shows: the selected block/item (for a text, its parent), or the page settings.
  const node = useMemo(() => {
    if (!selection) return null;
    try {
      const path = nodeOf(selection.path, selection.kind);
      if (path[0] !== "blocks" || path.length < 2) return null;
      const rel = path.slice(1);
      const schema = schemaAt(pageBlocksSchema, draft.blocks, rel);
      const value = getAt(draft, path);
      if (!schema || value === undefined) return null;
      return { path, schema, value };
    } catch {
      return null;
    }
  }, [selection, draft]);

  const selectedBlock = selection ? (parsePath(selection.path)[1] as number) : null;
  const crumbs = node
    ? node.path.slice(1).map((k, i, all) => {
        if (i === 0) return blockLabel(draft.blocks[k as number]!);
        if (typeof k === "number") return itemLabel(getAt(draft, ["blocks", ...all.slice(0, i + 1)]), k);
        return String(k);
      })
    : [];
  const listParent = node && typeof node.path.at(-1) === "number" ? { list: node.path.slice(0, -1), index: node.path.at(-1) as number } : null;

  const statusText =
    status.state === "saving" ? "Saving…" : status.state === "unsaved" ? "Unsaved changes" : status.state === "error" ? `Not saved: ${status.error}` : status.at ? `Draft saved ${new Date(status.at).toLocaleTimeString()}` : hasDraft ? "Draft has unpublished changes" : isPublished ? "Live version" : "Draft";

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-100 text-slate-900">
      <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2">
        <Link href="/admin/pages" className={btn}>
          ← Pages
        </Link>
        <h1 className="mr-auto min-w-0 truncate text-sm font-semibold" title={draft.title}>
          {draft.title}
          <span className="ml-2 font-normal text-slate-500">/{draft.slug}</span>
        </h1>
        <div role="group" aria-label="Preview size" className="flex overflow-hidden rounded border border-slate-300">
          {(Object.keys(DEVICES) as Device[]).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className={`px-2.5 py-1 text-sm capitalize ${device === d ? "bg-slate-900 text-white" : "bg-white hover:bg-slate-100"}`}>
              {d}
            </button>
          ))}
        </div>
        <button type="button" className={btn} onClick={doUndo} disabled={!hist.past.length} title="Undo (Ctrl+Z)">
          ↶ Undo
        </button>
        <button type="button" className={btn} onClick={doRedo} disabled={!hist.future.length} title="Redo (Ctrl+Shift+Z)">
          ↷ Redo
        </button>
        <button
          type="button"
          className={btn}
          aria-pressed={!panels}
          onClick={() => {
            setPanels((p) => !p);
            if (panels && !document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => {});
            if (!panels && document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
          }}
        >
          {panels ? "⛶ Full screen" : "Show panels"}
        </button>
        <span role="status" className={`max-w-56 truncate text-xs ${status.state === "error" ? "text-red-700" : "text-slate-500"}`} title={statusText}>
          {statusText}
        </span>
        <a href={`/admin/canvas/pages/${id}`} target="_blank" rel="noreferrer" className={btn}>
          Preview
        </a>
        {isPublished && (
          <a href={liveUrl} target="_blank" rel="noreferrer" className={btn}>
            View live
          </a>
        )}
        {isPublished && hasDraft && (
          <button type="button" className={btn} onClick={discard} disabled={busy}>
            Discard changes
          </button>
        )}
        <button type="button" onClick={publish} disabled={busy || status.state === "saving"} className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {busy ? "Publishing…" : isPublished ? (hasDraft ? "Publish changes" : "Published") : "Publish"}
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        {panels && (
          <aside className="w-64 shrink-0 border-r border-slate-200 bg-white">
            <Outline
              blocks={draft.blocks}
              selectedBlock={selectedBlock}
              onSelect={(i) => select(`blocks.${i}`, "block")}
              onMove={(from, to) => {
                setBlocks(moveItem(draft.blocks, [], from, to));
                select(`blocks.${to}`, "block");
              }}
              onDuplicate={(i) => {
                setBlocks(duplicateAt(draft.blocks, [], i));
                select(`blocks.${i + 1}`, "block");
              }}
              onRemove={(i) => {
                if (!confirm(`Delete the "${blockLabel(draft.blocks[i]!)}" section? (You can undo.)`)) return;
                setBlocks(removeAt(draft.blocks, [], i));
                select(null);
              }}
              onAdd={(value: BlockInput) => {
                const parsed = pageBlocksSchema.element.safeParse(value);
                if (!parsed.success) return;
                const at = selectedBlock !== null ? selectedBlock + 1 : draft.blocks.length;
                setBlocks(insertAt(draft.blocks, [], at, parsed.data));
                select(`blocks.${at}`, "block");
              }}
            />
          </aside>
        )}

        <main className="flex min-w-0 flex-1 justify-center overflow-auto p-3">
          <iframe
            ref={frame}
            src={`/admin/canvas/pages/${id}`}
            title="Page canvas"
            className="h-full rounded border border-slate-300 bg-white shadow-sm transition-[width] duration-200"
            style={{ width: DEVICES[device] }}
          />
        </main>

        {panels && (
          <aside className="w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-white" aria-label="Settings">
            {node ? (
              <div className="space-y-3 p-3">
                <div className="flex items-start justify-between gap-2">
                  <nav aria-label="Selection" className="min-w-0 text-xs text-slate-500">
                    <button type="button" className="hover:underline" onClick={() => select(null)}>
                      Page
                    </button>
                    {crumbs.map((c, i) => (
                      <span key={i}>
                        {" › "}
                        <button type="button" className="hover:underline" onClick={() => select(["blocks", ...node.path.slice(1, i + 2)].join("."), i === 0 ? "block" : "item")}>
                          {c}
                        </button>
                      </span>
                    ))}
                  </nav>
                  <button type="button" className="text-xs text-slate-500 hover:text-slate-900" onClick={() => select(null)} aria-label="Close">
                    ✕
                  </button>
                </div>
                {listParent && (
                  <div className="flex flex-wrap gap-1">
                    <button type="button" className={btn} disabled={listParent.index === 0} onClick={() => change(moveItem(draft, listParent.list, listParent.index, listParent.index - 1))}>
                      ↑ Move
                    </button>
                    <button type="button" className={btn} onClick={() => change(moveItem(draft, listParent.list, listParent.index, listParent.index + 1))}>
                      ↓ Move
                    </button>
                    <button type="button" className={btn} onClick={() => change(duplicateAt(draft, listParent.list, listParent.index))}>
                      Duplicate
                    </button>
                    <button type="button" className={`${btn} text-red-700`} onClick={removeSelected}>
                      Delete
                    </button>
                  </div>
                )}
                {status.state === "error" && status.path && <p className="rounded bg-red-50 px-2 py-1 text-xs text-red-700">{status.error} ({status.path})</p>}
                <SchemaForm
                  schema={node.schema}
                  value={node.value}
                  path={node.path.join(".")}
                  focus={selection?.kind === "text" ? selection.path : undefined}
                  colors={colors}
                  onChange={(v, mergeKey) => change(setAt(draft, node.path, v), { mergeKey })}
                />
              </div>
            ) : (
              <PageSettings draft={draft} isAdmin={isAdmin} error={status.state === "error" ? { error: status.error ?? "", path: status.path } : undefined} onChange={(d, mergeKey) => change(d, { mergeKey })} />
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
