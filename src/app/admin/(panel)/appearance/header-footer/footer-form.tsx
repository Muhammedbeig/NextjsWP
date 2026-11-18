"use client";

import { FOOTER_LAYOUTS, type FooterConfig } from "@/site-parts/schema";
import { Check, ColorValueInput, Field, IconInput, Section, small } from "../fields";
import { ListEditor } from "./list-editor";

type Props = {
  footer: FooterConfig;
  set: (patch: Partial<FooterConfig>) => void;
  colors: Record<string, string>;
  shadows: string[];
  menus: { id: string; name: string }[];
};

const LAYOUT_LABEL: Record<(typeof FOOTER_LAYOUTS)[number], string> = {
  simple: "Simple (one line)",
  columns: "Link columns",
  "brand-columns": "Brand + link columns",
};

export function FooterForm({ footer, set, colors, shadows, menus }: Props) {
  const brand = footer.brand ?? {};
  const setBrand = (patch: Partial<NonNullable<FooterConfig["brand"]>>) => set({ brand: { ...brand, ...patch } });

  return (
    <>
      <Section title="Footer layout" open>
        <Field label="Layout">
          <select aria-label="Footer layout" value={footer.layout} onChange={(e) => set({ layout: e.target.value as FooterConfig["layout"] })} className={`${small} w-full`}>
            {FOOTER_LAYOUTS.map((l) => (
              <option key={l} value={l}>
                {LAYOUT_LABEL[l]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Background">
          <ColorValueInput label="Footer background" value={footer.background} onChange={(background) => set({ background })} colors={colors} />
        </Field>
        <Field label="Text">
          <ColorValueInput label="Footer text" value={footer.color} onChange={(color) => set({ color })} colors={colors} />
        </Field>
        <Field label="Shadow">
          <select aria-label="Footer shadow" value={footer.shadow ?? ""} onChange={(e) => set({ shadow: e.target.value || undefined })} className={`${small} w-full`}>
            <option value="">None</option>
            {shadows.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </Section>

      {footer.layout === "brand-columns" && (
        <Section title="Brand column">
          <Field label="Icon">
            <IconInput label="Brand icon" value={brand.icon} onChange={(icon) => setBrand({ icon })} />
          </Field>
          <Field label="Title">
            <input value={brand.title ?? ""} maxLength={80} onChange={(e) => setBrand({ title: e.target.value || undefined })} className={`${small} w-full`} />
          </Field>
          <Field label="Text">
            <textarea value={brand.text ?? ""} maxLength={600} rows={3} onChange={(e) => setBrand({ text: e.target.value || undefined })} className={`${small} w-full`} />
          </Field>
          <Field label="Small line (icon + text)">
            <div className="grid grid-cols-[6rem_1fr] gap-1.5">
              <IconInput label="Small line icon" value={brand.meta?.icon} onChange={(icon) => setBrand({ meta: { text: brand.meta?.text ?? "", icon } })} />
              <input
                aria-label="Small line text"
                value={brand.meta?.text ?? ""}
                maxLength={120}
                onChange={(e) => setBrand({ meta: e.target.value ? { ...brand.meta, text: e.target.value } : undefined })}
                className={`${small} w-full`}
              />
            </div>
          </Field>
        </Section>
      )}

      {footer.layout !== "simple" && (
        <>
          <Section title="Link columns">
            <ListEditor
              items={footer.columns}
              onChange={(columns) => set({ columns })}
              max={5}
              addLabel="Add column"
              create={() => ({ heading: "Links", menu: menus[0]?.id ?? "main" })}
              render={(col, update) => (
                <>
                  <input aria-label="Column heading" value={col.heading} maxLength={60} onChange={(e) => update({ heading: e.target.value })} className={`${small} w-full`} />
                  <select aria-label="Column menu" value={col.menu} onChange={(e) => update({ menu: e.target.value })} className={`${small} w-full`}>
                    {!menus.some((m) => m.id === col.menu) && <option value={col.menu}>{col.menu} (missing)</option>}
                    {menus.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </>
              )}
            />
            {menus.length === 0 && <p className="text-xs text-slate-500">Create menus under Menus first.</p>}
          </Section>

          <Section title="Notice box">
            <Check label="Show a notice box" checked={!!footer.notice} onChange={(on) => set({ notice: on ? { title: "Disclaimer", body: "Write your notice here." } : undefined })} />
            {footer.notice && (
              <>
                <Field label="Icon">
                  <IconInput label="Notice icon" value={footer.notice.icon} onChange={(icon) => set({ notice: { ...footer.notice!, icon } })} />
                </Field>
                <Field label="Title">
                  <input value={footer.notice.title ?? ""} maxLength={120} onChange={(e) => set({ notice: { ...footer.notice!, title: e.target.value || undefined } })} className={`${small} w-full`} />
                </Field>
                <Field label="Text" hint="Leave an empty line between paragraphs.">
                  <textarea value={footer.notice.body} maxLength={4000} rows={6} onChange={(e) => set({ notice: { ...footer.notice!, body: e.target.value } })} className={`${small} w-full`} />
                </Field>
              </>
            )}
          </Section>
        </>
      )}

      <Section title="Bottom line">
        <Field label="Copyright" hint="{year} becomes the current year.">
          <input value={footer.bottom.copyright ?? ""} maxLength={300} onChange={(e) => set({ bottom: { ...footer.bottom, copyright: e.target.value || undefined } })} className={`${small} w-full`} />
        </Field>
        <Field label="Links (e.g. privacy, terms)">
          <select aria-label="Bottom links menu" value={footer.bottom.menu ?? ""} onChange={(e) => set({ bottom: { ...footer.bottom, menu: e.target.value || undefined } })} className={`${small} w-full`}>
            <option value="">None</option>
            {menus.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
      </Section>
    </>
  );
}
