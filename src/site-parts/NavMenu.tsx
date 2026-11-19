import { colorCss } from "@/theme/css";
import type { MenuItem } from "./menus";
import { NavLink } from "./NavLink";

type Style = "links" | "pills" | "underline";
type Active = { background?: string; color?: string } | undefined;

const ITEM: Record<Style, string> = {
  links: "rounded-md px-3 py-2 opacity-85 hover:opacity-100 data-[active=true]:opacity-100 data-[active=true]:font-semibold data-[active=true]:text-(--nav-active-color)",
  pills:
    "rounded-full border border-current/15 px-4 py-1.5 whitespace-nowrap hover:bg-current/10 data-[active=true]:border-transparent data-[active=true]:bg-(--nav-active-bg) data-[active=true]:text-(--nav-active-color)",
  underline:
    "border-b-2 border-transparent px-1 py-2 opacity-85 hover:opacity-100 data-[active=true]:border-(--nav-active-color) data-[active=true]:text-(--nav-active-color) data-[active=true]:opacity-100",
};

export function navStyleVars(active: Active, colors: Record<string, string>): React.CSSProperties {
  return {
    "--nav-active-bg": colorCss(active?.background, colors, "accent"),
    "--nav-active-color": colorCss(active?.color, colors, active?.background ? "accentText" : "accent"),
  } as React.CSSProperties;
}

function Label({ item }: { item: MenuItem }) {
  return <>{item.label}</>;
}

// Horizontal menu with one level of dropdowns (hover or keyboard focus).
export function NavMenu({
  items,
  style,
  active,
  colors,
  className = "",
  label,
}: {
  items: MenuItem[];
  style: Style;
  active?: Active;
  colors: Record<string, string>;
  className?: string;
  label: string;
}) {
  if (items.length === 0) return null;
  return (
    <nav aria-label={label} className={className} style={navStyleVars(active, colors)}>
      <ul className={`flex items-center ${style === "underline" ? "gap-5" : "gap-1"}`}>
        {items.map((item, i) => (
          <li key={i} className="group relative">
            {item.href ? (
              <NavLink href={item.href} className={`inline-flex items-center text-[15px] ${ITEM[style]}`}>
                <Label item={item} />
                {item.children?.length ? <span aria-hidden className="ml-1 text-xs">▾</span> : null}
              </NavLink>
            ) : (
              <span className={`inline-flex cursor-default items-center text-[15px] ${ITEM[style]}`} tabIndex={item.children?.length ? 0 : undefined}>
                <Label item={item} />
                {item.children?.length ? <span aria-hidden className="ml-1 text-xs">▾</span> : null}
              </span>
            )}
            {item.children?.length ? (
              <ul className="invisible absolute left-0 top-full z-50 min-w-48 rounded-(--radius-lg) border border-line bg-card p-1 text-fg opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {item.children.map((child, j) => (
                  <li key={j}>
                    {child.href ? (
                      <NavLink href={child.href} className="block rounded-(--radius-md) px-3 py-2 text-sm hover:bg-fg/5 data-[active=true]:font-semibold">
                        {child.label}
                      </NavLink>
                    ) : (
                      <span className="block px-3 py-2 text-sm">{child.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Plain vertical list (mobile drawer, footer columns).
export function MenuList({ items, className = "", linkClass = "" }: { items: MenuItem[]; className?: string; linkClass?: string }) {
  return (
    <ul className={className}>
      {items.map((item, i) => (
        <li key={i}>
          {item.href ? (
            <NavLink href={item.href} className={linkClass}>
              {item.label}
            </NavLink>
          ) : (
            <span className={linkClass}>{item.label}</span>
          )}
          {item.children?.length ? <MenuList items={item.children} className="ml-4" linkClass={linkClass} /> : null}
        </li>
      ))}
    </ul>
  );
}
