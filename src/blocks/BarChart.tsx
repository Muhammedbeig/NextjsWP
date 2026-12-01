import { editBlock, editItem, editText, type Edit } from "./edit";
import type { BlockOf } from "./schema";
import { CONTAINER, SectionHeading } from "./Section";

const BAR = { base: "bg-outline", high: "bg-primary-container", low: "bg-secondary", peak: "bg-danger" };

// Explanation with numbered points beside a horizontal bar chart (design "Why Do Prices Differ").
export function BarChart({ block, colors, edit }: { block: BlockOf<"barChart">; colors: Record<string, string>; edit?: Edit }) {
  const max = Math.max(...block.chart.bars.map((b) => b.value), 1);
  return (
    <section id={block.anchor} {...editBlock(edit)} className="section-deferred scroll-mt-40">
      <div className={`${CONTAINER} py-10 md:py-12`}>
        <div className="grid grid-cols-1 items-center gap-8 rounded-3xl bg-surface-lowest p-6 shadow-sm md:p-8 lg:grid-cols-2">
          <div>
            <div className="mb-6">
              <SectionHeading block={block} colors={colors} edit={edit} titleClass="t-h2 mb-2 text-primary" />
            </div>
            <ol className="space-y-4">
              {block.points.map((p, i) => (
                <li key={i} className="flex gap-3" {...editItem(edit, `points.${i}`)}>
                  <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-fg" {...editText(edit, `points.${i}.title`)}>
                      {p.title}
                    </span>
                    <span className="block text-sm text-muted" {...editText(edit, `points.${i}.text`)}>
                      {p.text}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <figure className="rounded-2xl bg-surface-low p-5" {...editItem(edit, "chart")}>
            <figcaption className="mb-4">
              <span className="flex items-center justify-between gap-2">
                <span className="t-h3 text-fg" {...editText(edit, "chart.title")}>
                  {block.chart.title}
                </span>
                {block.chart.badge && (
                  <span className="text-xs text-muted" {...editText(edit, "chart.badge")}>
                    {block.chart.badge}
                  </span>
                )}
              </span>
              {block.chart.caption && (
                <span className="mt-1 block text-xs text-muted" {...editText(edit, "chart.caption")}>
                  {block.chart.caption}
                </span>
              )}
            </figcaption>
            <ul className="space-y-3">
              {block.chart.bars.map((bar, i) => (
                <li key={i} {...editItem(edit, `chart.bars.${i}`)}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-fg" {...editText(edit, `chart.bars.${i}.label`)}>
                      {bar.label}
                    </span>
                    <span className={`tabular font-bold ${bar.tone === "peak" ? "text-danger" : "text-primary"}`} {...editText(edit, `chart.bars.${i}.display`)}>
                      {bar.display}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-high" aria-hidden>
                    <div className={`h-full rounded-full ${BAR[bar.tone]}`} style={{ width: `${Math.round((bar.value / max) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </div>
    </section>
  );
}
