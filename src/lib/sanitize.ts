import sanitizeHtml from "sanitize-html";
import { CALLOUT_VARIANTS } from "@/editor/nodes/callout";
import { TOKEN_COLORS } from "@/editor/nodes/token-color";

// Defense in depth after rendering from the TipTap schema (SPEC.md §16).
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "h2", "h3", "h4", "strong", "em", "u", "s", "code", "pre", "blockquote", "ul", "ol", "li", "a",
    "img", "hr", "mark", "span", "div", "iframe", "table", "colgroup", "col", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "rel"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    h2: ["id"],
    h3: ["id"],
    h4: ["id"],
    ol: ["start"],
    span: ["class", "data-color"],
    div: ["class", "data-callout", "data-variant", "data-video"],
    iframe: ["src", "title", "allow", "allowfullscreen", "loading", "frameborder"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedClasses: {
    span: TOKEN_COLORS.map((t) => `tc-${t}`),
    div: ["callout", ...CALLOUT_VARIANTS.map((v) => `callout-${v}`), "video-embed"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"], iframe: ["https"] },
  allowProtocolRelative: false,
  allowedIframeHostnames: ["www.youtube-nocookie.com", "player.vimeo.com"],
  allowIframeRelativeUrls: false,
  transformTags: {
    a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, rel: "noopener noreferrer" } }),
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
  },
};

export function sanitizeRichHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}
