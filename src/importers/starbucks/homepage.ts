import { formatPrice, priceNumber } from "@/blocks/price";
import type { Block, BlockOf, PageSeo, Product, Table } from "@/blocks/schema";
import type { MenuItem } from "@/site-parts/menus";
import type { SiteConfigInput } from "@/site-parts/schema";
import { linkOf, splitSections, toDoc, tokenize, type Section, type Token } from "../markdown";

// Starbucks Menu USA homepage: the Elementor page's content (its Article export) laid out in the Stitch design.
// Every Elementor section, card, table, paragraph, FAQ and source is kept. The design's extra sections are kept with
// 2026 dates and prices taken from the Elementor cards (see plans/open/templates-starbucks-homepage-import.md).

export const MENU_SECTIONS = [
  { anchor: "hot-coffee", label: "Hot coffee" },
  { anchor: "iced-coffee", label: "Iced coffee" },
  { anchor: "matcha-chai", label: "Matcha & chai" },
  { anchor: "tea", label: "Tea" },
  { anchor: "refreshers", label: "Refreshers" },
  { anchor: "energy", label: "Energy" },
  { anchor: "frappuccino", label: "Frappuccino" },
  { anchor: "protein", label: "Protein" },
  { anchor: "chocolate-more", label: "Hot chocolate & more" },
  { anchor: "breakfast", label: "Breakfast" },
  { anchor: "bakery", label: "Bakery" },
  { anchor: "lunch", label: "Lunch" },
  { anchor: "treats", label: "Treats" },
  { anchor: "seasonal", label: "Seasonal" },
] as const;

// Elementor anchors of the sections after the menu, in page order.
const LATER = ["menu-category-prices", "customization-prices", "regional-prices", "sizes", "price-guide", "offers", "print", "faq", "choose-order"] as const;

const POPULAR = [
  "Iced Brown Sugar Oatmilk Shaken Espresso",
  "Caramel Macchiato",
  "Strawberry Açaí Refresher",
  "Vanilla Sweet Cream Cold Brew",
  "White Chocolate Mocha",
  "Pumpkin Spice Latte",
];

const MATRIX = [
  "Medium Roast - Pike Place Roast",
  "Caffè Latte",
  "Caramel Macchiato",
  "Vanilla Sweet Cream Cold Brew",
  "Pink Drink",
  "Mango Dragonfruit Lemonade Energy Refresher",
  "Caramel Ribbon Crunch Frappuccino",
  "Mocha Cookie Crumble Frappuccino",
  "Bacon, Gouda & Egg Sandwich",
  "Bacon & Gruyère Egg Bites",
];

const CATEGORY_ICONS = ["coffee", "local_drink", "coffee_maker", "blender", "water_full", "emoji_food_beverage", "breakfast_dining", "egg", "bakery_dining", "lunch_dining"];
const ADDON_ICONS: [string, "primary" | "secondary" | "tertiary" | "neutral"][] = [
  ["coffee", "neutral"],
  ["eco", "primary"],
  ["water_drop", "tertiary"],
  ["icecream", "secondary"],
  ["brush", "neutral"],
  ["nutrition", "neutral"],
];

export type ParsedCard = Product & { group: string };

export class ImportError extends Error {}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const paragraphs = (tokens: Token[]) => tokens.filter((t): t is Extract<Token, { k: "p" }> => t.k === "p").map((t) => t.text);

function parseServing(line: string): { serving: string; calories?: number } {
  const parts = line.split("·").map((p) => p.trim());
  const cal = parts.length ? /^(\d[\d,]*)\s*cal$/i.exec(parts.at(-1)!) : null;
  return cal ? { serving: parts.slice(0, -1).join(" · "), calories: Number(cal[1]!.replace(/,/g, "")) } : { serving: line };
}

function comparisonTable(title: string, t: Extract<Token, { k: "table" }>): Table {
  const keys = ["item", "serving", "price", "cal"];
  return {
    title,
    columns: t.head.map((label, i) => ({ key: keys[i] ?? `c${i}`, label, align: i >= 2 ? "right" : "left", emphasis: i === 2 })),
    rows: t.rows.map((r) => ({ cells: Object.fromEntries(r.map((v, i) => [keys[i] ?? `c${i}`, v])) })),
  };
}

