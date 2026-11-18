"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { ui } from "@/components/ui/styles";
import { siteIcons } from "@/site-parts/icons";
import type { Menus } from "@/site-parts/menus";
import { siteSchema, type FooterConfig, type HeaderConfig, type SiteConfig } from "@/site-parts/schema";
import { SiteFooter } from "@/site-parts/SiteFooter";
import { SiteHeader } from "@/site-parts/SiteHeader";
import { themeCss } from "@/theme/css";
import { googleFontsUrl, iconFontUrl } from "@/theme/fonts";
import type { Theme } from "@/theme/schema";
import { saveSiteAction } from "../actions";
import { FooterForm } from "./footer-form";
import { HeaderForm } from "./header-form";
import { PreviewFrame } from "./preview-frame";

// SPEC.md §7.5: forms on the left, the real header/footer components rendered live on the right.
export function HeaderFooterBuilder({
  initialSite,
  theme,
  menus,
  menuList,
}: {
  initialSite: SiteConfig;
  theme: Theme;
  menus: Menus;
  menuList: { id: string; name: string }[];
}) {
  const [site, setSite] = useState(initialSite);
  const [saved, setSaved] = useState(initialSite);
  const [tab, setTab] = useState<"header" | "footer">("header");
  const [width, setWidth] = useState<"desktop" | "phone">("desktop");
  const [message, setMessage] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = site !== saved;
  const check = useMemo(() => siteSchema.safeParse(site), [site]);
  const css = useMemo(() => themeCss(theme), [theme]);
  const fonts = googleFontsUrl([theme.typography.fonts.heading, theme.typography.fonts.body]);
  const icons = iconFontUrl(siteIcons(check.success ? check.data : site));
  const links = useMemo(() => [fonts, icons].filter((l): l is string => !!l), [fonts, icons]);
  const shadows = Object.keys(theme.shadows);

  const setHeader = (patch: Partial<HeaderConfig>) => setSite((s) => ({ ...s, header: { ...s.header, ...patch } }));
  const setFooter = (patch: Partial<FooterConfig>) => setSite((s) => ({ ...s, footer: { ...s.footer, ...patch } }));

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () =>
    startTransition(async () => {
      const res = await saveSiteAction(site);
      if (!res.ok) return setMessage({ error: res.error });
      setSaved(site);
      setMessage({ ok: "Saved. The live site is updated." });
    });

  return (
    <div className="-m-4 flex h-[calc(100vh-4.1rem)] flex-col md:-m-8 lg:flex-row">
      <aside aria-label="Header and footer settings" className="flex w-full shrink-0 flex-col border-r border-slate-200 bg-white lg:w-[24rem]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
          <Link href="/admin/appearance" className="text-sm text-slate-600 hover:underline">
            ← Appearance
          </Link>
          <span className="mr-auto" />
          <button type="button" onClick={() => (setSite(saved), setMessage(null))} disabled={!dirty || pending} className={ui.button}>
            Discard
          </button>
          <button type="button" onClick={save} disabled={!dirty || pending || !check.success} className={ui.primary}>
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
        <div role="tablist" className="flex border-b border-slate-200 text-sm">
          {(["header", "footer"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 font-medium capitalize ${tab === t ? "border-b-2 border-slate-900" : "text-slate-500"}`}
            >
              {t}
            </button>
          ))}
        </div>
        {(message || !check.success) && (
          <p role={message?.ok && check.success ? "status" : "alert"} className={`px-4 py-2 text-sm ${message?.ok && check.success ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
            {!check.success ? `Fix this first: ${check.error.issues[0]?.path.join(" › ")}: ${check.error.issues[0]?.message}` : (message?.error ?? message?.ok)}
          </p>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {tab === "header" ? (
            <HeaderForm header={site.header} set={setHeader} colors={theme.colors} shadows={shadows} menus={menuList} />
          ) : (
            <FooterForm footer={site.footer} set={setFooter} colors={theme.colors} shadows={shadows} menus={menuList} />
          )}
          <p className="p-4 text-xs text-slate-500">
            Menus are edited under{" "}
            <Link href="/admin/menus" className="underline">
              Menus
            </Link>
            . Icons are names from Google&apos;s Material Symbols, e.g. verified, info, schedule.
          </p>
        </div>
      </aside>

      <section aria-label="Live preview" className="flex min-h-[60vh] min-w-0 flex-1 flex-col bg-slate-100">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 text-sm">
          <span className="text-slate-500">Preview</span>
          {(["desktop", "phone"] as const).map((w) => (
            <button key={w} type="button" aria-pressed={width === w} onClick={() => setWidth(w)} className={`rounded px-2 py-1 capitalize ${width === w ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`}>
              {w}
            </button>
          ))}
          {dirty && <span className="ml-auto text-xs text-amber-700">Not saved yet</span>}
        </div>
        <div className="min-h-0 flex-1 p-4">
          <PreviewFrame css={css} links={links} width={width === "phone" ? 375 : "100%"}>
            <div className="site min-h-screen">
              {tab === "header" ? (
                <>
                  <SiteHeader header={site.header} siteTitle={site.title} menus={menus} colors={theme.colors} />
                  <div className="mx-auto max-w-(--container) space-y-3 px-6 py-10">
                    <div className="h-8 w-2/3 rounded bg-fg/10" />
                    <div className="h-4 w-full rounded bg-fg/5" />
                    <div className="h-4 w-5/6 rounded bg-fg/5" />
                  </div>
                </>
              ) : (
                <div className="flex min-h-screen flex-col">
                  <div className="mx-auto w-full max-w-(--container) flex-1 space-y-3 px-6 py-10">
                    <div className="h-4 w-full rounded bg-fg/5" />
                    <div className="h-4 w-4/6 rounded bg-fg/5" />
                  </div>
                  <SiteFooter footer={site.footer} siteTitle={site.title} menus={menus} colors={theme.colors} />
                </div>
              )}
            </div>
          </PreviewFrame>
        </div>
      </section>
    </div>
  );
}
