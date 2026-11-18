import { iconParts, type IconValue } from "@/theme/values";
import type { SiteConfig } from "./schema";

// Every icon the header and footer use, so the icon font can be subset.
export function siteIcons(site: SiteConfig): string[] {
  const { header, footer } = site;
  const all: (IconValue | undefined)[] = [
    ...(header.announcement ? [...header.announcement.start, ...header.announcement.end].map((i) => i.icon) : []),
    ...header.actions.map((a) => a.icon),
    footer.brand?.icon,
    footer.brand?.meta?.icon,
    footer.notice?.icon,
  ];
  return all.map((i) => iconParts(i)?.name).filter((n): n is string => !!n);
}
