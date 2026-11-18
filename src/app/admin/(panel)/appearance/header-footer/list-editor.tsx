"use client";

import { ui } from "@/components/ui/styles";

// Add / remove / reorder rows of a small list (announcement items, actions, footer columns).
export function ListEditor<T>({
  items,
  onChange,
  render,
  create,
  max,
  addLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  create: () => T;
  max: number;
  addLabel: string;
}) {
  const move = (i: number, d: number) => {
    const next = [...items];
    const [row] = next.splice(i, 1);
    next.splice(i + d, 0, row!);
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="rounded border border-slate-200 p-2">
          <div className="mb-1 flex justify-end gap-1 text-xs">
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="px-1 disabled:opacity-30">↑</button>
            <button type="button" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="px-1 disabled:opacity-30">↓</button>
            <button type="button" aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))} className="px-1 hover:text-red-600">×</button>
          </div>
          <div className="space-y-2">{render(item, (patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it))), i)}</div>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, create()])} className={`${ui.button} w-full`}>
          + {addLabel}
        </button>
      )}
    </div>
  );
}
