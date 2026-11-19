"use client";

import { useCallback, useState } from "react";

type Chip = { label: string; groups: string[] };
type Count = { shown: number; total: number };

// Shows only the product cards on this page that match, and hides sections left empty.
// Cards carry data-menu-item, data-name (lowercase) and data-group; sections carry data-menu-section.
function applyFilter(query: string, groups: string[]): Count {
  const q = query.trim().toLowerCase();
  const active = q !== "" || groups.length > 0;
  let shown = 0;
  let total = 0;
  for (const el of document.querySelectorAll<HTMLElement>("[data-menu-item]")) {
    const match = (!groups.length || groups.includes(el.dataset.group ?? "")) && (!q || (el.dataset.name ?? "").includes(q));
    el.hidden = !match;
    if (el.dataset.count !== "false") {
      total += 1;
      if (match) shown += 1;
    }
  }
  for (const section of document.querySelectorAll<HTMLElement>("[data-menu-section]")) {
    section.hidden = active && !section.querySelector("[data-menu-item]:not([hidden])");
  }
  return { shown, total };
}

// Hero search + chips. Also reads ?q= so the header search can send visitors here.
export function MenuFilter({ placeholder, chips, allLabel }: { placeholder: string; chips: Chip[]; allLabel: string }) {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState(0);
  const [count, setCount] = useState<Count | null>(null);
  const allChips = [{ label: "All Items", groups: [] as string[] }, ...chips];

  const update = (q: string, c: number) => {
    setQuery(q);
    setChip(c);
    setCount(applyFilter(q, allChips[c]?.groups ?? []));
  };

  const onMount = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const q = (new URLSearchParams(window.location.search).get("q") ?? "").slice(0, 100);
    setQuery(q);
    setCount(applyFilter(q, []));
  }, []);

  const label = !count ? "" : count.shown === count.total ? `${allLabel} ${count.total}` : `${count.shown} of ${count.total}`;

  return (
    <div ref={onMount} className="mb-6 rounded-2xl bg-surface-lowest p-4 shadow-lg">
      <div className="relative mb-4 flex items-center">
        <span aria-hidden className="material-symbols-outlined absolute left-4 text-[22px] text-outline">
          search
        </span>
        <label htmlFor="menu-filter" className="sr-only">
          Search the menu
        </label>
        <input
          id="menu-filter"
          type="search"
          value={query}
          onChange={(e) => update(e.target.value, chip)}
          placeholder={placeholder}
          className="w-full rounded-xl bg-surface-low py-3.5 pl-12 pr-4 text-sm text-fg outline-none placeholder:text-outline focus:bg-surface-lowest focus:ring-2 focus:ring-primary sm:pr-36"
        />
        <span aria-hidden className="absolute right-3.5 hidden rounded-full bg-surface-mid px-2.5 py-1 text-xs font-bold text-secondary sm:inline-block">
          {label}
        </span>
      </div>
      <div role="group" aria-label="Filter by category" className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {allChips.map((c, i) => (
          <button
            key={c.label}
            type="button"
            aria-pressed={chip === i}
            onClick={() => update(query, i)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${chip === i ? "bg-primary text-on-primary shadow-sm" : "bg-surface-low text-fg hover:bg-surface-mid"}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {label}
      </p>
    </div>
  );
}
