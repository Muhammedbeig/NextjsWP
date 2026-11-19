// Undo/redo of whole snapshots (pages are small JSON; sharing unchanged branches keeps it cheap).

export type History<T> = { past: T[]; present: T; future: T[] };

export const LIMIT = 100;

export const createHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] });

// Typing in one field merges into one step when `merge` is true (same field, within the editor's window).
export function push<T>(h: History<T>, next: T, merge = false): History<T> {
  if (Object.is(next, h.present)) return h;
  if (merge && h.past.length) return { past: h.past, present: next, future: [] };
  return { past: [...h.past, h.present].slice(-LIMIT), present: next, future: [] };
}

export function undo<T>(h: History<T>): History<T> {
  const prev = h.past.at(-1);
  if (prev === undefined) return h;
  return { past: h.past.slice(0, -1), present: prev, future: [h.present, ...h.future] };
}

export function redo<T>(h: History<T>): History<T> {
  const [next, ...future] = h.future;
  if (next === undefined) return h;
  return { past: [...h.past, h.present].slice(-LIMIT), present: next, future };
}
