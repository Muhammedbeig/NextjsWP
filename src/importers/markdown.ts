// A small reader for the Markdown exports the importers use: headings, images, pipe tables, paragraphs.
// It is not a general Markdown parser; anything else becomes a paragraph.

export type Token =
  | { k: "h"; level: number; text: string }
  | { k: "img"; alt: string; src: string }
  | { k: "table"; head: string[]; rows: string[][] }
  | { k: "p"; text: string };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

export function tokenize(markdown: string): Token[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: Token[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ k: "p", text: para.join(" ").replace(/\s+/g, " ").trim() });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    const image = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(line);
    if (heading) {
      flush();
      out.push({ k: "h", level: heading[1]!.length, text: heading[2]!.trim() });
    } else if (image) {
      flush();
      out.push({ k: "img", alt: image[1]!.trim(), src: image[2]! });
    } else if (line.startsWith("|")) {
      flush();
      const head = cells(line);
      const rows: string[][] = [];
      while (i + 1 < lines.length && lines[i + 1]!.trim().startsWith("|")) {
        i += 1;
        const row = cells(lines[i]!);
        if (!row.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(row);
      }
      out.push({ k: "table", head, rows });
    } else {
      para.push(line);
    }
  }
  flush();
  return out;
}

export type Section = { title: string; eyebrow?: string; tokens: Token[] };

// Splits at headings of `level`. An all-caps paragraph just before a heading becomes that section's eyebrow.
export function splitSections(tokens: Token[], level = 2): { before: Token[]; sections: Section[] } {
  const before: Token[] = [];
  const sections: Section[] = [];
  for (const t of tokens) {
    if (t.k === "h" && t.level === level) {
      const prev = sections.at(-1)?.tokens ?? before;
      const last = prev.at(-1);
      let eyebrow: string | undefined;
      if (last?.k === "p" && /[A-Z]/.test(last.text) && last.text === last.text.toUpperCase() && last.text.length < 60) {
        prev.pop();
        eyebrow = last.text;
      }
      sections.push({ title: t.text, eyebrow, tokens: [] });
    } else {
      (sections.at(-1)?.tokens ?? before).push(t);
    }
  }
  return { before, sections };
}

type TextNode = { type: "text"; text: string; marks?: { type: string; attrs?: Record<string, unknown> }[] };

// Inline Markdown → TipTap text nodes: [label](href) and **bold**.
// Site-internal links without the WordPress-style trailing slash ("/starbucks-coffee-menu/" → "/starbucks-coffee-menu"),
// so they don't go through a redirect.
export function normalizeHref(href: string): string {
  const m = /^(\/[^?#]*?)\/+([?#].*)?$/.exec(href);
  return m && m[1] ? `${m[1]}${m[2] ?? ""}` : href;
}

export function inline(text: string): TextNode[] {
  const out: TextNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ type: "text", text: m[1], marks: [{ type: "link", attrs: { href: normalizeHref(m[2]!) } }] });
    else out.push({ type: "text", text: m[3]!, marks: [{ type: "bold" }] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out.filter((n) => n.text !== "");
}

// A paragraph that is only links, e.g. "[Coffee](#coffee) · [Tea](#tea) | [Food](/food)" → its links; else null.
export function linksOf(text: string): { label: string; href: string }[] | null {
  const t = text.trim();
  if (!/^(\[[^\]]+\]\([^)\s]+\)\s*[·|•,]?\s*)+$/.test(t)) return null;
  return [...t.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ label: m[1]!, href: normalizeHref(m[2]!) }));
}

// Markdown → plain text for plain-text fields: "[label](href)" → "label", "**bold**" → "bold".
export function plainText(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
}

export function linkOf(text: string): { label: string; href: string } | null {
  const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(text.trim());
  return m ? { label: m[1]!, href: normalizeHref(m[2]!) } : null;
}

// Tokens → a TipTap document (headings, paragraphs, tables).
export function toDoc(tokens: Token[]) {
  const content: unknown[] = [];
  for (const t of tokens) {
    if (t.k === "h") content.push({ type: "heading", attrs: { level: Math.min(4, Math.max(2, t.level)) }, content: inline(t.text) });
    else if (t.k === "p") content.push({ type: "paragraph", content: inline(t.text) });
    else if (t.k === "table") {
      const row = (cellsOf: string[], cell: string) => ({
        type: "tableRow",
        content: cellsOf.map((c) => ({ type: cell, content: [{ type: "paragraph", content: inline(c) }] })),
      });
      content.push({ type: "table", content: [row(t.head, "tableHeader"), ...t.rows.map((r) => row(r, "tableCell"))] });
    }
  }
  return { type: "doc" as const, content };
}
