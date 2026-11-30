"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ui } from "@/components/ui/styles";
import { importJobStatusAction, startFolderImportAction } from "@/site-pages/import-actions";
import type { JobState } from "@/site-pages/import-job";

type Line = { name: string; state: "waiting" | "working" | "done" | "error"; text?: string };

function Log({ lines }: { lines: Line[] }) {
  if (!lines.length) return null;
  const done = lines.filter((l) => l.state === "done").length;
  const failed = lines.filter((l) => l.state === "error").length;
  return (
    <div className="mt-3">
      <p role="status" className="text-sm font-medium">
        {done} imported{failed ? `, ${failed} failed` : ""} of {lines.length}
      </p>
      <ul className="mt-1 max-h-60 space-y-0.5 overflow-y-auto rounded border border-slate-200 bg-slate-50 p-2 text-xs">
        {lines.map((l) => (
          <li key={l.name} className={l.state === "error" ? "text-red-700" : l.state === "done" ? "text-emerald-800" : "text-slate-500"}>
            {l.state === "done" ? "✓" : l.state === "error" ? "✕" : l.state === "working" ? "…" : "·"} {l.name}
            {l.text ? ` — ${l.text}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Import page exports as drafts: upload *-Package.zip files, or (development) pick from the server's IMPORT_DIR.
export function ImportPanel({ folderPages, initialJob }: { folderPages: { name: string; slug: string; title: string }[]; initialJob: JobState }) {
  const router = useRouter();
  const [open, setOpen] = useState(initialJob.lines.length > 0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [lines, setLines] = useState<Line[]>(initialJob.lines);
  const [busy, setBusy] = useState(initialJob.running);

  const run = async (items: string[], job: (name: string) => Promise<{ ok: boolean; text: string }>) => {
    setBusy(true);
    setLines(items.map((name) => ({ name, state: "waiting" })));
    for (const name of items) {
      setLines((ls) => ls.map((l) => (l.name === name ? { ...l, state: "working" } : l)));
      const res = await job(name).catch(() => ({ ok: false, text: "Network error" }));
      setLines((ls) => ls.map((l) => (l.name === name ? { name, state: res.ok ? "done" : "error", text: res.text } : l)));
    }
    setBusy(false);
    router.refresh();
  };

  // Folder imports run on the server; this page only follows the progress (also after a reload).
  const [jobRunning, setJobRunning] = useState(initialJob.running);
  const poll = useCallback(async (): Promise<boolean> => {
    const state = await importJobStatusAction();
    if (!state.lines.length) return false;
    setOpen(true);
    setLines(state.lines);
    setJobRunning(state.running);
    setBusy(state.running);
    return state.running;
  }, []);

  useEffect(() => {
    if (!jobRunning) return;
    const timer = setInterval(() => {
      void poll().then((running) => {
        if (!running) router.refresh();
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [jobRunning, poll, router]);

  const fromFolder = async () => {
    setBusy(true);
    const res = await startFolderImportAction([...selected]);
    setLines(res.state.lines);
    setJobRunning(res.state.running);
  };

  const fromFiles = (files: File[]) => {
    const byName = new Map(files.map((f) => [f.name, f]));
    void run([...byName.keys()], async (name) => {
      const body = new FormData();
      body.set("file", byName.get(name)!);
      const res = await fetch("/api/page-import", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { error?: string; slug?: string; cards?: number; images?: number };
      return res.ok ? { ok: true, text: `/${data.slug} · ${data.cards} cards · ${data.images} images` } : { ok: false, text: data.error ?? `HTTP ${res.status}` };
    });
  };

  return (
    <section className={ui.card} aria-labelledby="import-h">
      <div className="flex items-center justify-between">
        <h2 id="import-h" className="text-base font-semibold">
          Import pages
        </h2>
        <button type="button" className={ui.button} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Import…"}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-4 text-sm">
          <p className={ui.muted}>Imported pages arrive as drafts at their own URL. Review them in the editor, then publish.</p>
          <label className="block">
            <span className={ui.label}>Upload page packages (Starbucks-…-Package.zip, several at once)</span>
            <input
              type="file"
              multiple
              accept=".zip,application/zip"
              disabled={busy}
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                if (files.length) fromFiles(files);
              }}
            />
          </label>
          {folderPages.length > 0 && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className={ui.label}>Or import from the server folder ({folderPages.length} pages found)</span>
                <span className="flex gap-2">
                  <button type="button" className={ui.button} disabled={busy} onClick={() => setSelected(new Set(folderPages.map((p) => p.name)))}>
                    Select all
                  </button>
                  <button type="button" className={ui.button} disabled={busy} onClick={() => setSelected(new Set())}>
                    Clear
                  </button>
                </span>
              </div>
              <ul className="grid max-h-64 grid-cols-1 gap-1 overflow-y-auto rounded border border-slate-200 p-2 sm:grid-cols-2">
                {folderPages.map((p) => (
                  <li key={p.name}>
                    <label className="flex items-start gap-2 text-xs">
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={selected.has(p.name)}
                        onChange={(e) =>
                          setSelected((s) => {
                            const next = new Set(s);
                            if (e.target.checked) next.add(p.name);
                            else next.delete(p.name);
                            return next;
                          })
                        }
                      />
                      <span>
                        <span className="block font-medium">{p.title}</span>
                        <span className="text-slate-500">/{p.slug}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <button type="button" className={`${ui.primary} mt-2`} disabled={busy || !selected.size} onClick={() => void fromFolder()}>
                {busy ? "Importing…" : `Import ${selected.size} selected`}
              </button>
            </div>
          )}
          <Log lines={lines} />
        </div>
      )}
    </section>
  );
}
