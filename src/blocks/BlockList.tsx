import { renderRichText } from "@/editor/render";
import { BarChart } from "./BarChart";
import { CategoryGrid } from "./CategoryGrid";
import { DataTable } from "./DataTable";
import { Faq } from "./Faq";
import { Hero } from "./Hero";
import { PriceCards } from "./PriceCards";
import { ProductGrid } from "./ProductGrid";
import type { Block, BlockOf } from "./schema";
import { Section } from "./Section";
import { SizeGuide } from "./SizeGuide";

function RichTextBlock({ block, colors }: { block: BlockOf<"richText">; colors: Record<string, string> }) {
  return (
    <Section block={block} colors={colors}>
      <div className="rich-text max-w-4xl" dangerouslySetInnerHTML={{ __html: renderRichText(block.doc).html }} />
    </Section>
  );
}

// Block registry: type → renderer (SPEC.md §8.5). Blocks were validated by pageBlocksSchema before they get here.
export function BlockList({ blocks, colors }: { blocks: Block[]; colors: Record<string, string> }) {
  return blocks.map((block, i) => {
    switch (block.type) {
      case "hero":
        return <Hero key={i} block={block} colors={colors} />;
      case "sizeGuide":
        return <SizeGuide key={i} block={block} colors={colors} />;
      case "productGrid":
        return <ProductGrid key={i} block={block} colors={colors} index={i} />;
      case "categoryGrid":
        return <CategoryGrid key={i} block={block} colors={colors} />;
      case "dataTable":
        return <DataTable key={i} block={block} colors={colors} index={i} />;
      case "priceCards":
        return <PriceCards key={i} block={block} colors={colors} />;
      case "barChart":
        return <BarChart key={i} block={block} colors={colors} />;
      case "richText":
        return <RichTextBlock key={i} block={block} colors={colors} />;
      case "faq":
        return <Faq key={i} block={block} />;
    }
  });
}
