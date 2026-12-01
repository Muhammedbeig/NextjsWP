import { iconParts, type IconValue } from "@/theme/values";
import type { Block } from "./schema";

// Icon names a list of blocks uses, so the icon font can be subset.
export function blockIcons(blocks: Block[]): string[] {
  const found = new Set<string>();
  const add = (icon: IconValue | undefined) => {
    const name = iconParts(icon)?.name;
    if (name) found.add(name);
  };
  for (const b of blocks) {
    add(b.eyebrowIcon);
    if (b.type === "hero") {
      b.stats.forEach((s) => add(s.icon));
      add(b.note?.icon);
      if (b.search) {
        found.add("search");
        found.add("tune");
      }
    }
    if (b.type === "nutritionCalculator") found.add("calculate");
    if (b.type === "sizeGuide") b.sizes.forEach((s) => add(s.icon));
    if (b.type === "categoryGrid") b.items.forEach((i) => add(i.icon));
    if (b.type === "priceCards") {
      add(b.tip?.icon);
      b.items.forEach((i) => add(i.icon));
    }
    if (b.type === "faq") found.add("expand_more");
  }
  return [...found];
}
