import Link from "next/link";
import { colorCss } from "@/theme/css";
import { Icon } from "./Icon";
import type { Menus } from "./menus";
import { MenuList } from "./NavMenu";
import type { FooterConfig } from "./schema";

type Props = { footer: FooterConfig; siteTitle: string; menus: Menus; colors: Record<string, string>; year?: number };

const LINK = "text-sm opacity-85 hover:opacity-100 hover:underline underline-offset-2";

export function footerText(text: string, year: number): string {
  return text.replace(/\{year\}/g, String(year));
}

export function SiteFooter({ footer, siteTitle, menus, colors, year = new Date().getFullYear() }: Props) {
  const bottomMenu = footer.bottom.menu ? (menus[footer.bottom.menu] ?? []) : [];
  const copyright = footerText(footer.bottom.copyright ?? `© {year} ${siteTitle}`, year);
  const showColumns = footer.layout !== "simple" && footer.columns.length > 0;
  const brand = footer.layout === "brand-columns" ? footer.brand : undefined;

  return (
    <footer
      className="[overflow-anchor:none]"
      style={{
        background: colorCss(footer.background, colors, "footer"),
        color: colorCss(footer.color, colors, "footerText"),
        boxShadow: footer.shadow ? `var(--shadow-${footer.shadow})` : undefined,
      }}
    >
      <div className="mx-auto w-full max-w-(--container) px-4 py-12 md:px-8">
        {(brand || showColumns) && (
          <div className="grid gap-10 md:grid-cols-12">
            {brand && (
              <div className="space-y-3 md:col-span-4">
                <div className="flex items-center gap-2">
                  {brand.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- uploaded logo
                    <img src={brand.logo.src} alt={brand.logo.alt || siteTitle} loading="lazy" decoding="async" className="h-8 w-auto" />
                  ) : (
                    <Icon icon={brand.icon} colors={colors} size={28} />
                  )}
                  {brand.title && <p className="text-lg font-bold text-fg">{brand.title}</p>}
                </div>
                {brand.text && <p className="text-sm leading-relaxed">{brand.text}</p>}
                {brand.meta && (
                  <p className="flex items-center gap-1.5 text-xs font-medium">
                    <Icon icon={brand.meta.icon} colors={colors} size={16} />
                    {brand.meta.text}
                  </p>
                )}
              </div>
            )}
            {showColumns && (
              <div className={`grid grid-cols-2 gap-8 sm:grid-cols-3 ${brand ? "md:col-span-8" : "md:col-span-12"} ${footer.columns.length >= 4 ? "lg:grid-cols-4" : ""}`}>
                {footer.columns.map((col, i) => (
                  <div key={i}>
                    <p className="mb-3 text-sm font-semibold text-fg">{col.heading}</p>
                    <MenuList items={menus[col.menu] ?? []} className="space-y-2" linkClass={LINK} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {footer.layout !== "simple" && footer.author && (
          <section aria-label={footer.author.heading} className="mt-10 overflow-hidden rounded-(--radius-xl) border border-line bg-card/85 shadow-sm">
            <div className="bg-primary px-5 py-2.5 text-sm font-bold text-on-primary">{footer.author.heading}</div>
            <div className="space-y-1.5 p-5">
              <p className="text-sm text-fg">
                Written by{" "}
                {footer.author.href ? (
                  <Link href={footer.author.href} className="font-semibold text-primary underline underline-offset-2 hover:opacity-85">
                    {footer.author.name}
                  </Link>
                ) : (
                  <span className="font-semibold text-fg">{footer.author.name}</span>
                )}
              </p>
              {footer.author.role && <p className="text-sm font-semibold text-secondary">{footer.author.role}</p>}
              {footer.author.bio && <p className="text-sm leading-relaxed text-fg/90">{footer.author.bio}</p>}
            </div>
          </section>
        )}

        {footer.layout !== "simple" && footer.notice && (
          <aside className="mt-10 rounded-(--radius-xl) border border-line bg-card/60 p-5">
            <p className="mb-2 flex items-center gap-2 font-semibold text-fg">
              <Icon icon={footer.notice.icon} colors={colors} size={20} />
              {footer.notice.title}
            </p>
            {footer.notice.body.split(/\n\s*\n/).map((para, i) => (
              <p key={i} className="mt-2 text-xs leading-relaxed">
                {para}
              </p>
            ))}
          </aside>
        )}

        <div
          className={`flex flex-col gap-3 text-sm ${footer.layout === "simple" ? "items-center text-center" : "mt-10 border-t border-line pt-6 md:flex-row md:items-center md:justify-between"}`}
        >
          <p>{copyright}</p>
          {bottomMenu.length > 0 && <MenuList items={bottomMenu} className="flex flex-wrap gap-x-5 gap-y-2" linkClass={LINK} />}
        </div>
      </div>
    </footer>
  );
}
