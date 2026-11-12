// URL rules from SPEC.md §16: http, https, mailto, tel, relative paths and #anchors only.
export function isSafeUrl(url: string): boolean {
  const value = url.trim();
  if (!value) return false;
  if (value.startsWith("#")) return true;
  if (value.startsWith("/")) return !value.startsWith("//") && !value.startsWith("/\\");
  return /^(https?:\/\/|mailto:|tel:)/i.test(value);
}

export function siteUrl(path = ""): string {
  const base = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  return `${base}${path}`;
}
