import type { Block, BlockOf } from "@/blocks/schema";
import { slugify } from "@/lib/slug";
import { linkOf, splitSections, toDoc, tokenize, type Section, type Token } from "../markdown";
import { ImportError, parseMenuSection } from "./homepage";

// Any Starbucks Menu USA page (Article export) → page blocks, in the same design as the homepage:
//   opening (H1 + paragraphs)      → hero
//   section of photo cards        → product grid (+ its notes and comparison table)
//   section of "…?" sub-headings  → FAQ
//   anything else                 → text section (headings, paragraphs, tables)

export type SeoSidecar = { seo_title?: string; meta_description?: string; canonical_intent_owner?: string };

export type ConvertedPage = {
  title: string;
  slug: string;
  blocks: Block[];
  seo: { title?: string; description?: string };
  imagePaths: string[];
  cards: number;
};

const paragraphs = (tokens: Token[]) => tokens.filter((t): t is Extract<Token, { k: "p" }> => t.k === "p").map((t) => t.text);
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function isCardSection(s: Section): boolean {
  return s.tokens.some((t, i) => t.k === "h" && t.level === 3 && s.tokens[i + 1]?.k === "img");
}

function faqItems(s: Section): { question: string; answer: string }[] | null {
  const items: { question: string; answer: string }[] = [];
  let lead = true;
  for (let i = 0; i < s.tokens.length; i++) {
    const t = s.tokens[i]!;
    if (t.k === "h" && t.level === 3 && t.text.trim().endsWith("?")) {
      lead = false;
      const answer: string[] = [];
      while (s.tokens[i + 1]?.k === "p") answer.push((s.tokens[++i] as { text: string }).text);
      if (!answer.length) return null;
      items.push({ question: t.text.trim(), answer: answer.join("\n\n") });
    } else if (t.k === "p" && lead) {
      continue; // an intro paragraph before the first question
    } else return null;
  }
  return items.length >= 2 ? items : null;
}

export function slugFromSidecar(seo: SeoSidecar, title: string): string {
  const owner = (seo.canonical_intent_owner ?? "").replace(/^\/+|\/+$/g, "");
  const slug = owner.split("/").map((p) => slugify(p)).filter(Boolean).join("/");
  return slug || slugify(title) || "page";
}

export function convertPage(markdown: string, seo: SeoSidecar, imageUrl: (src: string) => string): ConvertedPage {
  const { before, sections } = splitSections(tokenize(markdown));
  const h1 = before.find((t): t is Extract<Token, { k: "h" }> => t.k === "h" && t.level === 1);
  if (!h1) throw new ImportError("The article has no title (# heading)");
  const texts = paragraphs(before);
  const links = texts.map(linkOf).filter((l): l is { label: string; href: string } => !!l);
  const plain = texts.filter((p) => !linkOf(p));
  // The first line of an export is often the site name ("Starbucks Menu USA"); skip a short line without a full stop.
  const body = plain[0] && plain[0].length < 40 && !/[.!?]$/.test(plain[0]) ? plain.slice(1) : plain;

  const imagePaths: string[] = [];
  const recordImage = (src: string) => {
    imagePaths.push(src);
    return imageUrl(src);
  };

  const hero: BlockOf<"hero"> = {
    type: "hero",
    anchor: "top",
    background: "default",
    title: h1.text,
    intro: body[0],
    stats: [],
    chips: [],
    legend: [],
    links,
    ...(body[1] ? { note: { icon: "info", text: body.slice(1).join(" ") } } : {}),
  };

  const usedAnchors = new Set<string>(["top"]);
  const anchorFor = (title: string) => {
    let a = slugify(title).slice(0, 50) || "section";
    for (let i = 2; usedAnchors.has(a); i++) a = `${slugify(title).slice(0, 46)}-${i}`;
    usedAnchors.add(a);
    return a;
  };

  let cards = 0;
  const blocks: Block[] = [hero];
  for (const s of sections) {
    const anchor = anchorFor(s.title);
    const eyebrow = s.eyebrow ? sentence(s.eyebrow) : undefined;
    if (isCardSection(s)) {
      try {
        const parsed = parseMenuSection(s, anchor, recordImage);
        cards += parsed.cards.length;
        blocks.push({
          type: "productGrid",
          anchor,
          eyebrow,
          title: s.title,
          background: "default",
          sortable: false,
          countInFilter: true,
          items: parsed.cards.map(({ group, ...card }) => (void group, card)),
          notes: parsed.notes,
          comparison: parsed.comparison,
        });
        continue;
      } catch {
        // mixed content: fall through to a text section
      }
    }
    const faq = faqItems(s);
    if (faq) {
      const intro = s.tokens[0]?.k === "p" ? s.tokens[0].text : undefined;
      blocks.push({ type: "faq", anchor, eyebrow, title: s.title, intro, background: "default", columns: 2, items: faq });
      continue;
    }
    blocks.push({ type: "richText", anchor, eyebrow, title: s.title, background: "default", doc: toDoc(s.tokens.filter((t) => t.k !== "img")) });
  }

  return {
    title: h1.text,
    slug: slugFromSidecar(seo, h1.text),
    blocks,
    seo: { title: seo.seo_title, description: seo.meta_description },
    imagePaths,
    cards,
  };
}
