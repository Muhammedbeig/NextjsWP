"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

let pendingPopState = false;
let pendingTargetHasHash = false;
let listenersAttached = false;

function ensureListeners() {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;
  window.addEventListener("popstate", () => {
    pendingPopState = true;
    window.setTimeout(() => {
      pendingPopState = false;
    }, 100);
  });
  document.addEventListener(
    "click",
    (e) => {
      const link = (e.target as Element | null)?.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      pendingTargetHasHash = href.includes("#");
    },
    true,
  );
}

function resetTopImmediate(checkCurrentHash: boolean) {
  if (pendingPopState || pendingTargetHasHash) return;
  if (checkCurrentHash && window.location.hash) return;
  if (window.scrollY > 0) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
}

// Runs synchronously before browser paint when a route's loading fallback mounts,
// preventing scrolled pages from briefly clamping onto the persistent footer.
export function LoadingScrollReset() {
  useLayoutEffect(() => {
    ensureListeners();
    resetTopImmediate(false);
  }, []);
  return null;
}

// Ensures forward route transitions start cleanly at top=0 before paint without overriding Back/Forward or #hash jumps.
export function SiteScrollReset() {
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  useEffect(() => {
    ensureListeners();
  }, []);

  useLayoutEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      resetTopImmediate(true);
      pendingPopState = false;
      pendingTargetHasHash = false;
    }
  }, [pathname]);

  return null;
}
