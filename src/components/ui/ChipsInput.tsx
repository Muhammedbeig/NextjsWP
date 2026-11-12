"use client";

import { useState } from "react";

// Type and press Enter (or comma) to add a chip; × removes it.
export function ChipsInput({
  label,
  value,
  onChange,
  placeholder,
  max = 30,
}: {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  max?: number;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const clean = draft.trim().replace(/,$/, "").slice(0, 40);
    if (clean && !value.some((v) => v.toLowerCase() === clean.toLowerCase()) && value.length < max) onChange([...value, clean]);
    setDraft("");
  };

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        <div className="mt-1 flex flex-wrap items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 focus-within:border-slate-500 focus-within:ring-2 focus-within:ring-slate-200">
          {value.map((chip) => (
            <span key={chip} className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-normal">
              {chip}
              <button
                type="button"
                aria-label={`Remove ${chip}`}
                onClick={() => onChange(value.filter((v) => v !== chip))}
                className="text-slate-500 hover:text-slate-900"
              >
                ×
              </button>
            </span>
          ))}
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                add();
              } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
            }}
            onBlur={add}
            placeholder={value.length ? "" : placeholder}
            className="min-w-24 flex-1 py-0.5 text-sm font-normal outline-none"
          />
        </div>
      </label>
    </div>
  );
}
