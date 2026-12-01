import { z } from "zod";
import { isSafeUrl } from "@/lib/url";
import { iconValue } from "@/theme/values";

// Page blocks (SPEC.md §8, first slice). Every value is typed: no HTML, CSS or JS strings (§16).

const text = (max: number) => z.string().trim().max(max);
const link = z.string().trim().max(500).refine((v) => isSafeUrl(v), "Links must start with https://, /, #, mailto: or tel:");
const imageSrc = z.string().trim().max(500).refine((v) => /^(\/(?![/\\])|https:\/\/)/i.test(v), "Use an uploaded image or an https:// link");
const key = z.string().regex(/^[a-z][a-z0-9-]{0,59}$/, "Use lowercase letters, numbers and dashes");

export const richDoc = z.looseObject({ type: z.literal("doc") });

const section = {
  anchor: key.optional(),
  eyebrow: text(80).optional(),
  eyebrowIcon: iconValue.optional(),
  title: text(200).optional(),
  intro: text(1500).optional(),
  background: z.enum(["default", "tinted"]).default("default"),
};

const image = z.strictObject({
  src: imageSrc,
  alt: text(300).default(""),
  width: z.number().int().min(1).max(10000).optional(), // intrinsic size, so the page doesn't jump while loading
  height: z.number().int().min(1).max(10000).optional(),
});
const tone = z.enum(["primary", "secondary", "tertiary", "neutral"]);

export const productSchema = z.strictObject({
  name: text(150).min(1),
  image: image.optional(),
  serving: text(150).optional(),
  calories: z.number().int().min(0).max(5000).optional(),
  description: text(600).optional(),
  badges: z.array(z.strictObject({ text: text(40), tone: tone.default("neutral") })).max(3).default([]),
  sizes: z.array(z.strictObject({ size: text(40), serving: text(40).optional(), price: text(30) })).max(8).default([]),
  priceLabel: text(40).default("Avg US Price"),
  rank: z.number().int().min(0).max(1000).optional(),
  group: key.optional(), // filter group when it differs from the grid's
});
export type Product = z.infer<typeof productSchema>;

const tableColumn = z.strictObject({
  key,
  label: text(60),
  align: z.enum(["left", "center", "right"]).default("left"),
  emphasis: z.boolean().optional(),
});
const tableRow = z.strictObject({ cells: z.record(key, text(200)), group: key.optional() });
export const tableSchema = z.strictObject({
  title: text(200).optional(),
  columns: z.array(tableColumn).min(1).max(10),
  rows: z.array(tableRow).max(300),
});
export type Table = z.infer<typeof tableSchema>;

export const heroBlock = z.strictObject({
  type: z.literal("hero"),
  ...section,
  badge: text(120).optional(),
  titleAccent: text(80).optional(),
  stats: z.array(z.strictObject({ icon: iconValue.optional(), title: text(60), text: text(80) })).max(4).default([]),
  search: z.strictObject({ placeholder: text(200), allLabel: text(40).default("Showing all") }).optional(),
  chips: z.array(z.strictObject({ label: text(40), groups: z.array(key).max(10) })).max(12).default([]),
  note: z.strictObject({ icon: iconValue.optional(), text: text(1000) }).optional(),
  legend: z.array(text(40)).max(6).default([]),
  links: z.array(z.strictObject({ label: text(80), href: link })).max(12).default([]),
});

export const sizeGuideBlock = z.strictObject({
  type: z.literal("sizeGuide"),
  ...section,
  sizes: z
    .array(
      z.strictObject({
        name: text(30),
        tag: text(30).optional(),
        icon: iconValue.optional(),
        volume: text(60),
        detail: text(120).optional(),
        priceLabel: text(40).default("Avg US Price"),
        price: text(40).optional(),
        featured: text(30).optional(),
      }),
    )
    .max(8),
  body: richDoc.optional(),
});

export const productGridBlock = z.strictObject({
  type: z.literal("productGrid"),
  ...section,
  group: key.optional(),
  countInFilter: z.boolean().default(true),
  sortable: z.boolean().default(false),
  items: z.array(productSchema).max(200),
  notes: z.array(text(1500)).max(10).default([]),
  comparison: tableSchema.optional(),
});

