import { Icon } from "@/site-parts/Icon";
import type { BlockOf } from "./schema";
import { Section } from "./Section";

export function CategoryGrid({ block, colors }: { block: BlockOf<"categoryGrid">; colors: Record<string, string> }) {
  return (
    <Section block={block} colors={colors}>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {block.items.map((item) => {
          const inner = (
            <>
              <div>
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-fixed/50 text-primary">
                  <Icon icon={item.icon} colors={colors} size={24} />
                </span>
                <h3 className="t-h3 font-bold text-fg">{item.title}</h3>
                <p className="mt-1 text-xs text-muted">{item.text}</p>
              </div>
              <div className="mt-4 border-t border-surface-mid pt-3">
                <span className="block text-[11px] font-bold text-secondary">{item.priceLabel}</span>
                <span className="t-price tabular text-primary">{item.price}</span>
              </div>
            </>
          );
          const cls = "flex h-full flex-col justify-between rounded-2xl bg-surface-lowest p-4 shadow-sm transition hover:shadow-md";
          return (
            <li key={item.title}>
              {item.href ? (
                <a href={item.href} className={`${cls} hover:ring-2 hover:ring-primary/20`}>
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
