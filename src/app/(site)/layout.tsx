import type { Metadata } from "next";
import { getMenus, getPageIcons, getSiteConfig, getTheme } from "@/lib/settings";
import { siteIcons } from "@/site-parts/icons";
import { SiteFooter } from "@/site-parts/SiteFooter";
import { SiteHeader } from "@/site-parts/SiteHeader";
import { ThemePreviewListener } from "@/site-parts/ThemePreviewListener";
import { ThemeStyle } from "@/site-parts/ThemeStyle";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: { absolute: site.title, template: `%s · ${site.title}` },
    description: site.tagline || undefined,
    icons: site.favicon ? { icon: site.favicon } : undefined,
  };
}

// Theme, header and footer come from Setting["theme"], Setting["site"] and the menus (SPEC.md §7).
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [theme, site, menus, pageIcons] = await Promise.all([getTheme(), getSiteConfig(), getMenus(), getPageIcons()]);
  return (
    <>
      <ThemeStyle theme={theme} icons={[...siteIcons(site), ...pageIcons]} />
      <div lang={site.lang} className="site flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-card focus:px-3 focus:py-2">
          Skip to content
        </a>
        <SiteHeader header={site.header} siteTitle={site.title} menus={menus} colors={theme.colors} />
        <div id="main" className="flex-1">
          {children}
        </div>
        <SiteFooter footer={site.footer} siteTitle={site.title} menus={menus} colors={theme.colors} />
      </div>
      <ThemePreviewListener />
    </>
  );
}
