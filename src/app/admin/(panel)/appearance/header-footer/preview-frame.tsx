"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Renders children inside an iframe (via a portal) so media queries follow the preview width, not the window.
// The admin's stylesheets are copied in; `css` (the theme) and `links` (fonts) are added on top.
export function PreviewFrame({ css, links, width, children }: { css: string; links: string[]; width: number | "100%"; children: React.ReactNode }) {
  const [body, setBody] = useState<HTMLElement | null>(null);

  const attach = useCallback((frame: HTMLIFrameElement | null) => {
    const doc = frame?.contentDocument;
    if (!doc) return setBody(null);
    doc.open();
    doc.write("<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>");
    doc.close();
    for (const el of document.querySelectorAll('link[rel="stylesheet"], style')) doc.head.appendChild(el.cloneNode(true));
    const theme = doc.createElement("style");
    theme.id = "theme-css";
    doc.head.appendChild(theme);
    setBody(doc.body);
  }, []);

  useEffect(() => {
    const style = body?.ownerDocument.getElementById("theme-css");
    if (style) style.textContent = css;
  }, [body, css]);

  useEffect(() => {
    const head = body?.ownerDocument.head;
    if (!head) return;
    head.querySelectorAll("link[data-preview-font]").forEach((l) => l.remove());
    for (const href of links) {
      const link = head.ownerDocument.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.previewFont = "";
      head.appendChild(link);
    }
  }, [body, links]);

  return (
    <iframe ref={attach} title="Header and footer preview" className="mx-auto block h-full rounded-lg border border-slate-300 bg-white shadow-sm" style={{ width, maxWidth: "100%" }}>
      {body && createPortal(children, body)}
    </iframe>
  );
}
