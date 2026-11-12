export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

// The slug itself if free, else slug-2, slug-3, ...
export async function uniqueSlug(base: string, isTaken: (slug: string) => Promise<boolean>): Promise<string> {
  const slug = slugify(base) || "untitled";
  if (!(await isTaken(slug))) return slug;
  for (let i = 2; ; i++) {
    const candidate = `${slug}-${i}`;
    if (!(await isTaken(candidate))) return candidate;
  }
}
