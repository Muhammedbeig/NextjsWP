"use client";

import { useState } from "react";
import { ui } from "@/components/ui/styles";
import { FONT_CHOICES } from "@/theme/fonts";
import { TYPE_ROLES, type TextStyle, type Theme } from "@/theme/schema";
import { FONT_FAMILY, LETTER_SPACING, SCALE_KEY } from "@/theme/values";
import { Field, NumberInput, Section, small } from "./fields";

type Props = { theme: Theme; setTheme: (update: (t: Theme) => Theme) => void };

const ROLE_LABEL: Record<(typeof TYPE_ROLES)[number], string> = {
  h1: "Page titles",
  h2: "Section headings",
  h3: "Subheadings",
  h4: "Small headings",
  body: "Article text",
  small: "Small text",
  eyebrow: "Eyebrow labels",
  price: "Prices",
};

function FontInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <>
      <input
        aria-label={label}
        list="font-choices"
        defaultValue={value}
        key={value}
        onChange={(e) => FONT_FAMILY.test(e.target.value.trim()) && FONT_CHOICES[e.target.value.trim()] && onChange(e.target.value.trim())}
        onBlur={(e) => FONT_FAMILY.test(e.target.value.trim()) && onChange(e.target.value.trim())}
        className={`${small} w-full`}
        style={{ fontFamily: `"${value}"` }}
      />
    </>
  );
}

export function TypographySection({ theme, setTheme }: Props) {
  const [newStyle, setNewStyle] = useState("");
  const { fonts, styles, roles } = theme.typography;
  const setTypo = (patch: Partial<Theme["typography"]>) => setTheme((t) => ({ ...t, typography: { ...t.typography, ...patch } }));
  const setStyle = (name: string, patch: Partial<TextStyle>) => setTypo({ styles: { ...styles, [name]: { ...styles[name]!, ...patch } } });
  const setMobile = (name: string, patch: Partial<NonNullable<TextStyle["mobile"]>>) => {
    const mobile = { ...styles[name]!.mobile, ...patch };
    const empty = Object.values(mobile).every((v) => v === undefined || v === "");
    setStyle(name, { mobile: empty ? undefined : mobile });
  };
  const used = new Set(Object.values(roles));

  return (
    <Section title="Typography">
      <datalist id="font-choices">
        {Object.keys(FONT_CHOICES).map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Heading font">
          <FontInput label="Heading font" value={fonts.heading} onChange={(heading) => setTypo({ fonts: { ...fonts, heading } })} />
        </Field>
        <Field label="Body font">
          <FontInput label="Body font" value={fonts.body} onChange={(body) => setTypo({ fonts: { ...fonts, body } })} />
        </Field>
      </div>
      <p className="text-xs text-slate-500">Any Google Font works: type its exact name.</p>

      <div>
        <p className="mb-1 text-xs font-medium text-slate-600">What each text uses</p>
        <div className="space-y-1">
          {TYPE_ROLES.map((role) => (
            <label key={role} className="flex items-center justify-between gap-2 text-sm">
              <span>{ROLE_LABEL[role]}</span>
              <select
                aria-label={ROLE_LABEL[role]}
                value={roles[role] ?? ""}
                onChange={(e) => setTypo({ roles: { ...roles, [role]: e.target.value || undefined } })}
                className={`${small} w-36`}
              >
                <option value="">Default</option>
                {Object.keys(styles).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 text-xs font-medium text-slate-600">Type scale (px) · desktop / mobile</p>
        <div className="space-y-2">
          {Object.entries(styles).map(([name, s]) => (
            <div key={name} className="rounded border border-slate-200 p-2">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="truncate text-sm font-medium" style={{ fontFamily: `"${s.font === "heading" ? fonts.heading : fonts.body}"`, fontWeight: s.weight }}>
                  {name}
                </span>
                <span className="flex items-center gap-1">
                  <select aria-label={`${name} font`} value={s.font ?? "body"} onChange={(e) => setStyle(name, { font: e.target.value as "heading" | "body" })} className={`${small} py-0.5 text-xs`}>
                    <option value="heading">Heading font</option>
                    <option value="body">Body font</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`Delete ${name}`}
                    disabled={used.has(name)}
                    title={used.has(name) ? "In use above" : "Delete"}
                    onClick={() => setTypo({ styles: Object.fromEntries(Object.entries(styles).filter(([k]) => k !== name)) })}
                    className="px-1 text-slate-400 hover:text-red-600 disabled:opacity-30"
                  >
                    ×
                  </button>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1 text-xs">
                <NumberInput label={`${name} size`} value={s.size} min={8} max={200} onChange={(v) => v && setStyle(name, { size: v })} className="w-14" />
                <span className="text-slate-400">/</span>
                <NumberInput label={`${name} line height`} value={s.lineHeight} min={8} max={240} onChange={(v) => v && setStyle(name, { lineHeight: v })} className="w-14" />
                <select aria-label={`${name} weight`} value={s.weight ?? 400} onChange={(e) => setStyle(name, { weight: Number(e.target.value) })} className={`${small} w-16 px-1`}>
                  {[300, 400, 500, 600, 700, 800, 900].map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
                <input
                  aria-label={`${name} letter spacing`}
                  placeholder="0em"
                  defaultValue={s.letterSpacing ?? ""}
                  key={`${name}-ls-${s.letterSpacing}`}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (!v || LETTER_SPACING.test(v)) setStyle(name, { letterSpacing: v || undefined });
                  }}
                  className={`${small} w-16`}
                />
                <span className="ml-1 text-slate-400">mobile</span>
                <NumberInput label={`${name} mobile size`} value={s.mobile?.size} min={8} max={200} onChange={(v) => setMobile(name, { size: v })} className="w-14" />
                <span className="text-slate-400">/</span>
                <NumberInput label={`${name} mobile line height`} value={s.mobile?.lineHeight} min={8} max={240} onChange={(v) => setMobile(name, { lineHeight: v })} className="w-14" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1">
          <input aria-label="New text style name" value={newStyle} onChange={(e) => setNewStyle(e.target.value)} placeholder="new-style" className={`${small} flex-1`} />
          <button
            type="button"
            onClick={() => {
              const n = newStyle.trim();
              if (!SCALE_KEY.test(n) || styles[n]) return;
              setTypo({ styles: { ...styles, [n]: { size: 16, lineHeight: 24, weight: 400 } } });
              setNewStyle("");
            }}
            className={ui.button}
          >
            Add style
          </button>
        </div>
      </div>
    </Section>
  );
}
