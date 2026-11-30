import "server-only";
import { revalidatePath } from "next/cache";
import { ImportError } from "@/importers/starbucks/homepage";
import { importPage, sourceFromFolder } from "./import-page";

// One folder import at a time, run on the server so it keeps going when the admin leaves the page.
// In-memory (per process): enough for an admin task; the Pages screen polls it.

export type JobLine = { name: string; state: "waiting" | "working" | "done" | "error"; text?: string };
export type JobState = { running: boolean; startedAt: string | null; lines: JobLine[] };

const g = globalThis as unknown as { pageImportJob?: JobState };
const job = (): JobState => (g.pageImportJob ??= { running: false, startedAt: null, lines: [] });

export function importJobState(): JobState {
  const j = job();
  return { running: j.running, startedAt: j.startedAt, lines: j.lines.map((l) => ({ ...l })) };
}

export function startImportJob(names: string[], userId: string): boolean {
  const j = job();
  if (j.running) return false;
  j.running = true;
  j.startedAt = new Date().toISOString();
  j.lines = names.map((name) => ({ name, state: "waiting" }));
  void (async () => {
    for (const line of j.lines) {
      line.state = "working";
      try {
        const r = await importPage(await sourceFromFolder(line.name), userId);
        line.state = "done";
        line.text = `/${r.slug} · ${r.cards} cards · ${r.images} images${r.replaced ? " · draft replaced" : ""}`;
      } catch (error) {
        line.state = "error";
        line.text = error instanceof ImportError ? error.message : "Import failed";
        if (!(error instanceof ImportError)) console.error(`Page import ${line.name} failed`, error);
      }
    }
    j.running = false;
    try {
      revalidatePath("/admin/pages");
    } catch {
      // outside a request: the next page load shows the new pages anyway
    }
  })();
  return true;
}
