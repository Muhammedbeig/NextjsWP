import Link from "next/link";
import { colorCss } from "@/theme/css";
import { visibilityClass } from "@/theme/values";
import { AnnouncementDismiss } from "./AnnouncementDismiss";
import { Icon } from "./Icon";
import type { MenuItem, Menus } from "./menus";
import { MenuList, NavMenu, navStyleVars } from "./NavMenu";
import type { BarItem, HeaderAction, HeaderConfig } from "./schema";

type Props = { header: HeaderConfig; siteTitle: string; menus: Menus; colors: Record<string, string> };

const CONTAINER = "mx-auto w-full max-w-(--container) px-4 md:px-8";

// A side-scrolling row clips dropdowns, so sub-items join the row there.
const flattenMenu = (items: MenuItem[]): MenuItem[] => items.flatMap(({ children, ...item }) => [item, ...(children ?? [])]);

function BarItems({ items, colors }: { items: BarItem[]; colors: Record<string, string> }) {
  return items.map((item, i) => {
    const content = (
      <>
        <Icon icon={item.icon} colors={colors} size={16} />
        <span>{item.text}</span>
      </>
    );
    const cls = `inline-flex items-center gap-1.5 ${visibilityClass(item.visibility)}`;
    const style = item.color ? { color: colorCss(item.color, colors, "accentText") } : undefined;
    return item.href ? (
      <a key={i} href={item.href} className={`${cls} underline-offset-2 hover:underline`} style={style}>
        {content}
      </a>
    ) : (
      <span key={i} className={cls} style={style}>
        {content}
      </span>
    );
  });
}

function Action({ action, colors }: { action: HeaderAction; colors: Record<string, string> }) {
  const vis = visibilityClass(action.visibility);
  const bg = action.background ? colorCss(action.background, colors, "accent") : undefined;
  const fg = action.color ? colorCss(action.color, colors, "accentText") : undefined;
  const label = action.text || (typeof action.icon === "string" ? action.icon.replace(/_/g, " ") : "Link");
  const inner = (
    <>
      <Icon icon={action.icon} colors={colors} size={action.type === "avatar" ? 22 : 18} />
      {action.type !== "avatar" && action.text && <span>{action.text}</span>}
    </>
  );
  const cls = {
    button: "inline-flex h-10 items-center gap-2 rounded-(--button-radius) bg-accent px-5 text-sm font-semibold text-on-accent hover:opacity-90",
    link: "inline-flex items-center gap-1.5 text-sm font-medium hover:underline",
    chip: "inline-flex h-9 items-center gap-1.5 rounded-full border border-current/20 px-3 text-sm font-medium",
    avatar: "inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-on-accent",
  }[action.type];
  const style = { ...(bg ? { background: bg } : {}), ...(fg ? { color: fg } : {}) };
  return action.href ? (
    <a href={action.href} className={`${cls} ${vis}`} style={style} aria-label={action.type === "avatar" ? label : undefined}>
      {inner}
    </a>
  ) : (
    <span className={`${cls} ${vis}`} style={style} aria-label={action.type === "avatar" ? label : undefined} role={action.type === "avatar" ? "img" : undefined}>
      {inner}
    </span>
  );
}

// In the bar it hides below tablets unless told otherwise; phones get it in the menu drawer instead.
function SearchBox({ search, compact, inDrawer }: { search: NonNullable<HeaderConfig["search"]>; compact?: boolean; inDrawer?: boolean }) {
  const id = inDrawer ? "site-search-drawer" : "site-search";
  const visibility = inDrawer ? "" : visibilityClass(search.visibility ?? { hideBelow: "md" });
  return (
    <form action="/search" method="get" role="search" className={`relative ${compact ? "w-56" : "w-full max-w-xl"} ${visibility}`}>
      <label className="sr-only" htmlFor={id}>
        Search
      </label>
      <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 opacity-60">
        <path fill="currentColor" d="M9.5 3a6.5 6.5 0 0 1 5.2 10.4l5.4 5.4-1.4 1.4-5.4-5.4A6.5 6.5 0 1 1 9.5 3Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
      </svg>
      <input
        id={id}
        name="q"
        type="search"
        placeholder={search.placeholder}
        className={`h-11 w-full rounded-full border border-current/15 bg-card/70 pl-10 text-sm text-fg outline-none focus:border-accent ${search.badge ? "pr-24" : "pr-4"}`}
      />
      {search.badge && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-fg/5 px-2.5 py-1 text-xs font-semibold text-muted">{search.badge}</span>
      )}
    </form>
  );
}

function Logo({ header, siteTitle, colors }: { header: HeaderConfig; siteTitle: string; colors: Record<string, string> }) {
  const { logo } = header;
  const title = logo.title ?? (logo.image ? undefined : siteTitle);
  return (
    <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
      {logo.image && (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded logo, any size
        <img src={logo.image.src} alt={logo.image.alt || siteTitle} style={{ height: logo.height }} className="w-auto" />
      )}
      {(title || logo.subtitle) && (
        <span className="min-w-0 leading-tight">
          {title && (
            <span className="block truncate text-lg font-extrabold tracking-tight" style={logo.titleColor ? { color: colorCss(logo.titleColor, colors, "accent") } : undefined}>
              {title}
            </span>
          )}
          {logo.subtitle && <span className="block truncate text-xs opacity-70">{logo.subtitle}</span>}
        </span>
      )}
    </Link>
  );
}

