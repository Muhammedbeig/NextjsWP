// Where to go after login: only admin paths on this site, never the login page itself.
export function safeNext(next: unknown): string {
  if (typeof next !== "string") return "/admin";
  let url: URL;
  try {
    url = new URL(next, "http://local.invalid");
  } catch {
    return "/admin";
  }
  if (url.origin !== "http://local.invalid" || !next.startsWith("/") || next.startsWith("//")) return "/admin";
  const { pathname } = url;
  if (pathname !== "/admin" && !pathname.startsWith("/admin/")) return "/admin";
  if (pathname === "/admin/login") return "/admin";
  return pathname + url.search;
}
