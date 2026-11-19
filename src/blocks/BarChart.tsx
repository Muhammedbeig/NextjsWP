import { Icon } from "@/site-parts/Icon";
import type { BlockOf } from "./schema";
import { CONTAINER } from "./Section";

const BAR = { base: "bg-outline", high: "bg-primary-container", low: "bg-secondary", peak: "bg-danger" };

// Explanation with numbered points beside a horizontal bar chart (design "Why Do Prices Differ").
export function BarChart({ block, colors }: { block: BlockOf<"barChart">; colors: Record<string, string> }) {
  const max = Math.max(...block.chart.bars.map((b) => b.value), 1);
  return (
    <section id={block.anchor} className="scroll-mt-40">
      <div className={`${CONTAINER} py-10 md:py-12`}>
        <div className="grid grid-cols-1 items-center gap-8 rounded-3xl bg-surface-lowest p-6 shadow-sm md:p-8 lg:grid-cols-2">
          <div>
            {block.eyebrow && (
              <p className="t-eyebrow mb-1 inline-flex items-center gap-1 uppercase tracking-wider text-secondary">
                <Icon icon={block.eyebrowIcon} colors={colors} size={15} />
                {block.eyebrow}
              </p>
            )}
            {block.title && <h2 className="t-h2 mb-2 text-primary">{block.title}</h2>}
            {block.intro && <p className="t-body mb-6 text-muted">{block.intro}</p>}
            <ol className="space-y-4">
              {block.points.map((p, i) => (
                <li key={p.title} className="flex gap-3">
                  <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-fg">{p.title}</span>
                    <span className="block text-sm text-muted">{p.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <figure className="rounded-2xl bg-surface-low p-5">
            <figcaption className="mb-4">
              <span className="flex items-center justify-between gap-2">
                <span className="t-h3 text-fg">{block.chart.title}</span>
                {block.chart.badge && <span className="text-xs text-muted">{block.chart.badge}</span>}
              </span>
              {block.chart.caption && <span className="mt-1 block text-xs text-muted">{block.chart.caption}</span>}
            </figcaption>
            <ul className="space-y-3">
              {block.chart.bars.map((bar) => (
                <li key={bar.label}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-fg">{bar.label}</span>
                    <span className={`tabular font-bold ${bar.tone === "peak" ? "text-danger" : "text-primary"}`}>{bar.display}</span>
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
