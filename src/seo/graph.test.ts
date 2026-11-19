import { describe, expect, it } from "vitest";
import { pageSeoSchema, type Block } from "@/blocks/schema";
import { DEFAULT_SITE } from "@/site-parts/defaults";
import { siteSchema } from "@/site-parts/schema";
import { pageGraph, siteGraph } from "./graph";

const url = (p: string) => `https://example.com${p}`;
const site = siteSchema.parse({ ...DEFAULT_SITE, title: "Menu Site", organization: { type: "Restaurant", sameAs: ["https://x.com/menu"] } });

const blocks: Block[] = [
  {
    type: "productGrid",
    title: "Hot coffee",
    background: "default",
    countInFilter: true,
    sortable: false,
    notes: [],
    items: [{ name: "Latte", calories: 190, serving: "Grande · 16 fl oz", description: "Espresso and milk.", image: { src: "/uploads/s/latte.jpg", alt: "" }, badges: [], sizes: [{ size: "Grande", price: "$5.47" }], priceLabel: "Avg US Price" }],
  },
  {
    type: "productGrid",
    title: "Most searched",
    background: "default",
    countInFilter: false,
    sortable: true,
    notes: [],
    items: [{ name: "Latte", badges: [], sizes: [], priceLabel: "Avg US Price" }],
  },
  { type: "faq", background: "default", columns: 2, items: [{ question: "Q?", answer: "A." }] },
];

const page = (seo = {}) => ({ title: "Coffee menu", slug: "coffee-menu", blocks, seo: pageSeoSchema.parse(seo) });
const types = (g: { "@graph": { "@type": string }[] }) => g["@graph"].map((n) => n["@type"]);

describe("page structured data", () => {
  it("adds WebSite and Organization on the homepage only", () => {
    const home = pageGraph({ page: page(), site, isHome: true, url }).graph as never;
    expect(types(home)).toEqual(["WebSite", "Restaurant", "WebPage", "FAQPage", "Menu"]);
    const inner = pageGraph({ page: page(), site, isHome: false, url }).graph as never;
    expect(types(inner)).toEqual(["WebPage", "BreadcrumbList", "FAQPage", "Menu"]);
    expect(types(siteGraph(site, url) as never)).toEqual(["WebSite", "Restaurant"]);
  });

  it("builds breadcrumbs and a menu without prices or ratings, listing each item once", () => {
    const { graph } = pageGraph({ page: page(), site, isHome: false, url });
    const nodes = (graph as { "@graph": Record<string, unknown>[] })["@graph"];
    const crumbs = nodes.find((n) => n["@type"] === "BreadcrumbList") as { itemListElement: { item: string }[] };
    expect(crumbs.itemListElement.map((c) => c.item)).toEqual(["https://example.com/", "https://example.com/coffee-menu"]);
    const menu = nodes.find((n) => n["@type"] === "Menu") as { hasMenuSection: { name: string; hasMenuItem: Record<string, unknown>[] }[] };
    expect(menu.hasMenuSection).toHaveLength(1);
    const item = menu.hasMenuSection[0]!.hasMenuItem[0]!;
    expect(item).toMatchObject({ name: "Latte", image: "https://example.com/uploads/s/latte.jpg", nutrition: { calories: "190 calories" } });
    const text = JSON.stringify(graph);
    expect(text).not.toMatch(/"offers"|"Offer"|aggregateRating|"price"/);
  });

  it("lets the page switch automatic types off and add its own JSON-LD", () => {
    const custom = { "@context": "https://schema.org", "@type": "HowTo", name: "Order a latte" };
    const { graph, custom: extra } = pageGraph({ page: page({ structuredData: { faq: false, menu: false, breadcrumbs: false, custom: [custom] } }), site, isHome: false, url });
    expect(types(graph as never)).toEqual(["WebPage"]);
    expect(extra).toEqual([custom]);
  });

  it("rejects custom JSON-LD that isn't a schema.org object", () => {
    const bad = (c: unknown) => pageSeoSchema.safeParse({ structuredData: { custom: [c] } }).success;
    expect(bad({ "@type": "HowTo" })).toBe(false);
    expect(bad({ "@context": "https://evil.example", "@type": "HowTo" })).toBe(false);
    expect(bad({ "@context": "https://schema.org", "@type": "How To<script>" })).toBe(false);
    expect(bad("<script>alert(1)</script>")).toBe(false);
    expect(bad({ "@context": "https://schema.org", "@type": "HowTo", text: "x".repeat(21_000) })).toBe(false);
    expect(bad({ "@context": "https://schema.org", "@type": ["HowTo", "Thing"] })).toBe(true);
  });
});
