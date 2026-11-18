"use client";

import { useState } from "react";
import { ui } from "@/components/ui/styles";
import { slugify } from "@/lib/slug";
import { contrastWarnings, generatePalette } from "@/theme/palette";
import { PALETTE_PRESETS, presetColors } from "@/theme/presets";
import { COLOR_ROLES, type ColorRole, type Theme } from "@/theme/schema";
import { TOKEN_NAME } from "@/theme/values";
import { Field, HexInput, Section, small, TokenSelect } from "./fields";

const ROLE_LABEL: Record<ColorRole, string> = {
  background: "Page background",
  text: "Text",
  mutedText: "Secondary text",
  accent: "Accent (links, buttons)",
  accentText: "Text on accent",
  header: "Header background",
  headerText: "Header text",
  footer: "Footer background",
  footerText: "Footer text",
  card: "Cards & panels",
  border: "Borders",
};

const roleToken = (role: ColorRole) => `custom-${role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

type Props = { theme: Theme; setTheme: (update: (t: Theme) => Theme) => void };

export function QuickColorsSection({ theme, setTheme }: Props) {
  const tokens = Object.keys(theme.colors);
  return (
    <Section title="Quick colors" open>
      <p className="text-xs text-slate-500">Pick a palette color for each part of the site, or any color with the picker.</p>
      {COLOR_ROLES.map((role) => (
        <div key={role} className="space-y-1">
          <span className="block text-xs font-medium text-slate-600">{ROLE_LABEL[role]}</span>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <TokenSelect
                label={ROLE_LABEL[role]}
                value={theme.roles[role]}
                tokens={tokens}
                colors={theme.colors}
                onChange={(t) => t && setTheme((th) => ({ ...th, roles: { ...th.roles, [role]: t } }))}
              />
            </div>
            <input
              type="color"
              aria-label={`Custom ${ROLE_LABEL[role]} color`}
              title="Custom color"
              value={(theme.colors[theme.roles[role]] ?? "#000000").slice(0, 7)}
              onChange={(e) => {
                const token = roleToken(role);
                const hex = e.target.value;
                setTheme((th) => ({ ...th, colors: { ...th.colors, [token]: hex }, roles: { ...th.roles, [role]: token } }));
              }}
              className="h-8 w-9 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            />
          </div>
        </div>
      ))}
    </Section>
  );
}

export function PaletteSection({ theme, setTheme }: Props) {
  const [seed, setSeed] = useState(theme.colors.primary?.slice(0, 7) ?? "#1f6f5c");
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const warnings = contrastWarnings(theme);
  const used = new Set(Object.values(theme.roles));

  const setColors = (colors: Record<string, string>) => setTheme((t) => ({ ...t, colors }));

  const rename = (from: string, raw: string) => {
    const to = slugify(raw);
    if (to === from) return;
    if (!TOKEN_NAME.test(to) || theme.colors[to]) return setError(`“${raw}” can't be used as a color name.`);
    setError(null);
    setTheme((t) => ({
      ...t,
      colors: Object.fromEntries(Object.entries(t.colors).map(([k, v]) => [k === from ? to : k, v])),
      roles: Object.fromEntries(Object.entries(t.roles).map(([r, tok]) => [r, tok === from ? to : tok])) as Theme["roles"],
    }));
  };

  return (
    <Section title="Palette">
      <div className="grid grid-cols-2 gap-2">
        <Field label="Preset palette">
          <select
            aria-label="Preset palette"
            value=""
            onChange={(e) => {
              const colors = presetColors(e.target.value);
              if (colors) setColors({ ...theme.colors, ...colors });
            }}
            className={`${small} w-full`}
          >
            <option value="">Choose…</option>
            {PALETTE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Generate from one color">
          <span className="flex gap-1">
            <input type="color" aria-label="Seed color" value={seed} onChange={(e) => setSeed(e.target.value)} className="h-8 w-9 cursor-pointer rounded border border-slate-300 p-0.5" />
            <button type="button" onClick={() => setColors({ ...theme.colors, ...generatePalette(seed) })} className={`${ui.button} flex-1 px-2`}>
              Generate
            </button>
          </span>
        </Field>
      </div>

      {warnings.length > 0 && (
        <div role="note" className="rounded-md bg-amber-50 p-2 text-xs text-amber-900">
          <p className="font-semibold">Hard to read ({warnings.length})</p>
          <ul className="mt-1 space-y-0.5">
            {warnings.slice(0, 8).map((w) => (
              <li key={w.label}>
                {w.label}: {w.ratio.toFixed(1)}:1
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="space-y-1.5">
        {Object.entries(theme.colors).map(([name, hex]) => (
          <li key={name} className="flex items-center gap-1.5">
            <HexInput label={name} value={hex} onChange={(v) => setColors({ ...theme.colors, [name]: v })} />
            <input aria-label={`Name of ${name}`} defaultValue={name} key={name} onBlur={(e) => rename(name, e.target.value)} className={`${small} min-w-0 flex-1`} />
            <button
              type="button"
              aria-label={`Delete ${name}`}
              disabled={used.has(name)}
              title={used.has(name) ? "Used by a quick color" : "Delete"}
              onClick={() => setColors(Object.fromEntries(Object.entries(theme.colors).filter(([k]) => k !== name)))}
              className="px-1 text-slate-400 hover:text-red-600 disabled:opacity-30"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-1">
        <input aria-label="New color name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="new-color-name" className={`${small} flex-1`} />
        <button
          type="button"
          onClick={() => {
            const name = slugify(newName);
            if (!TOKEN_NAME.test(name) || theme.colors[name]) return setError("Use a new name with letters, numbers and dashes.");
            setError(null);
            setColors({ ...theme.colors, [name]: "#888888" });
            setNewName("");
          }}
          className={ui.button}
        >
          Add color
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </Section>
  );
}
