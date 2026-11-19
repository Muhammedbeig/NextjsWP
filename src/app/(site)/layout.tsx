import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/settings";
import { SiteChrome } from "@/site-parts/SiteChrome";
import { ThemePreviewListener } from "@/site-parts/ThemePreviewListener";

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
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      <ThemePreviewListener />
    </>
  );
}
