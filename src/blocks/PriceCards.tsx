import { Icon } from "@/site-parts/Icon";
import type { BlockOf } from "./schema";
import { CONTAINER } from "./Section";

const TONE = {
  primary: "bg-primary-fixed/60 text-primary",
  secondary: "bg-secondary-fixed text-secondary",
  tertiary: "bg-tertiary-fixed text-on-tertiary-fixed",
  neutral: "bg-surface-mid text-fg",
};

// Two columns: explanation and tip on the left, priced add-ons on the right (design "Add-Ins & Customizations").
export function PriceCards({ block, colors }: { block: BlockOf<"priceCards">; colors: Record<string, string> }) {
  return (
    <section id={block.anchor} className={`scroll-mt-40 ${block.background === "tinted" ? "bg-surface-low" : ""}`}>
      <div className={`${CONTAINER} py-10 md:py-12`}>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {block.eyebrow && (
              <p className="t-eyebrow mb-1 inline-flex items-center gap-1 uppercase tracking-wider text-secondary">
                <Icon icon={block.eyebrowIcon} colors={colors} size={15} />
                {block.eyebrow}
              </p>
            )}
            {block.title && <h2 className="t-h2 mb-2 text-primary">{block.title}</h2>}
            {block.intro && <p className="t-body mb-6 text-muted">{block.intro}</p>}
            {block.tip && (
              <div className="flex gap-3 rounded-2xl bg-surface-lowest p-4 shadow-sm">
                <span className="text-tertiary">
                  <Icon icon={block.tip.icon} colors={colors} size={24} />
                </span>
                <div>
                  <p className="text-sm font-bold text-fg">{block.tip.title}</p>
                  <p className="text-xs text-muted">{block.tip.text}</p>
                </div>
              </div>
            )}
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {block.items.map((item) => (
              <li key={item.title} className="flex items-center justify-between gap-3 rounded-2xl bg-surface-lowest p-4 shadow-sm">
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE[item.tone]}`}>
                    <Icon icon={item.icon} colors={colors} size={22} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-fg">{item.title}</span>
                    {item.text && <span className="block text-xs text-muted">{item.text}</span>}
                  </span>
                </span>
                <span className="t-price tabular shrink-0 text-primary">{item.price}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
