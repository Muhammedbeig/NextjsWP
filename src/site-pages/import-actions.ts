"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guard";
import { publishPageAction } from "./actions";
import { importJobState, startImportJob, type JobState } from "./import-job";

// Folder import as a server-side job (keeps running if the admin leaves the page).
export async function startFolderImportAction(names: string[]): Promise<{ started: boolean; state: JobState }> {
  const user = await requireRole("ADMIN", "EDITOR");
  const clean = names.map(String).filter((n) => /^Starbucks-[A-Za-z0-9-]+$/.test(n)).slice(0, 500);
  const started = clean.length > 0 && startImportJob(clean, user.id);
  return { started, state: importJobState() };
}

export async function importJobStatusAction(): Promise<JobState> {
  await requireRole("ADMIN", "EDITOR");
  return importJobState();
}

// Publish several pages (each is validated exactly like the editor's Publish button).
export async function publishManyAction(ids: string[]): Promise<{ published: number; errors: { id: string; error: string }[] }> {
  await requireRole("ADMIN", "EDITOR");
  const errors: { id: string; error: string }[] = [];
  let published = 0;
  for (const id of ids.slice(0, 500)) {
    const res = await publishPageAction(String(id));
    if (res.ok) published += 1;
    else errors.push({ id, error: res.error });
  }
  revalidatePath("/admin/pages");
  return { published, errors };
}
