"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A menu link that knows whether it points at the current page.
export function NavLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const path = href.split(/[?#]/)[0] ?? "";
  // Links to a section (#…) point into a page rather than at it, so they are never "current".
  const active = !href.includes("#") && (path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`));
  const internal = href.startsWith("/") && !href.startsWith("//");
  return internal ? (
    <Link href={href} aria-current={active ? "page" : undefined} data-active={active} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} data-active={false} className={className}>
      {children}
    </a>
  );
}