export const categoryGridBlock = z.strictObject({
  type: z.literal("categoryGrid"),
  ...section,
  items: z
    .array(z.strictObject({ icon: iconValue.optional(), title: text(80), href: link.optional(), text: text(300), priceLabel: text(40).default("Price Range"), price: text(40) }))
    .max(24),
});

export const dataTableBlock = z.strictObject({
  type: z.literal("dataTable"),
  ...section,
  table: tableSchema,
  filter: z.strictObject({ label: text(40), allLabel: text(40), options: z.array(z.strictObject({ value: key, label: text(60) })).max(20) }).optional(),
  footnote: text(300).optional(),
  footnoteEnd: text(200).optional(),
});

export const priceCardsBlock = z.strictObject({
  type: z.literal("priceCards"),
  ...section,
  tip: z.strictObject({ icon: iconValue.optional(), title: text(80), text: text(400) }).optional(),
  items: z.array(z.strictObject({ icon: iconValue.optional(), tone: tone.default("primary"), title: text(80), text: text(160).optional(), price: text(30) })).max(12),
});

export const barChartBlock = z.strictObject({
  type: z.literal("barChart"),
  ...section,
  points: z.array(z.strictObject({ title: text(120), text: text(600) })).max(6).default([]),
  chart: z.strictObject({
    title: text(120),
    badge: text(40).optional(),
    caption: text(300).optional(),
    bars: z
      .array(z.strictObject({ label: text(80), value: z.number().min(0).max(100000), display: text(40), tone: z.enum(["base", "high", "low", "peak"]).default("high") }))
      .max(12),
  }),
});

export const richTextBlock = z.strictObject({ type: z.literal("richText"), ...section, doc: richDoc });

export const faqBlock = z.strictObject({
  type: z.literal("faq"),
  ...section,
  columns: z.union([z.literal(1), z.literal(2)]).default(2),
  items: z.array(z.strictObject({ question: text(300), answer: text(3000) })).max(50),
});

export const nutritionCalculatorBlock = z.strictObject({
  type: z.literal("nutritionCalculator"),
  ...section,
});

export const blockSchema = z.discriminatedUnion("type", [
  heroBlock,
  sizeGuideBlock,
  productGridBlock,
  categoryGridBlock,
  dataTableBlock,
  priceCardsBlock,
  barChartBlock,
  richTextBlock,
  faqBlock,
  nutritionCalculatorBlock,
]);

export const pageBlocksSchema = z.array(blockSchema).max(200);

export type Block = z.infer<typeof blockSchema>;
export type BlockInput = z.input<typeof blockSchema>;
export type BlockOf<T extends Block["type"]> = Extract<Block, { type: T }>;

// Admin-entered JSON-LD: data only (never script), a schema.org object, escaped by jsonLd() when rendered.
export const customJsonLdSchema = z
  .looseObject({
    "@context": z.string().regex(/^https?:\/\/schema\.org\/?$/, 'Set "@context" to "https://schema.org"'),
    "@type": z.union([z.string().regex(/^[A-Za-z]{1,60}$/), z.array(z.string().regex(/^[A-Za-z]{1,60}$/)).min(1).max(5)]),
  })
  .refine((v) => JSON.stringify(v).length <= 20_000, "Keep each structured data block under 20 KB");

// Which structured data the page emits. Everything automatic is on unless switched off here.
export const structuredDataSchema = z.strictObject({
  website: z.boolean().default(true), // WebSite + Organization (homepage only)
  breadcrumbs: z.boolean().default(true),
  faq: z.boolean().default(true),
  menu: z.boolean().default(true),
  custom: z.array(customJsonLdSchema).max(10).default([]),
});
export type StructuredDataSettings = z.infer<typeof structuredDataSchema>;

export const pageSeoSchema = z.strictObject({
  title: text(120).optional(),
  description: text(300).optional(),
  ogImage: imageSrc.optional(),
  noindex: z.boolean().optional(),
  structuredData: structuredDataSchema.optional(),
});
export type PageSeo = z.infer<typeof pageSeoSchema>;
