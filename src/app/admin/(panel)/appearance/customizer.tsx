"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ui } from "@/components/ui/styles";
import type { SiteConfig } from "@/site-parts/schema";
import { PREVIEW_MESSAGE, PREVIEW_READY } from "@/site-parts/ThemePreviewListener";
import { themeCss } from "@/theme/css";
import { googleFontsUrl } from "@/theme/fonts";
import { themeSchema, type Theme } from "@/theme/schema";
import { saveSiteAction, saveThemeAction } from "./actions";
import { PaletteSection, QuickColorsSection } from "./colors-section";
import { IdentitySection } from "./identity-section";
import { ImagesSection } from "./images-section";
import { LayoutSection } from "./layout-section";
import { TypographySection } from "./type-section";

const PAGES = [
  { label: "Home", path: "/" },
  { label: "Home – product cards", path: "/#most-searched" },
  { label: "Blog", path: "/blog" },
  { label: "Authors", path: "/authors" },
];

// SPEC.md §7.3: controls on the left, the real site on the right, updated live over postMessage.
export function Customizer({ initialTheme, initialSite }: { initialTheme: Theme; initialSite: SiteConfig }) {
  const [theme, setThemeState] = useState(initialTheme);
  const [site, setSiteState] = useState(initialSite);
  const [saved, setSaved] = useState({ theme: initialTheme, site: initialSite });
  const [page, setPage] = useState("/");
  const [frameKey, setFrameKey] = useState(0);
  const [message, setMessage] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const frame = useRef<HTMLIFrameElement>(null);

  const dirty = theme !== saved.theme || site !== saved.site;
  const setTheme = useCallback((update: (t: Theme) => Theme) => setThemeState(update), []);
  const setSite = useCallback((update: (s: SiteConfig) => SiteConfig) => setSiteState(update), []);

  const valid = useMemo(() => themeSchema.safeParse(theme), [theme]);

  const sendPreview = useCallback(() => {
    if (!valid.success) return;
    frame.current?.contentWindow?.postMessage(
      {
        type: PREVIEW_MESSAGE,
        css: themeCss(valid.data),
        fontsUrl: googleFontsUrl([valid.data.typography.fonts.heading, valid.data.typography.fonts.body]),
      },
      window.location.origin,
    );
  }, [valid]);

  useEffect(sendPreview, [sendPreview]);

  useEffect(() => {
    const onReady = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === frame.current?.contentWindow && e.data?.type === PREVIEW_READY) sendPreview();
    };
    window.addEventListener("message", onReady);
    return () => window.removeEventListener("message", onReady);
  }, [sendPreview]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () =>
    startTransition(async () => {
      const [t, s] = await Promise.all([saveThemeAction(theme), saveSiteAction(site)]);
      const error = (!t.ok && t.error) || (!s.ok && s.error);
      if (error) return setMessage({ error });
      setSaved({ theme, site });
      setMessage({ ok: "Saved. The live site is updated." });
      setFrameKey((k) => k + 1);
    });

  const discard = () => {
    setThemeState(saved.theme);
    setSiteState(saved.site);
    setMessage(null);
  };

  return (
    <div className="-m-4 flex h-[calc(100vh-4.1rem)] flex-col md:-m-8 lg:flex-row">
      <aside aria-label="Appearance settings" className="flex w-full shrink-0 flex-col border-r border-slate-200 bg-white lg:w-[24rem]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
          <h1 className="mr-auto text-lg font-semibold">Appearance</h1>
          <button type="button" onClick={discard} disabled={!dirty || pending} className={ui.button}>
            Discard
          </button>
          <button type="button" onClick={save} disabled={!dirty || pending || !valid.success} className={ui.primary}>
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
        {(message || !valid.success) && (
          <p role={message?.error || !valid.success ? "alert" : "status"} className={`px-4 py-2 text-sm ${message?.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
            {!valid.success ? `Fix this first: ${valid.error.issues[0]?.path.join(" › ")} ${valid.error.issues[0]?.message}` : (message?.error ?? message?.ok)}
          </p>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <QuickColorsSection theme={theme} setTheme={setTheme} />
          <PaletteSection theme={theme} setTheme={setTheme} />
          <TypographySection theme={theme} setTheme={setTheme} />
          <LayoutSection theme={theme} setTheme={setTheme} />
          <ImagesSection theme={theme} setTheme={setTheme} />
          <IdentitySection site={site} setSite={setSite} />
          <div className="p-4">
            <Link href="/admin/appearance/header-footer" className={`${ui.button} w-full`}>
              Header & footer builder →
            </Link>
            <Link href="/admin/site" className={`${ui.button} mt-2 w-full`}>
              Switch website (save, install, start over) →
            </Link>
          </div>
        </div>
      </aside>

      <section aria-label="Live preview" className="flex min-h-[60vh] min-w-0 flex-1 flex-col bg-slate-100">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 text-sm">
          <span className="text-slate-500">Preview</span>
          <select aria-label="Preview page" value={page} onChange={(e) => setPage(e.target.value)} className="rounded border border-slate-300 px-2 py-1">
            {PAGES.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label}
              </option>
            ))}
          </select>
          {dirty && <span className="ml-auto text-xs text-amber-700">Unsaved changes are only in this preview</span>}
        </div>
        <iframe ref={frame} key={frameKey} src={page} title="Site preview" className="min-h-0 w-full flex-1 bg-white" onLoad={sendPreview} />
      </section>
    </div>
  );
}
