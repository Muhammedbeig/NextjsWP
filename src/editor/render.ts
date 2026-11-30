import { generateHTML } from "@tiptap/html/server";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { slugify } from "@/lib/slug";
import { asDoc, richTextExtensions, type RichTextDoc, type RichTextNode } from "./extensions";

export type TocItem = { id: string; text: string; level: number };

export type RenderedRichText = { html: string; toc: TocItem[]; words: number; readingMinutes: number };

const WORDS_PER_MINUTE = 230;

export function nodeText(node: RichTextNode): string {
  if (node.text) return node.text;
  return (node.content ?? []).map(nodeText).join(node.type === "doc" ? "\n" : "");
}

function blockTexts(node: RichTextNode, out: string[] = []): string[] {
  if (node.type === "text") return out;
  const inline = (node.content ?? []).every((c) => c.type === "text" || c.type === "hardBreak");
  if (inline && node.content?.length) out.push(nodeText(node));
  else for (const child of node.content ?? []) blockTexts(child, out);
  return out;
}

export function countWords(doc: RichTextNode): number {
  return blockTexts(doc)
    .join(" ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

// Copies the doc with unique ids on h2–h4 and returns the table of contents.
export function withHeadingIds(doc: RichTextDoc): { doc: RichTextDoc; toc: TocItem[] } {
  const used = new Set<string>();
  const toc: TocItem[] = [];

  function visit(node: RichTextNode): RichTextNode {
    if (node.type === "heading") {
      const text = nodeText(node).trim();
      const base = slugify(text) || "section";
      let id = base;
      for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
      used.add(id);
      const level = Number(node.attrs?.level ?? 2);
      if (text) toc.push({ id, text, level });
      return { ...node, attrs: { ...node.attrs, id } };
    }
    return node.content ? { ...node, content: node.content.map(visit) } : node;
  }

  return { doc: visit(doc) as RichTextDoc, toc };
}

export function renderRichText(value: unknown): RenderedRichText {
  const { doc, toc } = withHeadingIds(asDoc(value));
  const words = countWords(doc);
  let html = "";
  try {
    const clean = sanitizeRichHtml(generateHTML(doc, richTextExtensions()));
    html = clean.replace(/<table\b[^>]*>[\s\S]*?<\/table>/g, '<div class="table-frame"><div class="table-scroll">$&</div></div>');
  } catch (error) {
    console.error("Could not render rich text", error);
  }
  return { html, toc, words, readingMinutes: readingMinutes(words) };
}
