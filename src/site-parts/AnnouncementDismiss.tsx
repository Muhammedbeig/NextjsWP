"use client";

import { useEffect } from "react";

// Hides the announcement bar and remembers it (per message text) in this browser.
export function AnnouncementDismiss({ storageKey }: { storageKey: string }) {
  const key = `nc-announcement:${storageKey}`;

  useEffect(() => {
    try {
      if (localStorage.getItem(key)) document.querySelector<HTMLElement>("[data-announcement]")?.setAttribute("hidden", "");
    } catch {
      // Storage blocked: the bar just stays visible.
    }
  }, [key]);

  return (
    <button
      type="button"
      aria-label="Dismiss announcement"
      onClick={(e) => {
        e.currentTarget.closest("[data-announcement]")?.setAttribute("hidden", "");
        try {
          localStorage.setItem(key, "1");
        } catch {
          // Ignore: dismissal lasts for this page only.
        }
      }}
      className="ml-2 shrink-0 rounded px-1 opacity-80 hover:opacity-100"
    >
      ✕
    </button>
  );
}
