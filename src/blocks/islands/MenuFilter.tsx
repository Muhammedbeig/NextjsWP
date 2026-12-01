"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

type Chip = { label: string; groups: string[] };
type Count = { shown: number; total: number };
type SortMode = "default" | "price-asc" | "price-desc" | "cal-asc" | "cal-desc" | "name-asc";
type QuickHit = { name: string; calories?: number; price?: string; img?: string; group?: string; el: HTMLElement };

type FilterState = {
  query: string;
  chip: number;
  size: string;
  maxPrice: number | null;
  maxCal: number | null;
  sort: SortMode;
};

const INITIAL: FilterState = { query: "", chip: 0, size: "", maxPrice: null, maxCal: null, sort: "default" };
const SIZES = ["", "short", "tall", "grande", "venti", "trenta"] as const;
const PRICE_CAPS = [null, 4, 5, 6, 7] as const;
const CAL_CAPS = [null, 100, 200, 300, 450] as const;

function applyAdvancedFilter(state: FilterState, groups: string[]): { count: Count; hits: QuickHit[] } {
  const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const active = Boolean(tokens.length || groups.length || state.size || state.maxPrice !== null || state.maxCal !== null);
  let shown = 0;
  let total = 0;
  const hits: QuickHit[] = [];
  const seenHit = new Set<string>();

  for (const el of document.querySelectorAll<HTMLElement>("[data-menu-item]")) {
    const hay = el.dataset.search ?? el.dataset.name ?? "";
    const sizes = (el.dataset.sizes ?? "").split(",").filter(Boolean);
    const price = el.dataset.price !== undefined ? Number(el.dataset.price) : null;
    const cal = el.dataset.cal !== undefined ? Number(el.dataset.cal) : null;

    const matchGroup = !groups.length || groups.includes(el.dataset.group ?? "");
    const matchText = !tokens.length || tokens.every((tok) => hay.includes(tok));
    const matchSize = !state.size || sizes.includes(state.size);
    const matchPrice = state.maxPrice === null || (price !== null && Number.isFinite(price) && price <= state.maxPrice);
    const matchCal = state.maxCal === null || (cal !== null && Number.isFinite(cal) && cal <= state.maxCal);

    const match = matchGroup && matchText && matchSize && matchPrice && matchCal;
    el.hidden = !match;

    if (el.dataset.count !== "false") {
      total += 1;
      if (match) shown += 1;
    }
    if (match && tokens.length && hits.length < 6) {
      const name = el.dataset.label ?? el.dataset.name ?? "";
      if (name && !seenHit.has(name)) {
        seenHit.add(name);
        hits.push({
          name,
          calories: cal !== null && Number.isFinite(cal) ? cal : undefined,
          price: el.dataset.priceText,
          img: el.dataset.img,
          group: el.dataset.group,
          el,
        });
      }
    }
  }

  // Sort cards inside every visible product grid
  for (const grid of document.querySelectorAll<HTMLElement>("[id^='grid-']")) {
    const cards = [...grid.querySelectorAll<HTMLElement>("[data-menu-item]")];
    if (state.sort === "default") {
      cards.forEach((c) => (c.style.order = ""));
      continue;
    }
    const num = (el: HTMLElement, key: "price" | "cal", fallback: number) => {
      const v = Number(el.dataset[key]);
      return Number.isFinite(v) && el.dataset[key] !== undefined ? v : fallback;
    };
    cards.sort((a, b) => {
      switch (state.sort) {
        case "price-asc":
          return num(a, "price", 1e9) - num(b, "price", 1e9);
        case "price-desc":
          return num(b, "price", -1) - num(a, "price", -1);
        case "cal-asc":
          return num(a, "cal", 1e9) - num(b, "cal", 1e9);
        case "cal-desc":
          return num(b, "cal", -1) - num(a, "cal", -1);
        case "name-asc":
          return (a.dataset.name ?? "").localeCompare(b.dataset.name ?? "");
        default:
          return 0;
      }
    });
    cards.forEach((c, i) => (c.style.order = String(i)));
  }

  for (const section of document.querySelectorAll<HTMLElement>("[data-menu-section]")) {
    section.hidden = active && !section.querySelector("[data-menu-item]:not([hidden])");
  }
  return { count: { shown, total }, hits };
}

