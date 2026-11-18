"use client";

import { HEX, ICON_NAME, type IconValue, type Visibility } from "@/theme/values";

// Small form controls shared by the appearance screens.

export const small = "rounded border border-slate-300 bg-white px-2 py-1 text-sm outline-none focus:border-slate-500";

export function Section({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="border-b border-slate-200">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold hover:bg-slate-50">{title}</summary>
      <div className="space-y-4 px-4 pb-5">{children}</div>
    </details>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

// Native color picker plus a hex field. Short (#abc) or alpha hex keeps the picker on the 6-digit part.
export function HexInput({ value, onChange, label }: { value: string; onChange: (hex: string) => void; label: string }) {
  const six = /^#[0-9a-f]{6}/i.test(value) ? value.slice(0, 7) : /^#[0-9a-f]{3}$/i.test(value) ? `#${value.slice(1).split("").map((c) => c + c).join("")}` : "#000000";
  return (
    <span className="flex items-center gap-1.5">
      <input type="color" aria-label={`${label} color`} value={six.toLowerCase()} onChange={(e) => onChange(e.target.value)} className="h-8 w-9 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-0.5" />
      <input
        aria-label={`${label} hex`}
        defaultValue={value}
        key={value}
        onBlur={(e) => HEX.test(e.target.value.trim()) && onChange(e.target.value.trim())}
        onKeyDown={(e) => e.key === "Enter" && HEX.test(e.currentTarget.value.trim()) && onChange(e.currentTarget.value.trim())}
        className={`${small} w-24 font-mono`}
      />
    </span>
  );
}

export function TokenSelect({
  value,
  tokens,
  colors,
  onChange,
  label,
  allowEmpty,
}: {
  value: string | undefined;
  tokens: string[];
  colors?: Record<string, string>;
  onChange: (token: string | undefined) => void;
  label: string;
  allowEmpty?: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {colors && <span aria-hidden className="h-6 w-6 shrink-0 rounded border border-slate-300" style={{ background: value ? (colors[value.split("/")[0]!] ?? value) : "transparent" }} />}
      <select aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} className={`${small} min-w-0 flex-1`}>
        {allowEmpty !== undefined && <option value="">{allowEmpty}</option>}
        {value && !tokens.includes(value) && <option value={value}>{value}</option>}
        {tokens.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </span>
  );
}

// A ColorValue: palette token plus optional opacity ("primary/80"), or empty for the default.
export function ColorValueInput({
  value,
  onChange,
  colors,
  label,
  emptyLabel = "Default",
}: {
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  colors: Record<string, string>;
  label: string;
  emptyLabel?: string;
}) {
  const [token, opacity] = (value ?? "").split("/");
  const tokens = Object.keys(colors);
  return (
    <span className="flex items-center gap-1">
      <span className="min-w-0 flex-1">
        <TokenSelect
          label={label}
          value={token || undefined}
          tokens={tokens}
          colors={colors}
          allowEmpty={emptyLabel}
          onChange={(t) => onChange(t ? (opacity ? `${t}/${opacity}` : t) : undefined)}
        />
      </span>
      <input
        type="number"
        aria-label={`${label} opacity %`}
        title="Opacity %"
        min={0}
        max={100}
        placeholder="100"
        disabled={!token}
        value={opacity ?? ""}
        onChange={(e) => {
          const n = e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value))));
          if (token) onChange(n === null || n === 100 ? token : `${token}/${n}`);
        }}
        className={`${small} w-14 disabled:opacity-40`}
      />
    </span>
  );
}

const VISIBILITY_OPTIONS: { label: string; value: Visibility | undefined }[] = [
  { label: "Always", value: undefined },
  { label: "Hide on phones", value: { hideBelow: "sm" } },
  { label: "Hide below tablets", value: { hideBelow: "md" } },
  { label: "Hide below laptops", value: { hideBelow: "lg" } },
  { label: "Only on phones", value: { hideAbove: "sm" } },
  { label: "Only on phones & tablets", value: { hideAbove: "md" } },
];

export function VisibilitySelect({ value, onChange, label }: { value: Visibility | undefined; onChange: (v: Visibility | undefined) => void; label: string }) {
  const current = VISIBILITY_OPTIONS.findIndex((o) => JSON.stringify(o.value ?? null) === JSON.stringify(value && Object.keys(value).length ? value : null));
  return (
    <select aria-label={label} value={current < 0 ? 0 : current} onChange={(e) => onChange(VISIBILITY_OPTIONS[Number(e.target.value)]?.value)} className={`${small} w-full`}>
      {VISIBILITY_OPTIONS.map((o, i) => (
        <option key={o.label} value={i}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// Icon by Material Symbols name (fonts.google.com/icons). Keeps an existing icon's color and size.
export function IconInput({ value, onChange, label }: { value: IconValue | undefined; onChange: (v: IconValue | undefined) => void; label: string }) {
  const name = typeof value === "string" ? value : (value?.name ?? "");
  return (
    <input
      aria-label={label}
      placeholder="e.g. verified"
      defaultValue={name}
      key={name}
      onBlur={(e) => {
        const v = e.target.value.trim().toLowerCase().replace(/\s+/g, "_");
        if (!v) return onChange(undefined);
        if (!ICON_NAME.test(v)) return;
        onChange(typeof value === "object" ? { ...value, name: v } : v);
      }}
      className={`${small} w-full`}
    />
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
      {label}
    </label>
  );
}

export function NumberInput({
  value,
  onChange,
  label,
  min,
  max,
  step = 1,
  className = "w-16",
}: {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  label: string;
  min: number;
  max: number;
  step?: number;
  className?: string;
}) {
  return (
    <input
      type="number"
      aria-label={label}
      value={value ?? ""}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(e.target.value === "" ? undefined : Math.min(max, Math.max(min, Number(e.target.value))))}
      className={`${small} ${className}`}
    />
  );
}
