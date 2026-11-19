// Upload paths relative to UPLOAD_DIR, e.g. "2026-11/abc-123.webp" or "starbucks/latte.jpg". Pure, shared by
// storage (disk) and site packages (zip entries), so neither can be tricked into writing outside the folder.

export const UPLOAD_SEGMENT = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9]+)?$/i;
export const IMAGE_EXTENSIONS = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif" } as const;

export function isSafeUploadPath(relativePath: string): boolean {
  const segments = relativePath.split("/");
  return segments.length > 0 && segments.length <= 6 && segments.every((s) => UPLOAD_SEGMENT.test(s));
}

export function imageMimeOf(relativePath: string): string | null {
  const dot = relativePath.lastIndexOf(".");
  const ext = dot < 0 ? "" : relativePath.slice(dot).toLowerCase();
  return (IMAGE_EXTENSIONS as Record<string, string>)[ext] ?? null;
}
