import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Local disk storage under UPLOAD_DIR (default ./uploads), served at /uploads/*. The seam for S3 later.

// turbopackIgnore: uploads are runtime data, not files to trace into the build.
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "uploads");
const SEGMENT = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9]+)?$/i;

export async function saveUpload(relativePath: string, data: Buffer): Promise<string> {
  const target = resolveUpload(relativePath.split("/"));
  if (!target) throw new Error(`Invalid upload path: ${relativePath}`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
  return `/uploads/${relativePath}`;
}

export function resolveUpload(segments: string[]): string | null {
  if (segments.length === 0 || segments.some((s) => !SEGMENT.test(s))) return null;
  const target = path.resolve(/*turbopackIgnore: true*/ ROOT, ...segments);
  return target.startsWith(ROOT + path.sep) ? target : null;
}

export function readUpload(file: string): Promise<Buffer> {
  return readFile(file);
}
