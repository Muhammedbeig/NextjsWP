"use client";

import { IMAGE_POSITIONS, type CardImage, type Theme } from "@/theme/schema";
import { ColorValueInput, Field, Section, small } from "./fields";

type Props = { theme: Theme; setTheme: (update: (t: Theme) => Theme) => void };

const ASPECTS: { value: CardImage["aspect"]; label: string }[] = [
  { value: "1/1", label: "Square (1:1)" },
  { value: "auto", label: "Photo's own shape (no frame)" },
  { value: "4/3", label: "Landscape (4:3)" },
  { value: "3/2", label: "Landscape (3:2)" },
  { value: "16/9", label: "Wide (16:9)" },
  { value: "3/4", label: "Portrait (3:4)" },
  { value: "2/3", label: "Portrait (2:3)" },
];

// One click sets everything; each control below can then be tweaked.
const PRESETS: { label: string; hint: string; value: Partial<CardImage> }[] = [
  { label: "Whole photo, square", hint: "Never cropped; best for square product photos", value: { aspect: "1/1", fit: "contain", fill: "color", padding: 0, zoom: 100 } },
  { label: "Whole photo, own shape", hint: "Never cropped and no empty space; card heights follow each photo", value: { aspect: "auto", fit: "contain", padding: 0, zoom: 100 } },
  { label: "Whole photo, blurred fill", hint: "Never cropped; empty space filled with a soft blur of the photo", value: { aspect: "4/3", fit: "contain", fill: "blur", padding: 0, zoom: 100 } },
  { label: "Fill the frame", hint: "Edges may be cropped", value: { aspect: "4/3", fit: "cover", position: "center", padding: 0, zoom: 100 } },
];

const POSITION_LABELS: Record<(typeof IMAGE_POSITIONS)[number], string> = { center: "Center", top: "Top", bottom: "Bottom", left: "Left", right: "Right" };

export function ImagesSection({ theme, setTheme }: Props) {
  const img = theme.images.card;
  const set = (patch: Partial<CardImage>) => setTheme((t) => ({ ...t, images: { ...t.images, card: { ...t.images.card, ...patch } } }));
  const contained = img.fit === "contain";
  const framed = img.aspect !== "auto";

  return (
    <Section title="Images">
      <p className="text-xs text-slate-500">
        Product card photos. These settings apply to every card on the site at once; preview them on “Home – product cards”.
      </p>

      <Field label="Quick setup">
        <div className="grid grid-cols-2 gap-1.5">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" title={p.hint} onClick={() => set(p.value)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-left text-xs hover:border-slate-500">
              <span className="block font-medium text-slate-800">{p.label}</span>
              <span className="block text-slate-500">{p.hint}</span>
            </button>
          ))}
        </div>
      </Field>

      <Field label="Frame shape">
        <select aria-label="Frame shape" value={img.aspect} onChange={(e) => set({ aspect: e.target.value as CardImage["aspect"] })} className={`${small} w-full`}>
          {ASPECTS.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
      </Field>

      {framed && (
        <Field label="Photo in frame" hint={contained ? "The whole photo is shown; nothing is cropped." : "The photo fills the frame; edges outside it are cropped."}>
          <select aria-label="Photo in frame" value={img.fit} onChange={(e) => set({ fit: e.target.value as CardImage["fit"] })} className={`${small} w-full`}>
            <option value="contain">Show whole photo (no cropping)</option>
            <option value="cover">Fill frame (may crop edges)</option>
          </select>
        </Field>
      )}

      {framed && (
        <Field label={contained ? "Photo alignment" : "Keep in view"}>
          <select aria-label="Photo position" value={img.position} onChange={(e) => set({ position: e.target.value as CardImage["position"] })} className={`${small} w-full`}>
            {IMAGE_POSITIONS.map((p) => (
              <option key={p} value={p}>
                {POSITION_LABELS[p]}
              </option>
            ))}
          </select>
        </Field>
      )}

      {framed && contained && (
        <Field label="Empty space around the photo">
          <select aria-label="Empty space fill" value={img.fill} onChange={(e) => set({ fill: e.target.value as CardImage["fill"] })} className={`${small} w-full`}>
            <option value="color">Solid color</option>
            <option value="blur">Blurred copy of the photo</option>
          </select>
        </Field>
      )}

      <Field label="Frame background">
        <ColorValueInput label="Frame background" value={img.background} onChange={(background) => set({ background })} colors={theme.colors} emptyLabel="Default (surface)" />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label={`Inner padding: ${img.padding}px`}>
          <input type="range" aria-label="Inner padding" min={0} max={48} step={2} value={img.padding} onChange={(e) => set({ padding: Number(e.target.value) })} className="w-full" />
        </Field>
        <Field label={`Zoom: ${img.zoom}%`} hint={img.zoom > 100 ? "Over 100% crops the edges." : undefined}>
          <input type="range" aria-label="Zoom" min={50} max={150} step={5} value={img.zoom} onChange={(e) => set({ zoom: Number(e.target.value) })} className="w-full" />
        </Field>
      </div>

      <Field label="Corners">
        <select aria-label="Image corners" value={img.radius ?? ""} onChange={(e) => set({ radius: e.target.value || undefined })} className={`${small} w-full`}>
          <option value="">Square</option>
          {Object.keys(theme.radius).map((r) => (
            <option key={r} value={r}>
              {r} ({theme.radius[r]})
            </option>
          ))}
        </select>
      </Field>
    </Section>
  );
}
