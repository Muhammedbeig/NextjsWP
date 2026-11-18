"use client";

import { RADIUS_PRESETS, SHADOW_PRESETS, SPACING_PRESETS } from "@/theme/presets";
import type { ShadowLayer, Theme } from "@/theme/schema";
import { LENGTH } from "@/theme/values";
import { Field, Section, small } from "./fields";

type Props = { theme: Theme; setTheme: (update: (t: Theme) => Theme) => void };

function Lengths({ values, onChange, label }: { values: Record<string, string>; onChange: (v: Record<string, string>) => void; label: string }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {Object.entries(values).map(([k, v]) => (
        <label key={k} className="text-xs">
          <span className="block truncate text-slate-500">{k}</span>
          <input
            aria-label={`${label} ${k}`}
            defaultValue={v}
            key={`${k}-${v}`}
            onBlur={(e) => LENGTH.test(e.target.value.trim()) && onChange({ ...values, [k]: e.target.value.trim() })}
            className={`${small} w-full`}
          />
        </label>
      ))}
    </div>
  );
}

const presetName = (layers: ShadowLayer[]) =>
  Object.entries(SHADOW_PRESETS).find(([, p]) => JSON.stringify(p) === JSON.stringify(layers))?.[0] ?? "";

export function LayoutSection({ theme, setTheme }: Props) {
  const set = (patch: Partial<Theme>) => setTheme((t) => ({ ...t, ...patch }));
  return (
    <Section title="Spacing, corners & shadows">
      <Field label="Spacing">
        <select aria-label="Spacing preset" value="" onChange={(e) => SPACING_PRESETS[e.target.value] && set({ spacing: { ...theme.spacing, ...SPACING_PRESETS[e.target.value] } })} className={`${small} mb-2 w-full`}>
          <option value="">Preset…</option>
          {Object.keys(SPACING_PRESETS).map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </Field>
      <Lengths label="Spacing" values={theme.spacing} onChange={(spacing) => set({ spacing })} />

      <Field label="Corners">
        <select aria-label="Corner preset" value="" onChange={(e) => RADIUS_PRESETS[e.target.value] && set({ radius: { ...theme.radius, ...RADIUS_PRESETS[e.target.value] } })} className={`${small} mb-2 w-full`}>
          <option value="">Preset…</option>
          {Object.keys(RADIUS_PRESETS).map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </Field>
      <Lengths label="Radius" values={theme.radius} onChange={(radius) => set({ radius })} />

      <div>
        <span className="mb-1 block text-xs font-medium text-slate-600">Shadows</span>
        <div className="space-y-1">
          {Object.entries(theme.shadows).map(([k, layers]) => (
            <label key={k} className="flex items-center justify-between gap-2 text-sm">
              <span>{k}</span>
              <select
                aria-label={`Shadow ${k}`}
                value={presetName(layers)}
                onChange={(e) => SHADOW_PRESETS[e.target.value] && set({ shadows: { ...theme.shadows, [k]: SHADOW_PRESETS[e.target.value]! } })}
                className={`${small} w-36`}
              >
                <option value="">Custom</option>
                {Object.keys(SHADOW_PRESETS).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      <Field label={`Content width: ${theme.container.maxWidth}px`}>
        <input
          type="range"
          aria-label="Content width"
          min={800}
          max={1600}
          step={20}
          value={theme.container.maxWidth}
          onChange={(e) => set({ container: { maxWidth: Number(e.target.value) } })}
          className="w-full"
        />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Buttons">
          <select aria-label="Button style" value={theme.buttons.style} onChange={(e) => set({ buttons: { ...theme.buttons, style: e.target.value as Theme["buttons"]["style"] } })} className={`${small} w-full`}>
            <option value="solid">Solid</option>
            <option value="outline">Outline</option>
            <option value="soft">Soft</option>
          </select>
        </Field>
        <Field label="Button corners">
          <select aria-label="Button corners" value={theme.buttons.radius} onChange={(e) => set({ buttons: { ...theme.buttons, radius: e.target.value } })} className={`${small} w-full`}>
            {Object.keys(theme.radius).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </Field>
      </div>
    </Section>
  );
}
