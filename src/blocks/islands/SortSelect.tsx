"use client";

import { useId } from "react";

const OPTIONS = [
  { value: "rank", label: "Most Popular" },
  { value: "price", label: "Price (Lowest first)" },
  { value: "cal", label: "Calories (Lowest first)" },
] as const;

// Reorders the target grid's cards with CSS `order` (no DOM moves), by data-rank / data-price / data-cal.
function sortGrid(target: string, by: string) {
  const grid = document.getElementById(target);
  if (!grid) return;
  const cards = [...grid.querySelectorAll<HTMLElement>("[data-menu-item]")];
  const num = (el: HTMLElement) => {
    const v = Number(el.dataset[by]);
    return Number.isFinite(v) && el.dataset[by] !== undefined ? v : Number.MAX_SAFE_INTEGER;
  };
  cards.sort((a, b) => num(a) - num(b)).forEach((el, i) => (el.style.order = String(i)));
}

export function SortSelect({ target }: { target: string }) {
  const id = useId();
  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <label htmlFor={id}>Sort by:</label>
      <select
        id={id}
        defaultValue="rank"
        onChange={(e) => sortGrid(target, e.target.value)}
        className="rounded-lg bg-surface-lowest px-3 py-1.5 font-semibold text-fg shadow-sm outline-none focus:ring-2 focus:ring-primary"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
