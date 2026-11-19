"use client";

import type { JSONContent } from "@tiptap/core";
import { useState } from "react";
import type { z } from "zod";
import { RichTextEditor } from "@/editor/Editor";
import { pickFile, uploadImage } from "@/editor/upload";
import { choices, elementOf, emptyValue, fieldKind, isOptional, itemLabel, labelOf, numberRange, objectFields, unwrap } from "./schema-walk";

// A form for any part of a page, generated from its zod schema. Every change returns the whole new value.

export type Change = (value: unknown, mergeKey?: string) => void;

const input = "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const small = "rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs hover:bg-slate-100 disabled:opacity-40";

function FieldShell({ label, children, highlight, hint }: { label: string; children: React.ReactNode; highlight?: boolean; hint?: string }) {
  return (
    <div className={`space-y-1 rounded ${highlight ? "bg-amber-50 p-1.5 ring-1 ring-amber-300" : ""}`}>
      <span className="block text-xs font-medium text-slate-600">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
    </div>
  );
}

function ImageField({ value, onChange, path }: { value: Record<string, unknown> | undefined; onChange: Change; path: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const src = typeof value?.src === "string" ? value.src : "";
  const upload = async () => {
    const file = await pickFile();
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const img = await uploadImage(file);
      onChange({ ...(value ?? {}), src: img.url, width: img.width, height: img.height, alt: value?.alt ?? "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-1.5">
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
        <img src={src} alt="" className="h-24 w-full rounded border border-slate-200 bg-slate-50 object-contain" />
      )}
      <div className="flex gap-1.5">
        <button type="button" className={small} onClick={upload} disabled={busy}>
          {busy ? "Uploading…" : src ? "Replace image" : "Upload image"}
        </button>
        {src && (
          <button type="button" className={small} onClick={() => onChange(undefined)}>
            Remove
          </button>
        )}
      </div>
      <input
        aria-label="Image link"
        className={input}
        placeholder="/uploads/… or https://…"
        value={src}
        onChange={(e) => onChange({ ...(value ?? {}), src: e.target.value, width: undefined, height: undefined }, `${path}.src`)}
      />
      <input
        aria-label="Alt text"
        className={input}
        placeholder="Describe the image (for screen readers and Google)"
        value={typeof value?.alt === "string" ? value.alt : ""}
        onChange={(e) => onChange({ ...(value ?? {}), alt: e.target.value }, `${path}.alt`)}
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

function ListField({ schema, value, onChange, path, focus, colors }: { schema: z.ZodType; value: unknown[]; onChange: Change; path: string; focus?: string; colors: Record<string, string> }) {
  const element = elementOf(schema)!;
  const kind = fieldKind("", element);
  const set = (i: number, v: unknown, mergeKey?: string) => onChange(value.map((x, j) => (j === i ? v : x)), mergeKey);
  const move = (i: number, d: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-1.5">
      {value.map((item, i) => {
        const itemPath = `${path}.${i}`;
        const controls = (
          <span className="flex shrink-0 gap-1">
            <button type="button" className={small} aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
              ↑
            </button>
            <button type="button" className={small} aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, 1)}>
              ↓
            </button>
            <button type="button" className={small} aria-label="Duplicate" onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}>
              ⧉
            </button>
            <button type="button" className={`${small} text-red-700`} aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}>
              ✕
            </button>
          </span>
        );
        if (kind === "group" || kind === "image") {
          const open = focus?.startsWith(`${itemPath}.`) || focus === itemPath;
          return (
            <details key={i} open={open || value.length === 1} className="rounded border border-slate-200 bg-white">
              <summary className="flex cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-sm">
                <span className="truncate font-medium">{itemLabel(item, i)}</span>
                {controls}
              </summary>
              <div className="border-t border-slate-100 p-2">
                <SchemaForm schema={element} value={item} onChange={(v, k) => set(i, v, k)} path={itemPath} focus={focus} colors={colors} />
              </div>
            </details>
          );
        }
        return (
          <div key={i} className="flex items-start gap-1.5">
            <div className="min-w-0 flex-1">
              <Field name="" schema={element} value={item} onChange={(v, k) => set(i, v, k)} path={itemPath} focus={focus} colors={colors} bare />
            </div>
            {controls}
          </div>
        );
      })}
      <button type="button" className={small} onClick={() => onChange([...value, emptyValue(element)])}>
        + Add
      </button>
    </div>
  );
}

