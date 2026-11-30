import type { Block, BlockOf } from "@/blocks/schema";
import { slugify } from "@/lib/slug";
import { linksOf, plainText, splitSections, toDoc, tokenize, type Section, type Token } from "../markdown";
import { headingKey } from "./elementor";
import { ImportError } from "./homepage";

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
      items.push({ question: plainText(t.text.trim()), answer: plainText(answer.join("\n\n")) });
    } else if (t.k === "p" && lead) {
      continue; // an intro paragraph before the first question
    } else return null;
  }
  return items.length >= 2 ? items : null;
}

type Card = BlockOf<"productGrid">["items"][number];

function parseServing(line: string): { serving?: string; calories?: number } {
  const parts = line.split("·").map((p) => p.trim()).filter(Boolean);
  const calPart = parts.find((p) => /^~?\d[\d,]*\s*cal$/i.test(p));
  const calories = calPart && !calPart.startsWith("~") ? Number(calPart.replace(/[^\d]/g, "")) : undefined;
  // Estimated calories ("~160 cal") stay in the serving text, so they keep their "~".
  const serving = parts.filter((p) => p !== calPart || calories === undefined).join(" · ");
  return { serving: serving || undefined, calories };
}

// A card's size table: the first column is the size, a "Price" column the price, a second text column the serving.
function sizesOf(t: Extract<Token, { k: "table" }>): { sizes: Card["sizes"]; priceLabel?: string } {
  const priceAt = t.head.findIndex((h) => /price/i.test(h));
  if (priceAt < 1) return { sizes: [] };
  const servingAt = priceAt === 1 ? -1 : 1;
  return {
    priceLabel: t.head[priceAt],
    sizes: t.rows.slice(0, 8).map((r) => ({ size: (r[0] ?? "").slice(0, 40), serving: servingAt > 0 && r[servingAt] ? r[servingAt]!.slice(0, 40) : undefined, price: (r[priceAt] ?? "").slice(0, 30) })),
  };
}

// Lenient card reader for article pages: cards (### + image + text + optional size table) become product cards;
// paragraphs before the first card are the intro; everything else after the cards is kept as text, in order.
function readCards(s: Section, imageUrl: (src: string) => string): { items: Card[]; intro: string[]; rest: Token[] } {
  const items: Card[] = [];
  const intro: string[] = [];
  const rest: Token[] = [];
  const t = s.tokens;
  for (let i = 0; i < t.length; i++) {
    const tok = t[i]!;
    if (tok.k === "h" && tok.level === 3 && t[i + 1]?.k === "img") {
      const img = t[i + 1] as Extract<Token, { k: "img" }>;
      let j = i + 2;
      const texts: string[] = [];
      while (t[j]?.k === "p") texts.push((t[j++] as Extract<Token, { k: "p" }>).text);
      let sizes: Card["sizes"] = [];
      let priceLabel: string | undefined;
      if (t[j]?.k === "table") {
        const read = sizesOf(t[j] as Extract<Token, { k: "table" }>);
        if (read.sizes.length) {
          ({ sizes, priceLabel } = read);
          j += 1;
        }
      }
      const { serving, calories } = parseServing(plainText(texts[0] ?? ""));
      items.push({
        name: plainText(tok.text).slice(0, 150),
        image: { src: imageUrl(img.src), alt: img.alt.slice(0, 300) },
        serving: serving?.slice(0, 150),
        calories,
        description: plainText(texts.slice(1).join(" ")).slice(0, 600) || undefined,
        badges: [],
        sizes,
        priceLabel: priceLabel ?? "Avg US Price",
      });
      i = j - 1;
    } else if (tok.k === "p" && items.length === 0 && rest.length === 0) {
      intro.push(plainText(tok.text));
    } else if (tok.k !== "img") {
      rest.push(tok);
    }
  }
  return { items, intro, rest };
}

