"use client";

import { ImageField } from "@/components/ui/ImageField";
import type { SiteConfig } from "@/site-parts/schema";
import { Field, NumberInput, Section, small } from "./fields";

type Props = { site: SiteConfig; setSite: (update: (s: SiteConfig) => SiteConfig) => void };

export function IdentitySection({ site, setSite }: Props) {
  const logo = site.header.logo;
  const setLogo = (patch: Partial<SiteConfig["header"]["logo"]>) =>
    setSite((s) => ({ ...s, header: { ...s.header, logo: { ...s.header.logo, ...patch } } }));

  return (
    <Section title="Logo & identity">
      <Field label="Site title">
        <input value={site.title} maxLength={120} onChange={(e) => setSite((s) => ({ ...s, title: e.target.value }))} className={`${small} w-full`} />
      </Field>
      <Field label="Tagline">
        <input value={site.tagline ?? ""} maxLength={200} onChange={(e) => setSite((s) => ({ ...s, tagline: e.target.value }))} className={`${small} w-full`} />
      </Field>
      <Field label="Language" hint="A language code such as en, fr or en-GB.">
        <input value={site.lang} maxLength={10} onChange={(e) => setSite((s) => ({ ...s, lang: e.target.value.trim() }))} className={`${small} w-24`} />
      </Field>
      <ImageField
        label="Logo"
        value={logo.image?.src ?? ""}
        onChange={(src) => setLogo({ image: src ? { src, alt: logo.image?.alt ?? site.title } : undefined })}
      />
      {logo.image && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-xs text-slate-600">Logo height</span>
          <NumberInput label="Logo height" value={logo.height} min={16} max={120} onChange={(v) => v && setLogo({ height: v })} />
          <span className="text-xs text-slate-500">px</span>
        </div>
      )}
      <Field label="Name next to the logo" hint="Leave empty to show only the logo image.">
        <input value={logo.title ?? ""} maxLength={80} onChange={(e) => setLogo({ title: e.target.value || undefined })} className={`${small} w-full`} />
      </Field>
      <Field label="Line under the name">
        <input value={logo.subtitle ?? ""} maxLength={120} onChange={(e) => setLogo({ subtitle: e.target.value || undefined })} className={`${small} w-full`} />
      </Field>
      <ImageField label="Browser tab icon (favicon)" value={site.favicon ?? ""} onChange={(src) => setSite((s) => ({ ...s, favicon: src || undefined }))} />
    </Section>
  );
}