// Advanced Hero search, multi-facet filters (category, size, max price, max calories, global sort), and quick-jump dropdown.
export function MenuFilter({ placeholder, chips, allLabel }: { placeholder: string; chips: Chip[]; allLabel: string }) {
  const [state, setState] = useState<FilterState>(INITIAL);
  const [count, setCount] = useState<Count | null>(null);
  const [hits, setHits] = useState<QuickHit[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const sortId = useId();
  const allChips = useMemo(() => [{ label: "All Items", groups: [] as string[] }, ...chips], [chips]);

  const apply = useCallback(
    (next: FilterState) => {
      setState(next);
      const res = applyAdvancedFilter(next, allChips[next.chip]?.groups ?? []);
      setCount(res.count);
      setHits(res.hits);
    },
    [allChips],
  );

  const onMount = useCallback(
    (el: HTMLDivElement | null) => {
      boxRef.current = el;
      if (!el) return;
      const params = new URLSearchParams(window.location.search);
      const q = (params.get("q") ?? "").slice(0, 100);
      apply({ ...INITIAL, query: q });
    },
    [apply],
  );

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpenDropdown(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  const activeFiltersCount =
    (state.chip > 0 ? 1 : 0) + (state.size ? 1 : 0) + (state.maxPrice !== null ? 1 : 0) + (state.maxCal !== null ? 1 : 0) + (state.sort !== "default" ? 1 : 0);
  const hasAny = Boolean(state.query.trim() || activeFiltersCount > 0);
  const countLabel = !count ? "" : count.shown === count.total ? `${allLabel} ${count.total}` : `${count.shown} of ${count.total}`;

  const jumpToCard = (hit: QuickHit) => {
    setOpenDropdown(false);
    hit.el.scrollIntoView({ behavior: "smooth", block: "center" });
    hit.el.classList.add("ring-2", "ring-primary", "ring-offset-2");
    window.setTimeout(() => hit.el.classList.remove("ring-2", "ring-primary", "ring-offset-2"), 1800);
  };

  return (
    <div ref={onMount} className="relative z-20 mb-6 rounded-2xl bg-surface-lowest p-4 shadow-lg">
      <div className="relative z-30 mb-3 flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <div className="flex min-w-0 flex-1 items-center rounded-xl bg-surface-low transition focus-within:bg-surface-lowest focus-within:ring-2 focus-within:ring-primary">
          <span aria-hidden className="material-symbols-outlined ml-3.5 shrink-0 text-[22px] text-outline">
            search
          </span>
          <label htmlFor="menu-filter" className="sr-only">
            Search drinks, food, sizes, or ingredients
          </label>
          <input
            id="menu-filter"
            type="search"
            value={state.query}
            onFocus={() => setOpenDropdown(true)}
            onChange={(e) => {
              setOpenDropdown(true);
              apply({ ...state, query: e.target.value });
            }}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent py-3.5 pl-2.5 pr-3 text-sm text-fg outline-none placeholder:text-outline"
          />
          {countLabel && (
            <span aria-hidden className="mr-2.5 hidden shrink-0 whitespace-nowrap rounded-full bg-surface-mid px-2.5 py-1 text-xs font-bold text-secondary sm:inline-block">
              {countLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          aria-expanded={showFilters}
          onClick={() => setShowFilters((v) => !v)}
          className={`inline-flex h-[48px] shrink-0 items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition ${
            showFilters || activeFiltersCount > 0 ? "border-primary bg-primary/10 text-primary" : "border-line bg-surface-low text-fg hover:bg-surface-mid"
          }`}
        >
          <span aria-hidden className="material-symbols-outlined text-[18px]">
            tune
          </span>
          <span>Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}</span>
        </button>

        {hasAny && (
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(false);
              apply(INITIAL);
            }}
            className="inline-flex h-[48px] shrink-0 items-center rounded-xl border border-line bg-surface-lowest px-3.5 text-xs font-semibold text-muted hover:border-primary hover:text-primary"
          >
            Reset
          </button>
        )}

        {openDropdown && state.query.trim().length >= 2 && hits.length > 0 && (
          <div className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-line bg-surface-lowest shadow-xl">
            <div className="flex items-center justify-between border-b border-surface-mid bg-surface-low px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-secondary">
              <span>Quick jump ({count?.shown ?? hits.length} matching)</span>
              <button type="button" onClick={() => setOpenDropdown(false)} className="text-primary hover:underline">
                Show all below
              </button>
            </div>
            <ul className="max-h-80 divide-y divide-surface-mid overflow-y-auto bg-surface-lowest">
              {hits.map((h) => (
                <li key={h.name}>
                  <button
                    type="button"
                    onClick={() => jumpToCard(h)}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-surface-low"
                  >
                    {h.img && (
                      // eslint-disable-next-line @next/next/no-img-element -- quick-jump thumbnail
                      <img src={h.img} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-surface-low object-contain" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-fg">{h.name}</span>
                      <span className="block text-xs text-muted">{h.group?.replace(/-/g, " ") ?? "Menu item"}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs font-semibold">
                      {h.calories !== undefined && <span className="rounded-full bg-surface-mid px-2 py-0.5 text-secondary">{h.calories} Cal</span>}
                      {h.price && <span className="tabular text-primary">{h.price}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Category pills */}
      <div role="group" aria-label="Filter by category" className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {allChips.map((c, i) => (
          <button
            key={c.label}
            type="button"
            aria-pressed={state.chip === i}
            onClick={() => apply({ ...state, chip: i })}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              state.chip === i ? "bg-primary text-on-primary shadow-sm" : "bg-surface-low text-fg hover:bg-surface-mid"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Advanced Filters Drawer */}
      {showFilters && (
        <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-line bg-surface-low p-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary">Cup Size Available</p>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((sz) => (
                <button
                  key={sz || "all"}
                  type="button"
                  aria-pressed={state.size === sz}
                  onClick={() => apply({ ...state, size: sz })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                    state.size === sz ? "bg-primary text-on-primary" : "bg-surface-lowest text-fg hover:bg-surface-mid"
                  }`}
                >
                  {sz || "Any"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary">Max Grande Price</p>
            <div className="flex flex-wrap gap-1.5">
              {PRICE_CAPS.map((cap) => (
                <button
                  key={cap ?? "any"}
                  type="button"
                  aria-pressed={state.maxPrice === cap}
                  onClick={() => apply({ ...state, maxPrice: cap })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    state.maxPrice === cap ? "bg-primary text-on-primary" : "bg-surface-lowest text-fg hover:bg-surface-mid"
                  }`}
                >
                  {cap === null ? "Any" : `Under $${cap}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary">Max Calories</p>
            <div className="flex flex-wrap gap-1.5">
              {CAL_CAPS.map((cap) => (
                <button
                  key={cap ?? "any"}
                  type="button"
                  aria-pressed={state.maxCal === cap}
                  onClick={() => apply({ ...state, maxCal: cap })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    state.maxCal === cap ? "bg-primary text-on-primary" : "bg-surface-lowest text-fg hover:bg-surface-mid"
                  }`}
                >
                  {cap === null ? "Any" : `≤ ${cap}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor={sortId} className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-secondary">
              Sort Menu Cards
            </label>
            <select
              id={sortId}
              value={state.sort}
              onChange={(e) => apply({ ...state, sort: e.target.value as SortMode })}
              className="w-full rounded-lg border border-line bg-surface-lowest px-3 py-1.5 text-xs font-semibold text-fg outline-none focus:border-primary"
            >
              <option value="default">Default Order</option>
              <option value="price-asc">Price (Lowest first)</option>
              <option value="price-desc">Price (Highest first)</option>
              <option value="cal-asc">Calories (Lowest first)</option>
              <option value="cal-desc">Calories (Highest first)</option>
              <option value="name-asc">Name (A → Z)</option>
            </select>
          </div>
        </div>
      )}

      {/* Empty state notice when active filters match 0 items */}
      {count && count.shown === 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-low px-4 py-3 text-sm">
          <span className="text-fg">No drinks or food items matched those search &amp; filter criteria.</span>
          <button
            type="button"
            onClick={() => apply(INITIAL)}
            className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary hover:opacity-90"
          >
            Reset all filters
          </button>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {countLabel}
      </p>
    </div>
  );
}