export function slugFromSidecar(seo: SeoSidecar, title: string): string {
  const owner = (seo.canonical_intent_owner ?? "").replace(/^\/+|\/+$/g, "");
  const slug = owner.split("/").map((p) => slugify(p)).filter(Boolean).join("/");
  return slug || slugify(title) || "page";
}

// `anchors`: heading text → section id from the Elementor export (elementorAnchors), so "#jump" links keep working.
export function convertPage(markdown: string, seo: SeoSidecar, imageUrl: (src: string) => string, anchors: Map<string, string> = new Map()): ConvertedPage {
  const { before, sections } = splitSections(tokenize(markdown));
  const h1 = before.find((t): t is Extract<Token, { k: "h" }> => t.k === "h" && t.level === 1);
  if (!h1) throw new ImportError("The article has no title (# heading)");
  const texts = paragraphs(before);
  // Jump-link rows ("[Coffee](#coffee) · [Tea](#tea)") become the hero's link buttons; the rest is plain text.
  const links = texts.flatMap((p) => linksOf(p) ?? []).slice(0, 12);
  const plain = texts.filter((p) => !linksOf(p)).map(plainText);
  // The first line of an export is often the site name ("Starbucks Menu USA"); skip a short line without a full stop.
  const body = plain[0] && plain[0].length < 40 && !/[.!?]$/.test(plain[0]) ? plain.slice(1) : plain;

  const imagePaths: string[] = [];
  const recordImage = (src: string) => {
    imagePaths.push(src);
    return imageUrl(src);
  };

  const heroAnchor = anchors.get(headingKey(h1.text)) ?? "top";
  const hero: BlockOf<"hero"> = {
    type: "hero",
    anchor: heroAnchor,
    background: "default",
    title: plainText(h1.text),
    intro: body[0]?.slice(0, 1500),
    stats: [],
    chips: [],
    legend: [],
    links,
    ...(body[1] ? { note: { icon: "info", text: body.slice(1).join(" ").slice(0, 1000) } } : {}),
  };

  const usedAnchors = new Set<string>([heroAnchor]);
  const remapLinks = new Map<string, string>();
  const anchorFor = (title: string) => {
    const raw = slugify(title);
    const known = anchors.get(headingKey(title));
    if (known && !usedAnchors.has(known)) {
      usedAnchors.add(known);
      return known;
    }
    const base = (/^[a-z]/.test(raw) ? raw : `s-${raw || "section"}`).slice(0, 59);
    let a = base || "section";
    for (let i = 2; usedAnchors.has(a); i++) a = `${base.slice(0, 55)}-${i}`;
    usedAnchors.add(a);
    if (raw && raw !== a) remapLinks.set(`#${raw}`, `#${a}`);
    return a;
  };

  let cards = 0;
  const blocks: Block[] = [hero];
  for (const s of sections) {
    const anchor = anchorFor(s.title);
    const eyebrow = s.eyebrow ? sentence(s.eyebrow) : undefined;
    if (isCardSection(s)) {
      const { items, intro, rest } = readCards(s, recordImage);
      cards += items.length;
      blocks.push({
        type: "productGrid",
        anchor,
        eyebrow,
        title: s.title,
        background: "default",
        sortable: false,
        countInFilter: true,
        items,
        notes: intro,
        // Summary tables, sub-headings and notes that follow the cards, in their original order.
      });
      if (rest.length) blocks.push({ type: "richText", background: "default", doc: toDoc(rest) });
      continue;
    }
    const faq = faqItems(s);
    if (faq) {
      const intro = s.tokens[0]?.k === "p" ? s.tokens[0].text : undefined;
      blocks.push({ type: "faq", anchor, eyebrow, title: s.title, intro, background: "default", columns: 2, items: faq });
      continue;
    }
    blocks.push({ type: "richText", anchor, eyebrow, title: s.title, background: "default", doc: toDoc(s.tokens.filter((t) => t.k !== "img")) });
  }

  for (const link of hero.links) {
    const mapped = remapLinks.get(link.href);
    if (mapped) link.href = mapped;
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