function Field({
  name,
  schema,
  value,
  onChange,
  path,
  focus,
  colors,
  bare = false,
}: {
  name: string;
  schema: z.ZodType;
  value: unknown;
  onChange: Change;
  path: string;
  focus?: string;
  colors: Record<string, string>;
  bare?: boolean;
}) {
  const kind = fieldKind(name, schema);
  if (kind === "hidden") return null;
  const label = name ? labelOf(name) : "";
  const highlight = focus === path;
  const optional = isOptional(schema);
  const wrap = (control: React.ReactNode, hint?: string) =>
    bare ? control : (
      <FieldShell label={label} highlight={highlight} hint={hint}>
        {control}
      </FieldShell>
    );

  switch (kind) {
    case "text":
    case "link":
      return wrap(
        <input
          className={input}
          value={typeof value === "string" ? value : ""}
          autoFocus={highlight}
          placeholder={kind === "link" ? "/page, #section or https://…" : undefined}
          onChange={(e) => onChange(e.target.value === "" && optional ? undefined : e.target.value, path)}
        />,
      );
    case "textarea":
      return wrap(
        <textarea
          className={`${input} min-h-20`}
          value={typeof value === "string" ? value : ""}
          autoFocus={highlight}
          onChange={(e) => onChange(e.target.value === "" && optional ? undefined : e.target.value, path)}
        />,
      );
    case "number": {
      const r = numberRange(schema);
      return wrap(
        <input
          type="number"
          className={input}
          min={r.min}
          max={r.max}
          value={typeof value === "number" ? value : ""}
          onChange={(e) => onChange(e.target.value === "" ? (optional ? undefined : 0) : Number(e.target.value), path)}
        />,
      );
    }
    case "switch":
      return (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
          {label}
        </label>
      );
    case "choice":
      return wrap(
        <select className={input} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value === "" ? undefined : e.target.value)}>
          {optional && <option value="">—</option>}
          {choices(schema).map((c) => (
            <option key={c} value={c}>
              {labelOf(c)}
            </option>
          ))}
        </select>,
      );
    case "icon": {
      const iconName = typeof value === "string" ? value : ((value as { name?: string } | undefined)?.name ?? "");
      return wrap(
        <input
          className={input}
          value={iconName}
          placeholder="e.g. coffee, verified, local_cafe"
          onChange={(e) => {
            const v = e.target.value.trim().toLowerCase().replace(/\s+/g, "_");
            onChange(v === "" ? undefined : typeof value === "object" && value ? { ...value, name: v } : v, path);
          }}
        />,
        "A Material Symbols icon name (fonts.google.com/icons)",
      );
    }
    case "image":
      return wrap(<ImageField value={value as Record<string, unknown> | undefined} onChange={onChange} path={path} />);
    case "richText":
      return wrap(
        <div className="rounded border border-slate-300 bg-white px-2">
          <RichTextEditor label={label || "Text"} value={(value as JSONContent) ?? { type: "doc", content: [] }} minHeight="10rem" onChange={(doc) => onChange(doc, path)} />
        </div>,
      );
    case "record": {
      const rec = (value as Record<string, string>) ?? {};
      return wrap(
        <div className="space-y-1">
          {Object.entries(rec).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 text-xs">
              <span className="w-20 shrink-0 truncate text-slate-500">{labelOf(k)}</span>
              <input className={input} value={v} onChange={(e) => onChange({ ...rec, [k]: e.target.value }, `${path}.${k}`)} />
            </label>
          ))}
        </div>,
      );
    }
    case "list":
      return wrap(<ListField schema={schema} value={Array.isArray(value) ? value : []} onChange={onChange} path={path} focus={focus} colors={colors} />);
    case "group": {
      if (value === undefined || value === null) {
        return (
          <button type="button" className={small} onClick={() => onChange(emptyValue(unwrap(schema).schema))}>
            + Add {label.toLowerCase()}
          </button>
        );
      }
      const open = !!focus?.startsWith(`${path}.`);
      return (
        <details open={open} className="rounded border border-slate-200 bg-slate-50">
          <summary className="flex cursor-pointer items-center justify-between px-2 py-1.5 text-sm font-medium">
            {label}
            {optional && (
              <button type="button" className={`${small} text-red-700`} onClick={(e) => (e.preventDefault(), onChange(undefined))}>
                Remove
              </button>
            )}
          </summary>
          <div className="border-t border-slate-200 p-2">
            <SchemaForm schema={schema} value={value} onChange={onChange} path={path} focus={focus} colors={colors} />
          </div>
        </details>
      );
    }
  }
}

export function SchemaForm({
  schema,
  value,
  onChange,
  path,
  focus,
  colors,
}: {
  schema: z.ZodType;
  value: unknown;
  onChange: Change;
  path: string;
  focus?: string;
  colors: Record<string, string>;
}) {
  const obj = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const fields = objectFields(schema);
  if (!fields.length) return <Field name="" schema={schema} value={value} onChange={onChange} path={path} focus={focus} colors={colors} />;
  return (
    <div className="space-y-3">
      {fields.map(([key, s]) => (
        <Field
          key={key}
          name={key}
          schema={s}
          value={obj[key]}
          path={`${path}.${key}`}
          focus={focus}
          colors={colors}
          onChange={(v, mergeKey) => {
            const next = { ...obj };
            if (v === undefined) delete next[key];
            else next[key] = v;
            onChange(next, mergeKey);
          }}
        />
      ))}
    </div>
  );
}
