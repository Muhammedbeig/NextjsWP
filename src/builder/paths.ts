// Immutable edits on page JSON by path, e.g. "3.items.2.name" (block 3, its third item, the name).
// Pure; used by the editor for every change so undo/redo can keep whole snapshots.

export type Path = (string | number)[];

export function parsePath(path: string): Path {
  if (!/^[A-Za-z0-9_.-]{1,200}$/.test(path)) throw new Error(`Invalid path: ${path.slice(0, 60)}`);
  return path.split(".").map((p) => (/^\d+$/.test(p) ? Number(p) : p));
}

export const pathKey = (path: Path) => path.join(".");

const isIndex = (k: string | number): k is number => typeof k === "number";

export function getAt(root: unknown, path: Path): unknown {
  let cur = root;
  for (const k of path) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[k];
  }
  return cur;
}

function cloneShallow(value: unknown, key: string | number): Record<string | number, unknown> | unknown[] {
  if (Array.isArray(value)) return [...value];
  if (value && typeof value === "object") return { ...(value as object) };
  return isIndex(key) ? [] : {};
}

// Returns a copy of root with the value at path replaced (undefined deletes an object key).
export function setAt<T>(root: T, path: Path, value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path as [string | number, ...Path];
  const copy = cloneShallow(root, head) as Record<string | number, unknown>;
  const next = setAt(copy[head], rest, value);
  if (next === undefined && !Array.isArray(copy)) delete copy[head];
  else copy[head] = next;
  return copy as T;
}

function updateList<T>(root: T, listPath: Path, change: (list: unknown[]) => unknown[]): T {
  const list = getAt(root, listPath);
  return setAt(root, listPath, change(Array.isArray(list) ? [...list] : []));
}

export function insertAt<T>(root: T, listPath: Path, index: number, item: unknown): T {
  return updateList(root, listPath, (l) => {
    l.splice(Math.max(0, Math.min(index, l.length)), 0, item);
    return l;
  });
}

export function removeAt<T>(root: T, listPath: Path, index: number): T {
  return updateList(root, listPath, (l) => {
    l.splice(index, 1);
    return l;
  });
}

export function moveItem<T>(root: T, listPath: Path, from: number, to: number): T {
  return updateList(root, listPath, (l) => {
    if (from < 0 || from >= l.length) return l;
    const [item] = l.splice(from, 1);
    l.splice(Math.max(0, Math.min(to, l.length)), 0, item);
    return l;
  });
}

export function duplicateAt<T>(root: T, listPath: Path, index: number): T {
  const item = getAt(root, [...listPath, index]);
  return item === undefined ? root : insertAt(root, listPath, index + 1, structuredClone(item));
}
