"use client";

import { useEffect } from "react";

export const PREVIEW_MESSAGE = "nc-theme-preview";
export const PREVIEW_READY = "nc-theme-preview-ready";

// Inside the customizer's iframe: swap in the CSS the (same-origin) parent sends, so changes show instantly.
export function ThemePreviewListener() {
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const data = e.data as { type?: string; css?: unknown; fontsUrl?: unknown };
      if (data?.type !== PREVIEW_MESSAGE || typeof data.css !== "string") return;
      const style = document.getElementById("theme-css");
      if (style) style.textContent = data.css;
      if (typeof data.fontsUrl === "string" && data.fontsUrl.startsWith("https://fonts.googleapis.com/")) {
        let link = document.getElementById("theme-fonts-preview") as HTMLLinkElement | null;
        if (!link) {
          link = document.createElement("link");
          link.id = "theme-fonts-preview";
          link.rel = "stylesheet";
          document.head.appendChild(link);
        }
        if (link.href !== data.fontsUrl) link.href = data.fontsUrl;
      }
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return null;
}
