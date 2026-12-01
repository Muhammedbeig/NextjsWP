import type { BlockInput } from "@/blocks/schema";

// "Add section" library: every block type with starter content, so a new section looks finished at once.
export type BlockPreset = { type: BlockInput["type"]; label: string; description: string; value: BlockInput };

export const BLOCK_PRESETS: BlockPreset[] = [
  {
    type: "hero",
    label: "Hero",
    description: "Big title, intro, highlights and optional search",
    value: {
      type: "hero",
      title: "Page title",
      intro: "One or two sentences about what this page offers.",
      stats: [{ icon: "verified", title: "Fact one", text: "Short supporting line" }],
    },
  },
  {
    type: "productGrid",
    label: "Product cards",
    description: "Cards with photo, calories and a price for every size",
    value: {
      type: "productGrid",
      title: "Menu items",
      items: [
        { name: "Item name", serving: "Grande · 16 fl oz", calories: 150, description: "Short description.", sizes: [{ size: "Tall", price: "$4.25" }, { size: "Grande", price: "$4.75" }] },
      ],
    },
  },
  {
    type: "categoryGrid",
    label: "Category tiles",
    description: "Linked tiles with a price range each",
    value: { type: "categoryGrid", title: "Browse by category", items: [{ icon: "coffee", title: "Category", text: "What's in it.", price: "$3.00 – $5.00" }] },
  },
  {
    type: "dataTable",
    label: "Table",
    description: "Comparison or price table, optional department filter",
    value: {
      type: "dataTable",
      title: "Price table",
      table: {
        columns: [
          { key: "item", label: "Item" },
          { key: "price", label: "Price", align: "right", emphasis: true },
        ],
        rows: [{ cells: { item: "Item name", price: "$4.75" } }],
      },
    },
  },
  {
    type: "priceCards",
    label: "Add-on prices",
    description: "Explanation, a tip and priced extras",
    value: { type: "priceCards", title: "What extras cost", intro: "Typical prices for add-ons.", items: [{ icon: "add", title: "Extra", text: "What it is", price: "+$0.80" }] },
  },
  {
    type: "barChart",
    label: "Bar chart",
    description: "Points on the left, a labelled bar chart on the right",
    value: {
      type: "barChart",
      title: "How prices compare",
      points: [{ title: "First reason", text: "Explain it in a sentence." }],
      chart: { title: "Example", bars: [{ label: "A", value: 5, display: "$5.00" }, { label: "B", value: 6, display: "$6.00", tone: "peak" }] },
    },
  },
  {
    type: "sizeGuide",
    label: "Size guide",
    description: "Cup or portion sizes with volume and price range",
    value: { type: "sizeGuide", title: "Sizes", sizes: [{ name: "Tall", volume: "12 fl oz", price: "$3.95 – $5.25" }, { name: "Grande", volume: "16 fl oz", price: "$4.45 – $5.95", featured: "Popular" }] },
  },
  {
    type: "richText",
    label: "Text",
    description: "Headings, paragraphs, lists and links",
    value: { type: "richText", title: "Section title", doc: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Write here." }] }] } },
  },
  {
    type: "faq",
    label: "FAQ",
    description: "Questions and answers (adds FAQ structured data)",
    value: { type: "faq", title: "Frequently asked questions", items: [{ question: "A common question?", answer: "A clear, short answer." }] },
  },
  {
    type: "nutritionCalculator",
    label: "Nutrition calculator",
    description: "Interactive Starbucks drink & food calorie, macro, and price calculator",
    value: { type: "nutritionCalculator", anchor: "interactive-calculator", eyebrow: "Interactive tool", eyebrowIcon: "calculate", title: "Interactive Starbucks Calorie & Macro Calculator" },
  },
];
