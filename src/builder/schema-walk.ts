import type { z } from "zod";
import { getAt, type Path } from "./paths";

// Reads the block zod schemas at runtime so the editor's sidebar can build a form for any block,
// item or field without hand-written forms. Pure (no React), tested.

type Def = { type: string; [k: string]: unknown };
type Schema = z.ZodType & { _zod: { def: Def }; maxLength?: number | null; minValue?: number | null; maxValue?: number | null };

const def = (s: z.ZodType) => (s as Schema)._zod.def;

export type Unwrapped = { schema: Schema; optional: boolean; defaultValue?: unknown };

// Strips optional / nullable / default / prefault wrappers.
export function unwrap(schema: z.ZodType): Unwrapped {
  let s = schema as Schema;
  let optional = false;
  let defaultValue: unknown;
  for (let i = 0; i < 10; i++) {
    const d = def(s);
    if (d.type === "optional" || d.type === "nullable") optional = true;
    else if (d.type === "default" || d.type === "prefault") {
      const v = d.defaultValue;
      defaultValue = typeof v === "function" ? (v as () => unknown)() : v;
    } else if (d.type === "pipe") {
      s = d.in as Schema;
      continue;
    } else break;
    s = d.innerType as Schema;
  }
  return { schema: s, optional, defaultValue };
}

// The option of a discriminated union that matches the value (e.g. a block by its `type`).
function pickOption(s: Schema, value: unknown): Schema | null {
  const d = def(s);
  const key = d.discriminator as string | undefined;
  if (!key) return null;
  const want = (value as Record<string, unknown> | undefined)?.[key];
  for (const opt of d.options as Schema[]) {
    const lit = unwrap((def(opt).shape as Record<string, z.ZodType>)[key]!).schema;
    if ((def(lit).values as unknown[]).includes(want)) return opt;
  }
  return null;
}

// The schema of the value at `path` inside `root` (whose current value is `value`).
export function schemaAt(root: z.ZodType, value: unknown, path: Path): Schema | null {
  let s: Schema = unwrap(root).schema;
  for (let i = 0; i <= path.length; i++) {
    const d = def(s);
    if (d.type === "union") {
      const opt = pickOption(s, getAt(value, path.slice(0, i)));
      if (!opt) return i === path.length ? s : null;
      s = opt;
    }
    if (i === path.length) return s;
    const key = path[i]!;
    const dd = def(s);
    if (dd.type === "object") {
      const shape = dd.shape as Record<string, z.ZodType>;
      const next = shape[String(key)];
      if (!next) return null;
      s = unwrap(next).schema;
    } else if (dd.type === "array") s = unwrap(dd.element as z.ZodType).schema;
    else if (dd.type === "record") s = unwrap(dd.valueType as z.ZodType).schema;
    else return null;
  }
  return s;
}

export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "switch"
  | "choice"
  | "list"
  | "group"
  | "image"
  | "link"
  | "icon"
  | "richText"
  | "record"
  | "hidden";

const HIDDEN = new Set(["type", "width", "height"]);

export function fieldKind(key: string, schema: z.ZodType): FieldKind {
  if (HIDDEN.has(key)) return "hidden";
  const s = unwrap(schema).schema;
  const d = def(s);
  switch (d.type) {
    case "string":
      if (key === "href") return "link";
      return (s.maxLength ?? 0) >= 300 ? "textarea" : "text";
    case "number":
      return "number";
    case "boolean":
      return "switch";
    case "enum":
    case "literal":
      return "choice";
    case "array":
      return "list";
    case "record":
      return "record";
    case "union": {
      const types = (d.options as Schema[]).map((o) => def(o).type);
      if (key.toLowerCase().endsWith("icon") || (types.includes("string") && types.includes("object"))) return "icon";
      return "group";
    }
    case "object": {
      const shape = d.shape as Record<string, unknown>;
      if ("src" in shape && "alt" in shape) return "image";
      const typeField = shape.type ? unwrap(shape.type as z.ZodType).schema : null;
      if (typeField && def(typeField).type === "literal" && (def(typeField).values as unknown[])[0] === "doc") return "richText";
      return "group";
    }
    default:
      return "hidden";
  }
}

export function choices(schema: z.ZodType): string[] {
  const d = def(unwrap(schema).schema);
  if (d.type === "enum") return Object.values(d.entries as Record<string, string>);
  if (d.type === "literal") return (d.values as unknown[]).map(String);
  return [];
}

export function objectFields(schema: z.ZodType): [string, z.ZodType][] {
  const d = def(unwrap(schema).schema);
  return d.type === "object" ? Object.entries(d.shape as Record<string, z.ZodType>) : [];
}

export function elementOf(schema: z.ZodType): z.ZodType | null {
  const d = def(unwrap(schema).schema);
  return d.type === "array" ? (d.element as z.ZodType) : null;
}

export function numberRange(schema: z.ZodType): { min?: number; max?: number; int: boolean } {
  const s = unwrap(schema).schema;
  const checks = (def(s).checks as { _zod: { def: { check: string; format?: string } } }[] | undefined) ?? [];
  return {
    min: s.minValue ?? undefined,
    max: s.maxValue ?? undefined,
    int: checks.some((c) => c._zod.def.format === "safeint" || c._zod.def.check === "number_format"),
  };
}

export const isOptional = (schema: z.ZodType) => unwrap(schema).optional || unwrap(schema).defaultValue !== undefined;

// A starting value for a new list item or field: defaults where the schema has them, else empty.
export function emptyValue(schema: z.ZodType): unknown {
  const { schema: s, optional, defaultValue } = unwrap(schema);
  if (defaultValue !== undefined) return structuredClone(defaultValue);
  if (optional) return undefined;
  const d = def(s);
  switch (d.type) {
    case "string":
      return "";
    case "number":
      return s.minValue && s.minValue > 0 ? s.minValue : 0;
    case "boolean":
      return false;
    case "enum":
      return Object.values(d.entries as Record<string, string>)[0];
    case "literal":
      return (d.values as unknown[])[0];
    case "array":
      return [];
    case "record":
      return {};
    case "union":
      return emptyValue((d.options as z.ZodType[])[0]!);
    case "object": {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(d.shape as Record<string, z.ZodType>)) {
        const val = emptyValue(v);
        if (val !== undefined) out[k] = val;
      }
      return out;
    }
    default:
      return undefined;
  }
}

// "titleAccent" → "Title accent", "priceLabel" → "Price label".
export function labelOf(key: string): string {
  const words = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// A short label for a list item in the sidebar and outline.
export function itemLabel(item: unknown, index: number): string {
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    for (const k of ["title", "name", "question", "label", "size", "text", "heading"]) {
      if (typeof o[k] === "string" && o[k]) return (o[k] as string).slice(0, 60);
    }
    if (o.cells && typeof o.cells === "object") {
      const first = Object.values(o.cells as Record<string, string>)[0];
      if (first) return first.slice(0, 60);
    }
  }
  if (typeof item === "string" && item) return item.slice(0, 60);
  return `Item ${index + 1}`;
}
