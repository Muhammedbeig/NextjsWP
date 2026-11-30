"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavTab = {
  label: string;
  href: string;
  match: (pathname: string) => boolean;
  icon: React.ReactNode;
};

const TABS: NavTab[] = [
  {
    label: "Menu",
    href: "/",
    match: (p) => p === "/",
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
      </svg>
    ),
  },
  {
    label: "Drinks",
    href: "/starbucks-drinks-menu",
    match: (p) => p.startsWith("/starbucks-drinks") || p.startsWith("/starbucks-coffee") || p.startsWith("/starbucks-cold-brew") || p.startsWith("/starbucks-tea") || p.startsWith("/starbucks-matcha") || p.startsWith("/starbucks-chai") || p.startsWith("/starbucks-refreshers") || p.startsWith("/starbucks-frappuccino") || p.startsWith("/starbucks-espresso") || p.startsWith("/starbucks-latte"),
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
        <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
        <path d="M6 2v3M10 2v3M14 2v3" />
      </svg>
    ),
  },
  {
    label: "Food",
    href: "/starbucks-food-menu",
    match: (p) => p.startsWith("/starbucks-food") || p.startsWith("/starbucks-breakfast") || p.startsWith("/starbucks-bakery") || p.startsWith("/starbucks-lunch") || p.startsWith("/starbucks-egg-bites") || p.startsWith("/starbucks-cake-pops") || p.startsWith("/starbucks-snacks") || p.startsWith("/starbucks-protein-boxes"),
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 14a8 8 0 0 1 16 0v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3Z" />
        <path d="M8.5 11.5 10 15M15.5 11.5 14 15" />
      </svg>
    ),
  },
  {
    label: "Sizes",
    href: "/starbucks-sizes",
    match: (p) => p.startsWith("/starbucks-sizes") || p.startsWith("/starbucks-customizations") || p.startsWith("/starbucks-nutrition") || p.startsWith("/starbucks-caffeine") || p.startsWith("/starbucks-allergen"),
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 6h12l-1.5 14h-9L6 6Z" />
        <path d="M4 6h16M9 3h6l1 3H8l1-3Z" />
      </svg>
    ),
  },
];

// Adaptive 4-tab bottom navigation for mobile/tablet (< lg). Hides on scroll down, reappears on scroll up or near top/bottom.
export function MobileBottomNav() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastY.current = window.scrollY;
    const update = () => {
      ticking.current = false;
      const y = window.scrollY;
      const delta = y - lastY.current;
      const nearTop = y < 48;
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 48;

      if (nearTop || nearBottom) {
        setVisible(true);
      } else if (delta > 8) {
        setVisible(false);
      } else if (delta < -8) {
        setVisible(true);
      }
      lastY.current = y;
    };

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label="Quick navigation"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface-lowest/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <li key={tab.href} className="flex">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] leading-tight transition-colors ${
                  active ? "font-semibold text-primary" : "font-medium text-muted hover:text-fg"
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-primary/12 text-primary" : ""}`}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