// One menu section: cards (h3 + image + serving + note + size table), loose paragraphs, and the comparison table.
export function parseMenuSection(section: Section, group: string, imageUrl: (src: string) => string) {
  const cards: ParsedCard[] = [];
  const notes: string[] = [];
  let comparison: Table | undefined;
  const t = section.tokens;
  for (let i = 0; i < t.length; i++) {
    const tok = t[i]!;
    if (tok.k === "h" && tok.level === 3 && t[i + 1]?.k === "img") {
      const img = t[i + 1] as Extract<Token, { k: "img" }>;
      let j = i + 2;
      const texts: string[] = [];
      while (t[j]?.k === "p") texts.push((t[j++] as Extract<Token, { k: "p" }>).text);
      const table = t[j]?.k === "table" ? (t[j] as Extract<Token, { k: "table" }>) : undefined;
      if (!table) throw new ImportError(`Card "${tok.text}" in "${section.title}" has no size table`);
      const { serving, calories } = parseServing(texts[0] ?? "");
      cards.push({
        name: tok.text,
        group,
        image: { src: imageUrl(img.src), alt: img.alt },
        serving,
        calories,
        description: texts.slice(1).join(" ") || undefined,
        badges: [],
        sizes: table.rows.map(([size = "", servingSize = "", price = ""]) => ({ size, serving: servingSize || undefined, price })),
        priceLabel: table.head[2] || "Avg US Price",
      });
      i = j;
    } else if (tok.k === "h" && /comparison$/i.test(tok.text) && t[i + 1]?.k === "table") {
      comparison = comparisonTable(tok.text, t[i + 1] as Extract<Token, { k: "table" }>);
      i += 1;
    } else if (tok.k === "p") {
      notes.push(tok.text);
    } else {
      throw new ImportError(`Unexpected content in "${section.title}": ${JSON.stringify(tok).slice(0, 120)}`);
    }
  }
  return { cards, notes, comparison };
}

function sizeRange(cards: ParsedCard[], size: RegExp): string | undefined {
  const prices = cards.flatMap((c) => c.sizes.filter((s) => size.test(s.size)).map((s) => priceNumber(s.price))).filter((n): n is number => n !== null);
  if (!prices.length) return undefined;
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return lo === hi ? formatPrice(lo) : `${formatPrice(lo)} – ${formatPrice(hi)}`;
}

function cellFor(card: ParsedCard, size: RegExp): string {
  const found = card.sizes.filter((s) => size.test(s.size)).map((s) => s.price);
  return found.length ? found.join(" / ") : "—";
}

export type HomepageResult = {
  blocks: Block[];
  seo: PageSeo;
  title: string;
  cards: ParsedCard[];
  imagePaths: string[];
  site: SiteConfigInput;
  menus: Record<string, { name: string; items: MenuItem[] }>;
};

