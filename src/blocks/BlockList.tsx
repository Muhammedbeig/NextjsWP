import { renderRichText } from "@/editor/render";
import { BarChart } from "./BarChart";
import { CategoryGrid } from "./CategoryGrid";
import { DataTable } from "./DataTable";
import type { Edit } from "./edit";
import { Faq } from "./Faq";
import { Hero } from "./Hero";
import { NutritionCalculator } from "./NutritionCalculator";
import { PriceCards } from "./PriceCards";
import { ProductGrid } from "./ProductGrid";
import type { Block, BlockOf } from "./schema";
import { Section } from "./Section";
import { SizeGuide } from "./SizeGuide";

function RichTextBlock({ block, colors, edit }: { block: BlockOf<"richText">; colors: Record<string, string>; edit?: Edit }) {
  return (
    <Section block={block} colors={colors} edit={edit}>
      <div className="rich-text max-w-4xl" dangerouslySetInnerHTML={{ __html: renderRichText(block.doc).html }} />
    </Section>
  );
}

// Block registry: type → renderer (SPEC.md §8.5). Blocks were validated by pageBlocksSchema before they get here.
// `editing` is only set by the visual editor's canvas, which adds data-edit-* markers.
export function BlockList({ blocks, colors, editing = false, blurFill = false }: { blocks: Block[]; colors: Record<string, string>; editing?: boolean; blurFill?: boolean }) {
  return blocks.map((block, i) => {
    const edit: Edit = editing ? { block: i } : undefined;
    switch (block.type) {
      case "hero":
        return <Hero key={i} block={block} colors={colors} edit={edit} />;
      case "sizeGuide":
        return <SizeGuide key={i} block={block} colors={colors} edit={edit} />;
      case "productGrid":
        return <ProductGrid key={i} block={block} colors={colors} index={i} edit={edit} blurFill={blurFill} />;
      case "categoryGrid":
        return <CategoryGrid key={i} block={block} colors={colors} edit={edit} />;
      case "dataTable":
        return <DataTable key={i} block={block} colors={colors} index={i} edit={edit} />;
      case "priceCards":
        return <PriceCards key={i} block={block} colors={colors} edit={edit} />;
      case "barChart":
        return <BarChart key={i} block={block} colors={colors} edit={edit} />;
      case "richText":
        return <RichTextBlock key={i} block={block} colors={colors} edit={edit} />;
      case "faq":
        return <Faq key={i} block={block} colors={colors} edit={edit} />;
      case "nutritionCalculator":
        return <NutritionCalculator key={i} block={block} colors={colors} edit={edit} />;
    }
  });
}
