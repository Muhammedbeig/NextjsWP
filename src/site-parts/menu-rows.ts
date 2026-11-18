import type { MenuItem } from "./menus";

// The menu editor works on a flat list with depth (0 = item, 1 = sub-item); menus are stored nested.

export type MenuRow = { label: string; href: string; depth: 0 | 1 };

export function toRows(items: MenuItem[]): MenuRow[] {
  return items.flatMap((item) => [
    { label: item.label, href: item.href ?? "", depth: 0 as const },
    ...(item.children ?? []).map((c) => ({ label: c.label, href: c.href ?? "", depth: 1 as const })),
  ]);
}

export function toItems(rows: MenuRow[]): MenuItem[] {
  const items: MenuItem[] = [];
  for (const row of rows) {
    const entry = { label: row.label.trim(), ...(row.href.trim() ? { href: row.href.trim() } : {}) };
    const parent = items.at(-1);
    if (row.depth === 1 && parent) (parent.children ??= []).push(entry);
    else items.push(entry);
  }
  return items;
}
