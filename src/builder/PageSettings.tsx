"use client";

import { useState } from "react";
import { customJsonLdSchema, type PageSeo } from "@/blocks/schema";
import type { PageDraft } from "@/site-pages/draft";

const input = "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const label = "block text-xs font-medium text-slate-600";

const AUTO = [
  { key: "website", label: "WebSite & Organization", hint: "Homepage only" },
  { key: "breadcrumbs", label: "Breadcrumbs", hint: "Home › this page" },
  { key: "faq", label: "FAQ", hint: "From FAQ sections" },
  { key: "menu", label: "Menu items", hint: "From product cards; no prices or ratings" },
] as const;

function CustomJsonLd({ value, onChange }: { value: unknown; onChange: (v: unknown | null) => void }) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-1">
      <textarea
        className={`${input} min-h-32 font-mono text-xs`}
        value={text}
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          try {
            const parsed = customJsonLdSchema.safeParse(JSON.parse(text));
            if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Not valid structured data");
            setError(null);
            onChange(parsed.data);
          } catch {
            setError("This isn't valid JSON");
          }
        }}
      />
      <div className="flex justify-between">
        {error ? <span className="text-xs text-red-700">{error}</span> : <span className="text-xs text-slate-500">Saved when you leave the box.</span>}
        <button type="button" className="text-xs text-red-700 hover:underline" onClick={() => onChange(null)}>
          Remove
        </button>
      </div>
    </div>
  );
}

// Title, URL, SEO and structured data for the whole page.
export function PageSettings({ draft, onChange, isAdmin, error }: { draft: PageDraft; onChange: (d: PageDraft, mergeKey?: string) => void; isAdmin: boolean; error?: { path?: string; error: string } }) {
  const seo = draft.seo;
  const setSeo = (patch: Partial<PageSeo>, key?: string) => onChange({ ...draft, seo: { ...seo, ...patch } }, key);
  const sd = { website: true, breadcrumbs: true, faq: true, menu: true, custom: [] as unknown[], ...seo.structuredData };
  const setSd = (patch: Partial<typeof sd>) => setSeo({ structuredData: { ...sd, ...patch } as PageSeo["structuredData"] });

  return (
    <div className="space-y-4 p-3">
      <h2 className="text-sm font-semibold">Page settings</h2>
      <label className="block space-y-1">
        <span className={label}>Title</span>
        <input className={input} value={draft.title} onChange={(e) => onChange({ ...draft, title: e.target.value }, "title")} />
      </label>
      <label className="block space-y-1">
        <span className={label}>URL</span>
        <span className="flex items-center gap-1 text-sm">
          <span className="text-slate-500">/</span>
          <input className={input} value={draft.slug} onChange={(e) => onChange({ ...draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9/-]/g, "-") }, "slug")} />
        </span>
        {error?.path === "slug" && <span className="block text-xs text-red-700">{error.error}</span>}
      </label>

      <fieldset className="space-y-2 rounded border border-slate-200 p-2">
        <legend className="px-1 text-xs font-semibold text-slate-700">Search engines</legend>
        <label className="block space-y-1">
          <span className={label}>SEO title ({(seo.title ?? "").length}/60 recommended)</span>
          <input className={input} value={seo.title ?? ""} placeholder={draft.title} onChange={(e) => setSeo({ title: e.target.value || undefined }, "seo.title")} />
        </label>
        <label className="block space-y-1">
          <span className={label}>Meta description ({(seo.description ?? "").length}/160 recommended)</span>
          <textarea className={`${input} min-h-16`} value={seo.description ?? ""} onChange={(e) => setSeo({ description: e.target.value || undefined }, "seo.description")} />
        </label>
        <label className="block space-y-1">
          <span className={label}>Social share image</span>
          <input className={input} value={seo.ogImage ?? ""} placeholder="/uploads/… or https://…" onChange={(e) => setSeo({ ogImage: e.target.value || undefined }, "seo.ogImage")} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={seo.noindex === true} onChange={(e) => setSeo({ noindex: e.target.checked || undefined })} />
          Hide this page from search engines
        </label>
      </fieldset>

      <fieldset className="space-y-2 rounded border border-slate-200 p-2">
        <legend className="px-1 text-xs font-semibold text-slate-700">Structured data (automatic)</legend>
        {AUTO.map((a) => (
          <label key={a.key} className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4" checked={sd[a.key]} onChange={(e) => setSd({ [a.key]: e.target.checked })} />
            <span>
              {a.label}
              <span className="block text-xs text-slate-500">{a.hint}</span>
            </span>
          </label>
        ))}
        {isAdmin && (
          <div className="space-y-2 border-t border-slate-200 pt-2">
            <span className={label}>Your own structured data (JSON-LD, schema.org)</span>
            {sd.custom.map((c, i) => (
              <CustomJsonLd
                key={i}
                value={c}
                onChange={(v) => setSd({ custom: v === null ? sd.custom.filter((_, j) => j !== i) : sd.custom.map((x, j) => (j === i ? v : x)) })}
              />
            ))}
            <button
              type="button"
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs hover:bg-slate-100"
              onClick={() => setSd({ custom: [...sd.custom, { "@context": "https://schema.org", "@type": "HowTo", name: draft.title }] })}
            >
              + Add structured data
            </button>
          </div>
        )}
      </fieldset>
    </div>
  );
}
