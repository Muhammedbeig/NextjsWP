import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageBlocksSchema } from "@/blocks/schema";
import { siteSchema } from "@/site-parts/schema";
import { inline, linkOf, linksOf, normalizeHref, plainText, splitSections, toDoc, tokenize } from "./markdown";
import { elementorAnchors } from "./starbucks/elementor";
import { buildHomepage, parseMenuSection } from "./starbucks/homepage";
import { convertPage } from "./starbucks/page";

const MENU = `## Starbucks hot coffee menu

### Caffè Latte

![Caffè Latte - photo](assets/homepage/latte.jpg)

Grande · 16 fl oz · 190 cal

Espresso with steamed milk.

| Size / portion | Serving | Avg US Price |
| --- | --- | --- |
| Tall | 12 fl oz | $4.91 |
| Grande | 16 fl oz | $5.47 |

A loose note about the section.

### Hot coffee menu comparison

| Item | Serving | Avg US Price | Cal. |
| --- | --- | --- | --- |
| Caffè Latte | Grande · 16 fl oz | $5.47 | 190 |

BROWSE BY DEPARTMENT

## Next section
`;

describe("markdown reader", () => {
  it("tokenizes headings, images, tables and paragraphs", () => {
    const kinds = tokenize(MENU).map((t) => t.k).join(",");
    expect(kinds).toBe("h,h,img,p,p,table,p,h,table,p,h");
  });

  it("moves an all-caps line before a heading into that section's eyebrow", () => {
    const { sections } = splitSections(tokenize(MENU));
    expect(sections.map((s) => s.title)).toEqual(["Starbucks hot coffee menu", "Next section"]);
    expect(sections[1]!.eyebrow).toBe("BROWSE BY DEPARTMENT");
    expect(sections[0]!.tokens.at(-1)).toMatchObject({ k: "table" });
  });

  it("converts inline links and bold, and builds TipTap docs", () => {
    expect(inline("See [menu](https://x.test/m) and **this**")).toEqual([
      { type: "text", text: "See " },
      { type: "text", text: "menu", marks: [{ type: "link", attrs: { href: "https://x.test/m" } }] },
      { type: "text", text: " and " },
      { type: "text", text: "this", marks: [{ type: "bold" }] },
    ]);
    expect(linkOf("[Coffee](#hot-coffee)")).toEqual({ label: "Coffee", href: "#hot-coffee" });
    expect(linksOf("[How to order](#ordering) · [Coffee](#coffee) | [Menu](/menu/)")).toEqual([
      { label: "How to order", href: "#ordering" },
      { label: "Coffee", href: "#coffee" },
      { label: "Menu", href: "/menu" },
    ]);
    expect(linksOf("See [the menu](/menu) for prices.")).toBeNull();
    expect(plainText("See [the menu](/menu) for **all** prices.")).toBe("See the menu for all prices.");
    expect(toDoc(tokenize("### Q\n\nA")).content).toEqual([
      { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Q" }] },
      { type: "paragraph", content: [{ type: "text", text: "A" }] },
    ]);
  });
});

describe("Starbucks menu section", () => {
  it("reads cards with every size, notes and the comparison table", () => {
    const { sections } = splitSections(tokenize(MENU));
    const { cards, notes, comparison } = parseMenuSection(sections[0]!, "hot-coffee", (src) => `/uploads/${src}`);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({
      name: "Caffè Latte",
      serving: "Grande · 16 fl oz",
      calories: 190,
      description: "Espresso with steamed milk.",
      image: { src: "/uploads/assets/homepage/latte.jpg", alt: "Caffè Latte - photo" },
      sizes: [
        { size: "Tall", serving: "12 fl oz", price: "$4.91" },
        { size: "Grande", serving: "16 fl oz", price: "$5.47" },
      ],
    });
    expect(notes).toEqual(["A loose note about the section."]);
    expect(comparison?.rows[0]?.cells).toEqual({ item: "Caffè Latte", serving: "Grande · 16 fl oz", price: "$5.47", cal: "190" });
  });
});

describe("blocks", () => {
  it("rejects unsafe links, images and unknown fields", () => {
    const hero = { type: "hero", title: "x", links: [{ label: "x", href: "javascript:alert(1)" }] };
    expect(pageBlocksSchema.safeParse([hero]).success).toBe(false);
    const grid = { type: "productGrid", items: [{ name: "x", image: { src: "javascript:x", alt: "" } }] };
    expect(pageBlocksSchema.safeParse([grid]).success).toBe(false);
    expect(pageBlocksSchema.safeParse([{ type: "faq", items: [], style: "color:red" }]).success).toBe(false);
    expect(pageBlocksSchema.safeParse([{ type: "script" }]).success).toBe(false);
  });
});

describe("links and anchors", () => {
  it("drops WordPress trailing slashes from internal links only", () => {
    expect(normalizeHref("/starbucks-coffee-menu/")).toBe("/starbucks-coffee-menu");
    expect(normalizeHref("/starbucks-coffee-menu/#sizes")).toBe("/starbucks-coffee-menu#sizes");
    expect(normalizeHref("/")).toBe("/");
    expect(normalizeHref("https://www.starbucks.com/menu/")).toBe("https://www.starbucks.com/menu/");
    expect(normalizeHref("#hot-coffee")).toBe("#hot-coffee");
  });

  it("reads section ids from an Elementor export and gives them to matching sections", () => {
    const anchors = elementorAnchors({
      content: [
        { settings: { _element_id: "top-id" }, elements: [{ widgetType: "heading", settings: { title: "Coffee Menu" } }] },
        { settings: { _element_id: "how-choose" }, elements: [{ elements: [{ widgetType: "heading", settings: { title: "How to <b>choose</b>" } }] }] },
        { settings: { _element_id: "Bad Id" }, elements: [{ widgetType: "heading", settings: { title: "Other" } }] },
      ],
    });
    expect([...anchors]).toEqual([
      ["coffee menu", "top-id"],
      ["how to choose", "how-choose"],
    ]);
    const page = convertPage("# Coffee Menu\n\nIntro.\n\n## How to choose\n\nPick one.\n", {}, (s) => s, anchors);
    expect(page.blocks.map((b) => b.anchor)).toEqual(["top-id", "how-choose"]);
  });
});

describe("generic Starbucks page", () => {
  it("turns cards into a grid, questions into an FAQ and the rest into text", () => {
    const md = `Starbucks Menu USA

# Coffee Menu

An intro sentence.

Prices are estimates.

${MENU.replace("## Next section\n", "")}
## Coffee questions

### Is it hot?

Yes.

### Is it iced?

Also yes.

## How to choose

Pick a size.

| A | B |
| --- | --- |
| 1 | 2 |
`;
    const page = convertPage(md, { canonical_intent_owner: "/starbucks-coffee-menu/", seo_title: "T" }, (s) => `/u/${s}`);
    expect(page.slug).toBe("starbucks-coffee-menu");
    expect(page.blocks.map((b) => b.type)).toEqual(["hero", "productGrid", "richText", "faq", "richText"]);
    // The note and comparison table after the cards are kept, in order, right below the grid.
    expect(JSON.stringify(page.blocks[2])).toMatch(/A loose note[\s\S]*Hot coffee menu comparison[\s\S]*"table"/);
    expect(page.blocks[1]).toMatchObject({ items: [{ name: "Caffè Latte", calories: 190, sizes: [{ size: "Tall", price: "$4.91" }, { size: "Grande", price: "$5.47" }] }] });
    expect(page.blocks[0]).toMatchObject({ title: "Coffee Menu", intro: "An intro sentence.", note: { text: "Prices are estimates." } });
    expect(page.cards).toBe(1);
    expect(pageBlocksSchema.safeParse(page.blocks).success).toBe(true);
  });
});

// Runs against the real Elementor export when the project folder is on this machine.
const SOURCE = "C:/Users/Muham/starbucksmenuusa.com";
describe.skipIf(!existsSync(`${SOURCE}/Starbucks-Homepage-Article.md`))("Starbucks homepage export", () => {
  it("keeps all 75 cards with prices and validates", () => {
    const result = buildHomepage(
      readFileSync(`${SOURCE}/Starbucks-Homepage-Article.md`, "utf8"),
      JSON.parse(readFileSync(`${SOURCE}/Starbucks-Homepage-SEO.json`, "utf8")),
      (src) => `/uploads/starbucks/${src.split("/").at(-1)}`,
    );
    expect(result.cards).toHaveLength(75);
    expect(result.cards.every((c) => c.sizes.length > 0 && c.sizes.every((s) => /^\$\d/.test(s.price)))).toBe(true);
    expect(pageBlocksSchema.safeParse(result.blocks).success).toBe(true);
    expect(siteSchema.safeParse(result.site).success).toBe(true);
    const json = JSON.stringify(result.blocks);
    expect(json).not.toMatch(/2025/);
    const addOns = result.blocks.find((b) => b.type === "priceCards");
    expect(addOns?.type === "priceCards" && addOns.items.find((i) => i.title === "Plant-Based Milk")?.price).toBe("$0.00");
  });

  it("converts every other page export into valid blocks with a unique URL", () => {
    const files = readdirSync(SOURCE).filter((f) => f.endsWith("-Article.md") && f !== "Starbucks-Homepage-Article.md");
    // Articles link to the planned URLs in page-queue.json; every page must get one, and no two the same.
    const queue = JSON.parse(readFileSync(`${SOURCE}/page-queue.json`, "utf8")) as { pages: { url: string; article?: string }[] };
    // (A page not in the queue yet falls back to its SEO sidecar's URL, as the importer does.)
    const planned = new Set(
      files.map((f) => {
        const seoFile = `${SOURCE}/${f.replace("-Article.md", "-SEO.json")}`;
        return queue.pages.find((p) => p.article === f)?.url ?? (existsSync(seoFile) ? JSON.parse(readFileSync(seoFile, "utf8")).canonical_intent_owner : undefined);
      }),
    );
    expect(planned.has(undefined)).toBe(false);
    expect(planned.size).toBe(files.length);
    const slugs = new Set<string>();
    let cards = 0;
    let images = 0;
    for (const f of files) {
      const seoFile = `${SOURCE}/${f.replace("-Article.md", "-SEO.json")}`;
      const seo = existsSync(seoFile) ? JSON.parse(readFileSync(seoFile, "utf8")) : {};
      const page = convertPage(readFileSync(`${SOURCE}/${f}`, "utf8"), seo, (s) => `/uploads/starbucks/${s.split("/").at(-1)}`);
      // No raw Markdown link syntax left in plain-text fields (rich text keeps real links).
      const plain = JSON.stringify(page.blocks.map((b) => (b.type === "richText" ? null : b)));
      expect(plain, `${f} has raw Markdown links`).not.toMatch(/\]\((#|\/|https?:)/);
      const parsed = pageBlocksSchema.safeParse(page.blocks);
      expect(parsed.success, `${f}: ${JSON.stringify(parsed.error?.issues[0])}`).toBe(true);
      expect(slugs.has(page.slug), `${f} duplicate slug ${page.slug}`).toBe(false);
      slugs.add(page.slug);
      cards += page.cards;
      images += page.imagePaths.length;
    }
    expect(slugs.size).toBe(files.length);
    // Every photo in the articles belongs to a card (none are dropped into text).
    expect(cards).toBe(images);
  });
});
