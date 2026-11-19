import "server-only";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_SEGMENT } from "./upload-path";

// Local disk storage under UPLOAD_DIR (default ./uploads), served at /uploads/*. The seam for S3 later.

// turbopackIgnore: uploads are runtime data, not files to trace into the build.
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "uploads");

// In production the server's working folder is the built app, which a redeploy replaces.
if (process.env.NODE_ENV === "production" && !path.isAbsolute(process.env.UPLOAD_DIR ?? "")) {
  console.error(`UPLOAD_DIR should be an absolute folder outside the app in production; uploads now go to ${ROOT} and may be lost on redeploy.`);
}

export async function saveUpload(relativePath: string, data: Buffer): Promise<string> {
  const target = resolveUpload(relativePath.split("/"));
  if (!target) throw new Error(`Invalid upload path: ${relativePath}`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
  return `/uploads/${relativePath}`;
}

export function resolveUpload(segments: string[]): string | null {
  if (segments.length === 0 || segments.some((s) => !UPLOAD_SEGMENT.test(s))) return null;
  const target = path.resolve(/*turbopackIgnore: true*/ ROOT, ...segments);
  return target.startsWith(ROOT + path.sep) ? target : null;
}

export function readUpload(file: string): Promise<Buffer> {
  return readFile(file);
}

// Every stored file as a relative path ("2026-11/abc.webp"). Skips anything that isn't a valid upload path.
export async function listUploads(): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string, prefix: string[]) {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!UPLOAD_SEGMENT.test(e.name)) continue;
      if (e.isDirectory()) await walk(path.join(dir, e.name), [...prefix, e.name]);
      else if (e.isFile()) out.push([...prefix, e.name].join("/"));
    }
  }
  await walk(ROOT, []);
  return out.sort();
}

// Replaces the whole upload folder: writes the new files beside it, then swaps the folders.
export async function replaceUploads(files: Map<string, Uint8Array>): Promise<void> {
  const stamp = Date.now();
  const next = `${ROOT}.next-${stamp}`;
  const old = `${ROOT}.old-${stamp}`;
  await mkdir(next, { recursive: true });
  try {
    for (const [relativePath, data] of files) {
      const segments = relativePath.split("/");
      if (segments.some((s) => !UPLOAD_SEGMENT.test(s))) throw new Error(`Invalid upload path: ${relativePath}`);
      const target = path.join(next, ...segments);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, data);
    }
  } catch (error) {
    await rm(next, { recursive: true, force: true });
    throw error;
  }
  let hadOld = true;
  try {
    await rename(ROOT, old);
  } catch {
    hadOld = false; // no upload folder yet
  }
  await rename(next, ROOT);
  if (hadOld) await rm(old, { recursive: true, force: true });
}
