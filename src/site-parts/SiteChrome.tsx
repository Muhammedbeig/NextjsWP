import { getMenus, getPageIcons, getSiteConfig, getTheme } from "@/lib/settings";
import { plusJakarta } from "@/theme/next-fonts";
import { siteIcons } from "./icons";
import { MobileBottomNav } from "./MobileBottomNav";
import { SiteScrollReset } from "./ScrollReset";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { ThemeStyle } from "./ThemeStyle";

// Theme, header and footer around page content. Used by the public site and by the editor's canvas,
// so what you edit looks exactly like the live site.
export async function SiteChrome({ children, extraIcons = [] }: { children: React.ReactNode; extraIcons?: string[] }) {
  const [theme, site, menus, pageIcons] = await Promise.all([getTheme(), getSiteConfig(), getMenus(), getPageIcons()]);
  return (
    <>
      <ThemeStyle theme={theme} icons={[...new Set([...siteIcons(site), ...pageIcons, ...extraIcons])]} />
      <SiteScrollReset />
      <div lang={site.lang} className={`${plusJakarta.variable} site flex min-h-screen flex-col pb-16 lg:pb-0`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-card focus:px-3 focus:py-2">
          Skip to content
        </a>
        <SiteHeader header={site.header} siteTitle={site.title} menus={menus} colors={theme.colors} />
        <div id="main" className="flex-1">
          {children}
        </div>
        <SiteFooter footer={site.footer} siteTitle={site.title} menus={menus} colors={theme.colors} />
        <MobileBottomNav />
      </div>
    </>
  );
}
