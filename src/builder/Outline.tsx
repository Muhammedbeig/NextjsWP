"use client";

import { useState } from "react";
import type { Block, BlockInput } from "@/blocks/schema";
import { BLOCK_PRESETS } from "./presets";

const small = "rounded px-1 text-xs text-slate-500 hover:bg-slate-200 hover:text-slate-900 disabled:opacity-30";

export const blockLabel = (b: Block) => BLOCK_PRESETS.find((p) => p.type === b.type)?.label ?? b.type;

// The page's sections in order: select, drag to reorder, move, duplicate, delete, and add new sections.
export function Outline({
  blocks,
  selectedBlock,
  onSelect,
  onMove,
  onDuplicate,
  onRemove,
  onAdd,
}: {
  blocks: Block[];
  selectedBlock: number | null;
  onSelect: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onDuplicate: (index: number) => void;
  onRemove: (index: number) => void;
  onAdd: (value: BlockInput) => void;
}) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [library, setLibrary] = useState(false);

  return (
    <nav aria-label="Page outline" className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
        <h2 className="text-sm font-semibold">Sections</h2>
        <button type="button" onClick={() => setLibrary((v) => !v)} aria-expanded={library} className="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white hover:bg-blue-700">
          + Add section
        </button>
      </div>
      {library && (
        <ul className="max-h-[50vh] space-y-1 overflow-y-auto border-b border-slate-200 bg-slate-50 p-2">
          {BLOCK_PRESETS.map((p) => (
            <li key={p.type}>
              <button
                type="button"
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-left hover:border-blue-400"
                onClick={() => {
                  onAdd(structuredClone(p.value));
                  setLibrary(false);
                }}
              >
                <span className="block text-sm font-medium">{p.label}</span>
                <span className="block text-xs text-slate-500">{p.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <ol className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
        {blocks.map((b, i) => {
          const title = "title" in b && b.title ? b.title : "";
          return (
            <li
              key={i}
              draggable
              onDragStart={(e) => {
                setDragging(i);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(i);
              }}
              onDragEnd={() => {
                setDragging(null);
                setOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging !== null && dragging !== i) onMove(dragging, i);
                setDragging(null);
                setOver(null);
              }}
              className={`group flex items-center gap-1 rounded px-1.5 py-1 text-sm ${selectedBlock === i ? "bg-blue-100 text-blue-900" : "hover:bg-slate-100"} ${over === i && dragging !== null && dragging !== i ? "ring-2 ring-blue-400" : ""}`}
            >
              <span aria-hidden className="cursor-grab select-none text-slate-400">⋮⋮</span>
              <button type="button" onClick={() => onSelect(i)} className="min-w-0 flex-1 text-left">
                <span className="block truncate font-medium">{blockLabel(b)}</span>
                {title && <span className="block truncate text-xs text-slate-500">{title}</span>}
              </button>
              <span className="flex shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                <button type="button" className={small} aria-label="Move up" disabled={i === 0} onClick={() => onMove(i, i - 1)}>
                  ↑
                </button>
                <button type="button" className={small} aria-label="Move down" disabled={i === blocks.length - 1} onClick={() => onMove(i, i + 1)}>
                  ↓
                </button>
                <button type="button" className={small} aria-label="Duplicate section" onClick={() => onDuplicate(i)}>
                  ⧉
                </button>
                <button type="button" className={`${small} hover:text-red-700`} aria-label="Delete section" onClick={() => onRemove(i)}>
                  ✕
                </button>
              </span>
            </li>
          );
        })}
        {blocks.length === 0 && <li className="px-2 py-4 text-sm text-slate-500">No sections yet. Click “Add section”.</li>}
      </ol>
    </nav>
  );
}
