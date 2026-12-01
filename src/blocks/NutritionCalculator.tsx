import type { Edit } from "./edit";
import { NutritionCalculatorClient } from "./islands/NutritionCalculatorClient";
import type { BlockOf } from "./schema";
import { Section } from "./Section";

export function NutritionCalculator({ block, colors, edit }: { block: BlockOf<"nutritionCalculator">; colors: Record<string, string>; edit?: Edit }) {
  return (
    <Section block={block} colors={colors} edit={edit}>
      <NutritionCalculatorClient />
    </Section>
  );
}