export function SiteHeader({ header, siteTitle, menus, colors }: Props) {
  const nav = header.nav ? (menus[header.nav.menu] ?? []) : [];
  const subnav = header.subnav ? (menus[header.subnav.menu] ?? []) : [];
  const search = header.search && header.search.enabled !== false ? header.search : null;
  const announcement = header.announcement && header.announcement.enabled !== false ? header.announcement : null;
  const sticky = header.position !== "static";

  const navMenu = header.nav && nav.length > 0 && (
    <NavMenu items={nav} style={header.nav.style} active={header.nav.active} colors={colors} label="Main" className="hidden md:block" />
  );
  const actions = header.actions.length > 0 && (
    <div className="flex shrink-0 items-center gap-2">
      {header.actions.map((a, i) => (
        <Action key={i} action={a} colors={colors} />
      ))}
    </div>
  );
  const drawerItems = [...nav, ...subnav];
  const hasDrawer = drawerItems.length > 0 || !!search;

  return (
    <header className={`${sticky ? "sticky top-0" : "relative"} z-40`}>
      {announcement && (
        <div
          data-announcement
          className="text-xs font-medium"
          style={{ background: colorCss(announcement.background, colors, "accent"), color: colorCss(announcement.color, colors, "accentText") }}
        >
          <div className={`${CONTAINER} flex min-h-9 items-center justify-between gap-4 py-1.5`}>
            <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${visibilityClass(announcement.startVisibility)}`}>
              <BarItems items={announcement.start} colors={colors} />
            </div>
            <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${visibilityClass(announcement.endVisibility)}`}>
              <BarItems items={announcement.end} colors={colors} />
            </div>
            {announcement.dismissible && <AnnouncementDismiss storageKey={[...announcement.start, ...announcement.end].map((i) => i.text).join("|").slice(0, 80)} />}
          </div>
        </div>
      )}

      <div
        style={{
          background: colorCss(header.background, colors, "header"),
          color: colorCss(header.color, colors, "headerText"),
          boxShadow: header.shadow ? `var(--shadow-${header.shadow})` : undefined,
          backdropFilter: header.glass ? "saturate(180%) blur(12px)" : undefined,
          WebkitBackdropFilter: header.glass ? "saturate(180%) blur(12px)" : undefined,
        }}
      >
        <div className={`${CONTAINER} flex items-center gap-4`} style={{ minHeight: header.height }}>
          {hasDrawer && (
            <details className="group/drawer md:hidden">
              <summary aria-label="Menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md hover:bg-current/10 [&::-webkit-details-marker]:hidden">
                <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6">
                  <path fill="currentColor" d="M3 6h18v2H3V6Zm0 5h18v2H3v-2Zm0 5h18v2H3v-2Z" />
                </svg>
              </summary>
              <div className="absolute inset-x-0 top-full z-50 max-h-[70vh] space-y-3 overflow-y-auto border-t border-line bg-card p-4 text-fg shadow-lg">
                {search && <SearchBox search={search} inDrawer />}
                <MenuList items={drawerItems} className="space-y-1" linkClass="block rounded-md px-3 py-2 font-medium hover:bg-fg/5 data-[active=true]:text-accent" />
              </div>
            </details>
          )}

          {header.layout === "logo-center" ? (
            <>
              <div className="flex flex-1 items-center">{navMenu}</div>
              <Logo header={header} siteTitle={siteTitle} colors={colors} />
              <div className="flex flex-1 items-center justify-end gap-3">
                {search && <SearchBox search={search} compact />}
                {actions}
              </div>
            </>
          ) : header.layout === "logo-search-actions" ? (
            <>
              <Logo header={header} siteTitle={siteTitle} colors={colors} />
              <div className="flex flex-1 justify-center">{search && <SearchBox search={search} />}</div>
              {actions}
            </>
          ) : (
            <>
              <Logo header={header} siteTitle={siteTitle} colors={colors} />
              <div className="flex flex-1 items-center">{navMenu}</div>
              {search && <SearchBox search={search} compact />}
              {actions}
            </>
          )}
        </div>

        {header.layout === "logo-search-actions" && navMenu && (
          <div className={`${CONTAINER} hidden pb-2 md:block`}>{navMenu}</div>
        )}
      </div>

      {header.subnav && subnav.length > 0 && (
        <div style={{ background: colorCss(header.subnav.background, colors, "card"), ...navStyleVars(header.subnav.active, colors) }} className="border-t border-line">
          <div className={CONTAINER}>
            <NavMenu
              items={header.subnav.scroll === "horizontal" ? flattenMenu(subnav) : subnav}
              style={header.subnav.style}
              active={header.subnav.active}
              colors={colors}
              label="Sections"
              className={`py-2 ${header.subnav.scroll === "horizontal" ? "overflow-x-auto [scrollbar-width:none] [&>ul]:w-max" : "[&>ul]:flex-wrap"}`}
            />
          </div>
        </div>
      )}
    </header>
  );
}