export function buildHomepage(markdown: string, seo: { seo_title?: string; meta_description?: string }, imageUrl: (src: string) => string): HomepageResult {
  const { before, sections } = splitSections(tokenize(markdown));
  const expected = MENU_SECTIONS.length + LATER.length;
  if (sections.length !== expected) throw new ImportError(`Expected ${expected} sections, found ${sections.length}`);

  const h1 = before.find((t): t is Extract<Token, { k: "h" }> => t.k === "h" && t.level === 1);
  const beforeTexts = paragraphs(before);
  const jumpLinks = beforeTexts.map(linkOf).filter((l): l is { label: string; href: string } => !!l);
  const plain = beforeTexts.filter((p) => !linkOf(p));
  // plain[0] = site name line, plain[1] = intro, plain[2] = price note.
  if (!h1 || plain.length < 3) throw new ImportError("The opening (title, intro, price note) was not found");

  const imagePaths: string[] = [];
  const recordImage = (src: string) => {
    imagePaths.push(src);
    return imageUrl(src);
  };

  const menu = MENU_SECTIONS.map((m, i) => ({ ...m, section: sections[i]!, ...parseMenuSection(sections[i]!, m.anchor, recordImage) }));
  const cards = menu.flatMap((m) => m.cards);
  const byName = new Map(cards.map((c) => [c.name, c]));
  const need = (name: string) => {
    const card = byName.get(name);
    if (!card) throw new ImportError(`Card "${name}" not found`);
    return card;
  };
  const later = Object.fromEntries(LATER.map((anchor, i) => [anchor, sections[MENU_SECTIONS.length + i]!])) as Record<(typeof LATER)[number], Section>;
  const label = (group: string) => MENU_SECTIONS.find((m) => m.anchor === group)?.label ?? group;

  // Hero (design) with the Elementor title, intro, note and jump links.
  const hero: BlockOf<"hero"> = {
    type: "hero",
    anchor: "starbucks-menu",
    background: "default",
    badge: "Updated for 2026 • Avg US Price planning guides",
    title: h1.text,
    titleAccent: "(2026 Guide)",
    intro: plain[1],
    stats: [
      { icon: "menu_book", title: `${cards.length} Items`, text: "Photos, sizes & calories" },
      { icon: "analytics", title: "Avg US Price", text: "Planning guides, not live quotes" },
    ],
    search: { placeholder: "Type to search any drink or food item (e.g., Iced Brown Sugar Oatmilk, Caramel Macchiato, Egg Bites)…", allLabel: "Showing all" },
    chips: [
      { label: "Espresso & Hot Coffee", groups: ["hot-coffee"] },
      { label: "Cold Brew & Iced Coffee", groups: ["iced-coffee"] },
      { label: "Matcha & Chai", groups: ["matcha-chai"] },
      { label: "Teas", groups: ["tea"] },
      { label: "Starbucks Refreshers®", groups: ["refreshers", "energy"] },
      { label: "Frappuccino®", groups: ["frappuccino"] },
      { label: "Protein & More", groups: ["protein", "chocolate-more"] },
      { label: "Hot Breakfast", groups: ["breakfast"] },
      { label: "Bakery & Sweets", groups: ["bakery", "treats"] },
      { label: "Lunch", groups: ["lunch"] },
      { label: "Seasonal", groups: ["seasonal"] },
    ],
    note: { icon: "info", text: plain[2]! },
    legend: ["Tall (12 oz)", "Grande (16 oz)", "Venti (20/24 oz)", "Trenta (30 oz)"],
    links: jumpLinks,
  };

  // Cup sizes: the design's size cards (price ranges computed from every card) with the Elementor "Starbucks cup sizes" text.
  const sizes = later.sizes;
  const sizeTable = sizes.tokens.find((t): t is Extract<Token, { k: "table" }> => t.k === "table");
  // "Venti hot | 20 fl oz | Selected hot drinks" → "hot: Selected hot drinks"; a plain "Short" row → its text.
  const availability = (name: string) =>
    sizeTable?.rows
      .filter((r) => r[0]!.startsWith(name))
      .map((r) => (r[0] === name ? r[2]! : `${r[0]!.slice(name.length).trim()}: ${r[2]}`))
      .join(" · ") || undefined;
  const sizeBody = sizes.tokens.filter((t) => t.k !== "table");
  const sizeGuide: BlockOf<"sizeGuide"> = {
    type: "sizeGuide",
    anchor: "sizes",
    background: "default",
    eyebrow: "Standard beverage sizing guide",
    title: sizes.title,
    intro: "Avg US Price ranges by cup size across the drinks on this page. Not every drink is sold in every size.",
    sizes: [
      { name: "Short", tag: "Hot only", icon: "coffee", volume: "8 fl oz • 237 mL", detail: availability("Short"), priceLabel: "Avg US Price range", price: sizeRange(cards, /^Short\b/) },
      { name: "Tall", tag: "Small", icon: "local_cafe", volume: "12 fl oz • 355 mL", detail: availability("Tall"), priceLabel: "Avg US Price range", price: sizeRange(cards, /^Tall\b/) },
      { name: "Grande", tag: "Standard", icon: "stars", volume: "16 fl oz • 473 mL", detail: availability("Grande"), priceLabel: "Avg US Price range", price: sizeRange(cards, /^Grande\b/), featured: "Most used" },
      { name: "Venti", tag: "Large", icon: "local_drink", volume: "20 fl oz hot • 24 fl oz iced", detail: availability("Venti"), priceLabel: "Avg US Price range", price: sizeRange(cards, /^Venti\b/) },
      { name: "Trenta", tag: "Cold only", icon: "water_full", volume: "30 fl oz • 887 mL", detail: availability("Trenta"), priceLabel: "Avg US Price range", price: sizeRange(cards, /^Trenta\b/) },
    ],
    body: toDoc(sizeBody),
  };

  // Most searched (design): six of the Elementor cards, sortable; they don't count twice in the hero counter.
  const popular: BlockOf<"productGrid"> = {
    type: "productGrid",
    anchor: "most-searched",
    background: "default",
    eyebrow: "Most in-demand orders",
    eyebrowIcon: "trending_up",
    title: "Most Searched Starbucks Drinks & Prices",
    sortable: true,
    countInFilter: false,
    notes: [],
    items: POPULAR.map((name, i) => {
      const card = need(name);
      // Each keeps its own group, so the hero chips filter these cards too.
      return { ...card, rank: i + 1, badges: [{ text: label(card.group), tone: card.group === "seasonal" ? "tertiary" : "primary" }] };
    }),
  };

  const menuBlocks: BlockOf<"productGrid">[] = menu.map((m) => ({
    type: "productGrid",
    anchor: m.anchor,
    background: "default",
    title: m.section.title,
    eyebrow: m.section.eyebrow ? sentence(m.section.eyebrow) : undefined,
    group: m.anchor,
    sortable: false,
    countInFilter: true,
    items: m.cards.map(stripGroup),
    notes: m.notes,
    comparison: m.comparison,
  }));

  // Categories (Elementor's 2026 version of the design section).
  const cat = later["menu-category-prices"];
  const catItems: BlockOf<"categoryGrid">["items"] = [];
  const catIntro = cat.tokens[0]?.k === "p" ? cat.tokens[0].text : undefined;
  for (let i = 0; i < cat.tokens.length; i++) {
    const t = cat.tokens[i]!;
    if (t.k !== "h") continue;
    const link = linkOf(t.text);
    const [text, priceLabel, price] = cat.tokens.slice(i + 1, i + 4).map((x) => (x.k === "p" ? x.text : ""));
    catItems.push({ icon: CATEGORY_ICONS[catItems.length], title: link?.label ?? t.text, href: link?.href, text: text ?? "", priceLabel: priceLabel || "Price Range", price: price ?? "" });
  }
  const categories: BlockOf<"categoryGrid"> = {
    type: "categoryGrid",
    anchor: "menu-category-prices",
    background: "tinted",
    eyebrow: cat.eyebrow ? sentence(cat.eyebrow) : undefined,
    title: cat.title,
    intro: catIntro,
    items: catItems,
  };

  // Multi-size matrix (design), values from the Elementor cards.
  const matrixCards = MATRIX.map(need);
  const matrix: BlockOf<"dataTable"> = {
    type: "dataTable",
    anchor: "price-matrix",
    background: "default",
    eyebrow: "Multi-size reference sheet",
    title: "2026 Starbucks Multi-Size Price Matrix",
    intro: "Avg US Price by size for popular orders. Food is priced per item.",
    table: {
      columns: [
        { key: "item", label: "Item name", align: "left" },
        { key: "category", label: "Category", align: "left" },
        { key: "tall", label: "Tall (12 oz)", align: "right" },
        { key: "grande", label: "Grande (16 oz)", align: "right", emphasis: true },
        { key: "venti", label: "Venti (20/24 oz)", align: "right" },
        { key: "trenta", label: "Trenta (30 oz)", align: "right" },
        { key: "cal", label: "Cal.", align: "right" },
      ],
      rows: matrixCards.map((c) => {
        const single = !c.sizes.some((s) => /^(Tall|Grande|Venti|Trenta)\b/.test(s.size));
        return {
          group: c.group,
          cells: {
            item: c.name,
            category: label(c.group),
            tall: cellFor(c, /^Tall\b/),
            grande: single ? `${c.sizes[0]?.price ?? "—"} (one item)` : cellFor(c, /^Grande\b/),
            venti: cellFor(c, /^Venti\b/),
            trenta: cellFor(c, /^Trenta\b/),
            cal: c.calories !== undefined ? String(c.calories) : "—",
          },
        };
      }),
    },
    filter: {
      label: "Filter by department:",
      allLabel: "All categories",
      options: [...new Set(matrixCards.map((c) => c.group))].map((g) => ({ value: g, label: label(g) })),
    },
    footnote: "Avg US Price planning guides by size, not live store quotes. Prices reviewed October 2026.",
    footnoteEnd: "Cal. = standard recipe for the item's named serving",
  };

  // Add-ins (Elementor values: non-dairy milk has no extra charge).
  const add = later["customization-prices"];
  const addP = paragraphs(add.tokens.slice(0, add.tokens.findIndex((t) => t.k === "h")));
  const addItems: BlockOf<"priceCards">["items"] = [];
  add.tokens.forEach((t, i) => {
    if (t.k !== "h") return;
    const [text, price] = add.tokens.slice(i + 1, i + 3).map((x) => (x.k === "p" ? x.text : ""));
    const [icon, tone] = ADDON_ICONS[addItems.length] ?? ["add", "neutral"];
    addItems.push({ icon, tone, title: t.text, text, price: price ?? "" });
  });
  const addOns: BlockOf<"priceCards"> = {
    type: "priceCards",
    anchor: "customization-prices",
    background: "tinted",
    eyebrow: add.eyebrow ? sentence(add.eyebrow) : undefined,
    eyebrowIcon: "tune",
    title: add.title,
    intro: addP[0],
    tip: addP[1] ? { icon: "lightbulb", title: addP[1], text: addP[2] ?? "" } : undefined,
    items: addItems,
  };

  // City/state differences (Elementor's illustrative values; percentages computed from its baseline).
  const reg = later["regional-prices"];
  const regH = reg.tokens.map((t, i) => [t, i] as const).filter(([t]) => t.k === "h");
  const points = regH.slice(0, -1).map(([t, i]) => ({ title: (t as { text: string }).text.replace(/^\d+\.\s*/, ""), text: (reg.tokens[i + 1] as { text: string }).text }));
  const [chartHead, chartAt] = regH.at(-1)!;
  const chartP = paragraphs(reg.tokens.slice(chartAt + 1));
  const pairs: { label: string; value: number }[] = [];
  for (let i = 1; i + 1 < chartP.length; i += 2) pairs.push({ label: chartP[i]!, value: priceNumber(chartP[i + 1]!) ?? 0 });
  const base = pairs.find((p) => /baseline/i.test(p.label))?.value ?? pairs[0]?.value ?? 1;
  const top = Math.max(...pairs.map((p) => p.value));
  const regional: BlockOf<"barChart"> = {
    type: "barChart",
    anchor: "regional-prices",
    background: "default",
    eyebrow: reg.eyebrow ? sentence(reg.eyebrow) : undefined,
    title: reg.title,
    intro: reg.tokens[0]?.k === "p" ? reg.tokens[0].text : undefined,
    points,
    chart: {
      title: (chartHead as { text: string }).text,
      badge: "Illustrative",
      caption: chartP[0],
      bars: pairs.map((p) => {
        const pct = Math.round(((p.value - base) / base) * 100);
        const display = p.value === base ? `${formatPrice(p.value)} (baseline)` : `${formatPrice(p.value)} (${pct > 0 ? "+" : ""}${pct}%)`;
        const tone = p.value === base ? "base" : p.value === top ? "peak" : p.value > base ? "high" : "low";
        return { label: p.label, value: p.value, display, tone };
      }),
    },
  };

  const text = (anchor: (typeof LATER)[number]): BlockOf<"richText"> => ({
    type: "richText",
    anchor,
    background: "default",
    title: later[anchor].title,
    doc: toDoc(later[anchor].tokens),
  });

  const faqS = later.faq;
  const faq: BlockOf<"faq"> = {
    type: "faq",
    anchor: "faq",
    background: "default",
    eyebrow: "Consumer research library",
    title: faqS.title,
    columns: 2,
    items: faqS.tokens.flatMap((t, i) => (t.k === "h" && faqS.tokens[i + 1]?.k === "p" ? [{ question: t.text, answer: (faqS.tokens[i + 1] as { text: string }).text }] : [])),
  };

  const blocks: Block[] = [
    hero,
    sizeGuide,
    popular,
    ...menuBlocks,
    categories,
    matrix,
    addOns,
    regional,
    text("price-guide"),
    text("offers"),
    text("print"),
    faq,
    { ...text("choose-order"), background: "tinted" },
  ];

  const anchorLink = (anchor: string) => `/#${anchor}`;
  const menuLink = (label: string, anchor: string): MenuItem => ({ label, href: anchorLink(anchor) });
  const pageLink = (label: string, href: string, children?: MenuItem[]): MenuItem => (children?.length ? { label, href, children } : { label, href });
  const menus: HomepageResult["menus"] = {
    main: {
      name: "Header menu",
      items: [
        pageLink("Drinks Menu", "/starbucks-drinks-menu", [
          pageLink("Coffee Menu", "/starbucks-coffee-menu"),
          pageLink("Tea Menu", "/starbucks-tea-menu"),
          pageLink("Frappuccino Menu", "/starbucks-frappuccino-menu"),
          pageLink("Refreshers Menu", "/starbucks-refreshers-menu"),
          pageLink("Protein Drinks Menu", "/starbucks-protein-drinks-menu"),
        ]),
        pageLink("Food Menu", "/starbucks-food-menu", [
          pageLink("Breakfast Menu", "/starbucks-breakfast-menu"),
          pageLink("Lunch & Sandwich Menu", "/starbucks-lunch-sandwich-menu"),
          pageLink("Bakery & Dessert Menu", "/starbucks-bakery-menu"),
        ]),
        pageLink("Seasonal Menu", "/starbucks-seasonal-menu", [
          pageLink("Fall Menu", "/starbucks-fall-menu"),
          pageLink("Holiday & Christmas Menu", "/starbucks-holiday-menu"),
          pageLink("What’s New on the Menu", "/starbucks-new-menu"),
          pageLink("Spring Menu", "/starbucks-spring-menu"),
          pageLink("Summer Menu", "/starbucks-summer-menu"),
          pageLink("Winter & January Menu", "/starbucks-winter-menu"),
        ]),
        pageLink("Secret Menu", "/starbucks-secret-menu"),
        pageLink("Nutrition", "/starbucks-nutrition-menu"),
        pageLink("Sizes", "/starbucks-sizes"),
      ],
    },
    "category-nav": {
      name: "Category pills",
      items: [
        pageLink("Hot Coffee", "/starbucks-coffee-menu"),
        pageLink("Iced Coffee & Cold Brew", "/starbucks-cold-brew-menu"),
        pageLink("Matcha & Chai", "/starbucks-matcha-menu"),
        pageLink("Tea", "/starbucks-tea-menu"),
        pageLink("Refreshers", "/starbucks-refreshers-menu"),
        pageLink("Frappuccino", "/starbucks-frappuccino-menu"),
        pageLink("Breakfast", "/starbucks-breakfast-menu"),
        pageLink("Bakery", "/starbucks-bakery-menu"),
        pageLink("Seasonal", "/starbucks-seasonal-menu"),
        menuLink("Price Matrix 2026", "price-matrix"),
        pageLink("Cup Sizes", "/starbucks-sizes"),
      ],
    },
    "footer-beverages": {
      name: "Footer: beverages",
      items: [
        pageLink("Hot coffee & espresso", "/starbucks-coffee-menu"),
        pageLink("Iced coffee & cold brew", "/starbucks-cold-brew-menu"),
        pageLink("Matcha, chai & tea", "/starbucks-tea-menu"),
        pageLink("Refreshers & Energy", "/starbucks-refreshers-menu"),
        pageLink("Frappuccino blended drinks", "/starbucks-frappuccino-menu"),
      ],
    },
    "footer-food": {
      name: "Footer: food",
      items: [
        pageLink("Breakfast sandwiches & egg bites", "/starbucks-breakfast-menu"),
        pageLink("Bakery", "/starbucks-bakery-menu"),
        pageLink("Lunch", "/starbucks-lunch-sandwich-menu"),
        pageLink("Cake pops & treats", "/starbucks-cake-pops-menu"),
        pageLink("Seasonal menu", "/starbucks-seasonal-menu"),
      ],
    },
    "footer-guides": {
      name: "Footer: guides",
      items: [
        pageLink("Cup sizes", "/starbucks-sizes"),
        menuLink("Category price ranges", "menu-category-prices"),
        pageLink("Add-in & customization costs", "/starbucks-customizations"),
        menuLink("Prices by city & state", "regional-prices"),
        menuLink("Frequently asked questions", "faq"),
      ],
    },
    "footer-legal": {
      name: "Footer: legal",
      items: [
        pageLink("About", "/about"),
        pageLink("Contact Us", "/contact"),
        pageLink("Editorial Policy", "/editorial-policy"),
        pageLink("Privacy Policy", "/privacy-policy"),
        pageLink("Terms & Disclaimer", "/terms"),
      ],
    },
  };

  const disclaimer = paragraphs(later["choose-order"].tokens).at(-1) ?? "";
  const site: SiteConfigInput = {
    title: plain[0]!,
    tagline: "US menu prices, sizes and nutrition",
    lang: "en",
    favicon: "/uploads/starbucks/favicon.png",
    homepage: "home",
    organization: {
      type: "Organization",
      name: plain[0]!,
      logo: "/uploads/starbucks/brand-mark.png",
      description: "An independent menu guide with photos, serving sizes, standard calories and Avg US Price planning guides for Starbucks drinks and food in the United States.",
      sameAs: [],
    },
    header: {
      layout: "logo-left",
      position: "sticky",
      height: 80,
      background: "surface-container-lowest/95",
      glass: true,
      shadow: "header",
      announcement: {
        background: "primary",
        color: "on-primary",
        start: [{ icon: { name: "verified", color: "primary-fixed" }, text: "Updated for 2026 USA Menus • Avg US Price planning guides" }],
        end: [
          { icon: "info", text: "Independent menu guide", color: "primary-fixed" },
          { text: "Not affiliated with Starbucks", color: "primary-fixed/80" },
        ],
        endVisibility: { hideBelow: "md" },
      },
      logo: { height: 32, title: "Starbucks Menu", titleColor: "primary", subtitle: "US Prices, Sizes & Nutrition" },
      nav: { menu: "main", style: "links", active: { color: "primary" } },
      actions: [{ type: "chip", icon: "location_on", text: "Avg US Price", visibility: { hideBelow: "sm" } }],
      subnav: { menu: "category-nav", style: "pills", background: "surface-container-low", active: { background: "primary-container", color: "on-primary" }, scroll: "horizontal" },
    },
    footer: {
      layout: "brand-columns",
      background: "surface-container-low",
      shadow: "footer",
      brand: {
        icon: { name: "local_cafe", color: "primary", size: 28 },
        title: plain[0]!,
        text: "An independent menu guide with photos, serving sizes, standard calories and Avg US Price planning guides for Starbucks drinks and food in the United States.",
        meta: { icon: "schedule", text: "Prices reviewed October 2026" },
      },
      columns: [
        { heading: "Beverage Catalog", menu: "footer-beverages" },
        { heading: "Food & Nutrition", menu: "footer-food" },
        { heading: "Price Guides & Policy", menu: "footer-guides" },
      ],
      author: {
        heading: "About the author",
        name: "David Livingstone",
        href: "/author/david-livingstone",
        role: "Food Pricing Analyst & Beverage Industry Researcher",
        bio: "David Livingstone is a food pricing analyst and beverage industry researcher specializing in U.S. café menu economics, regional price variations, cup-size value, and standard nutrition comparisons.",
      },
      notice: {
        icon: "gavel",
        title: "Consumer Disclaimer & Editorial Notice",
        body: [
          disclaimer,
          "Avg US Price figures are planning guides, not measured national averages or live store quotes. Your selected store, size, customizations, tax and ordering channel determine the total. Calories are for the standard recipe of the named serving; customizations change them. 2,000 calories a day is used for general nutrition advice, but calorie needs vary.",
        ].join("\n\n"),
      },
      bottom: { copyright: `© {year} ${plain[0]} • Independent menu guide.`, menu: "footer-legal" },
    },
  };

  return {
    blocks,
    seo: { title: seo.seo_title, description: seo.meta_description },
    title: h1.text,
    cards,
    imagePaths,
    site,
    menus,
  };
}

function stripGroup(card: ParsedCard): Product {
  const { group, ...product } = card;
  void group;
  return product;
}
