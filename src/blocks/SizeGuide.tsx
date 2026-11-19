import { renderRichText } from "@/editor/render";
import { Icon } from "@/site-parts/Icon";
import type { BlockOf } from "./schema";
import { editItem, editText, type Edit } from "./edit";
import { Section } from "./Section";

// Cup silhouettes grow with the size, as in the design.
function Cup({ step }: { step: number }) {
  const h = 34 + step * 6;
  return (
    <svg aria-hidden viewBox={`0 0 24 ${h}`} className="w-8 text-secondary" style={{ height: 32 + step * 6 }} fill="currentColor">
      <path d={`M${3 - step * 0.3} 6h${18 + step * 0.6}v${h - 10}a4 4 0 0 1-4 4H${7 - step * 0.3}a4 4 0 0 1-4-4V6z`} opacity={0.3 + step * 0.1} />
      <path d="M1 3h22v3H1z" />
    </svg>
  );
}

export function SizeGuide({ block, colors, edit }: { block: BlockOf<"sizeGuide">; colors: Record<string, string>; edit?: Edit }) {
  const body = block.body ? renderRichText(block.body).html : "";
  return (
    <Section block={block} colors={colors} edit={edit}>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {block.sizes.map((s, i) => (
          <div
            key={i}
            {...editItem(edit, `sizes.${i}`)}
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-surface-lowest p-4 transition ${s.featured ? "shadow-md ring-2 ring-primary/20 hover:shadow-lg" : "shadow-sm hover:shadow-md"}`}
          >
            {s.featured && (
              <span className="absolute -right-8 top-4 rotate-45 bg-primary px-8 py-0.5 text-[9px] font-bold uppercase tracking-wider text-on-primary">{s.featured}</span>
            )}
            <div>
              <div className="mb-2 flex items-center justify-between">
                {s.tag && <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${s.featured ? "bg-primary/10 text-primary" : "bg-surface-mid text-muted"}`}>{s.tag}</span>}
                <Icon icon={s.icon} colors={colors} size={20} />
              </div>
              <div className="mb-3 flex h-14 items-end justify-center">
                <Cup step={i} />
              </div>
              <h3 className="t-h3 text-fg" {...editText(edit, `sizes.${i}.name`)}>
                {s.name}
              </h3>
              <p className="text-xs font-semibold text-muted" {...editText(edit, `sizes.${i}.volume`)}>
                {s.volume}
              </p>
              {s.detail && (
                <p className="mt-1 text-xs text-muted" {...editText(edit, `sizes.${i}.detail`)}>
                  {s.detail}
                </p>
              )}
            </div>
            {s.price && (
              <div className="mt-4 rounded-xl bg-surface-low p-2.5">
                <span className="block text-[11px] font-bold text-secondary" {...editText(edit, `sizes.${i}.priceLabel`)}>
                  {s.priceLabel}
                </span>
                <span className="t-price tabular text-primary" {...editText(edit, `sizes.${i}.price`)}>
                  {s.price}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
      {body && <div className="rich-text mt-8 max-w-4xl" {...editItem(edit, "body")} dangerouslySetInnerHTML={{ __html: body }} />}
    </Section>
  );
}
