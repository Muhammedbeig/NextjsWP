"use client";

import { useId } from "react";

// Shows only the target table's rows whose data-group matches the chosen option.
function filterRows(target: string, value: string) {
  for (const row of document.querySelectorAll<HTMLElement>(`#${CSS.escape(target)} tbody tr`)) {
    row.hidden = value !== "" && row.dataset.group !== value;
  }
}

export function TableFilter({
  target,
  label,
  allLabel,
  options,
}: {
  target: string;
  label: string;
  allLabel: string;
  options: { value: string; label: string }[];
}) {
  const id = useId();
  return (
    <div className="flex shrink-0 items-center gap-2 text-sm text-muted">
      <label htmlFor={id} className="whitespace-nowrap">
        {label}
      </label>
      <select
        id={id}
        defaultValue=""
        onChange={(e) => filterRows(target, e.target.value)}
        className="rounded-lg bg-surface-lowest px-3 py-1.5 font-semibold text-fg shadow-sm outline-none focus:ring-2 focus:ring-primary"
      >
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
