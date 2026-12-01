import { IconGlyph } from "@/site-parts/icon-paths";
import { editBlock, editItem, editText, type Edit } from "./edit";
import type { BlockOf } from "./schema";
import { CONTAINER, SectionHeading } from "./Section";

// FAQPage structured data for these questions is part of the page's graph (src/seo/graph.ts).
// In the editor every answer is open, so it can be clicked and edited.
export function Faq({ block, colors, edit }: { block: BlockOf<"faq">; colors: Record<string, string>; edit?: Edit }) {
  return (
    <section id={block.anchor} {...editBlock(edit)} className={`section-deferred scroll-mt-40 ${block.background === "tinted" ? "bg-surface-low" : ""}`}>
      <div className={`${CONTAINER} py-10 md:py-12`}>
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <SectionHeading block={block} colors={colors} edit={edit} center />
        </div>
        <div className={`grid grid-cols-1 items-start gap-4 ${block.columns === 2 ? "md:grid-cols-2" : "mx-auto max-w-3xl"}`}>
          {block.items.map((item, i) => (
            <details key={i} open={edit ? true : undefined} {...editItem(edit, `items.${i}`)} className="group rounded-2xl bg-surface-lowest p-5 shadow-sm open:shadow-md">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold text-fg [&::-webkit-details-marker]:hidden">
                <span {...editText(edit, `items.${i}.question`)}>{item.question}</span>
                <IconGlyph name="expand_more" size={24} className="shrink-0 text-primary transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted" {...editText(edit, `items.${i}.answer`)}>
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
