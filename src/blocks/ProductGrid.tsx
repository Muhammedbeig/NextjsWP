import { SortSelect } from "./islands/SortSelect";
import { priceNumber } from "./price";
import type { BlockOf, Product, Table } from "./schema";
import { Section } from "./Section";
import { TableView } from "./TableView";

const BADGE = {
  primary: "bg-primary text-on-primary",
  secondary: "bg-secondary-fixed text-secondary",
  tertiary: "bg-tertiary-fixed text-on-tertiary-fixed",
  neutral: "bg-surface-lowest/90 text-primary backdrop-blur",
};

// The reference unit (DESIGN.md "Menu Item Card"): photo, badges, name, serving, note, every size with its price.
export function ProductCard({ item, group, counted }: { item: Product; group?: string; counted: boolean }) {
  const grande = item.sizes.find((s) => /^grande/i.test(s.size)) ?? item.sizes[0];
  const price = grande ? priceNumber(grande.price) : null;
  const cols = item.sizes.length >= 5 ? "grid-cols-3" : item.sizes.length === 1 ? "grid-cols-1" : "grid-cols-2";
  return (
    <article
      data-menu-item=""
      data-name={item.name.toLowerCase()}
      data-group={group}
      data-count={counted ? undefined : "false"}
      data-rank={item.rank}
      data-price={price ?? undefined}
      data-cal={item.calories}
      className="flex flex-col justify-between rounded-2xl bg-surface-lowest p-4 shadow-md transition hover:shadow-xl"
    >
      <div>
        {/* Frame shape, fit, fill, padding, corners and zoom come from the theme (Appearance → Images), for every card at once. */}
        <div className="card-media mb-4 w-full">
          {item.image && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- blurred fill copy, shown only when the theme asks for it */}
              <img src={item.image.src} alt="" aria-hidden loading="lazy" decoding="async" className="card-media-blur" />
              {/* eslint-disable-next-line @next/next/no-img-element -- uploaded product photo */}
              <img src={item.image.src} alt={item.image.alt} loading="lazy" decoding="async" className="card-media-img" />
            </>
          )}
          <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
            {item.calories !== undefined && <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${BADGE.neutral}`}>{item.calories} Cal</span>}
            {item.badges.map((b) => (
              <span key={b.text} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${BADGE[b.tone]}`}>
                {b.text}
              </span>
            ))}
          </div>
        </div>
        <h3 className="t-h3 font-bold text-fg">{item.name}</h3>
        {item.serving && <p className="mt-0.5 text-xs font-semibold text-secondary">{item.serving}</p>}
        {item.description && <p className="mt-1 mb-4 text-sm text-muted">{item.description}</p>}
      </div>
      {item.sizes.length > 0 && (
        <div className="rounded-xl bg-surface-low p-3">
          <div className="mb-2 flex justify-between text-[11px] font-bold text-secondary">
            <span>Size availability</span>
            <span className="text-primary">{item.priceLabel}</span>
          </div>
          <ul className={`grid ${cols} gap-2 text-center`}>
            {item.sizes.map((s) => (
              <li key={`${s.size}-${s.serving}`} className="rounded-lg bg-surface-lowest px-2 py-1.5 shadow-sm">
                <span className="block text-[11px] font-semibold text-muted">
                  {s.size}
                  {s.serving ? ` (${s.serving})` : ""}
                </span>
                <span className="t-price tabular text-primary">{s.price}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

function Comparison({ table, id }: { table: Table; id: string }) {
  return (
    <div className="mt-8">
      {table.title && <h3 className="t-h3 mb-3 text-fg">{table.title}</h3>}
      <TableView table={table} id={id} />
    </div>
  );
}

export function ProductGrid({ block, colors, index }: { block: BlockOf<"productGrid">; colors: Record<string, string>; index: number }) {
  const gridId = `grid-${block.anchor ?? index}`;
  return (
    <Section
      block={block}
      colors={colors}
      data={{ "data-menu-section": "" }}
      aside={block.sortable ? <SortSelect target={gridId} /> : undefined}
    >
      <div id={gridId} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {block.items.map((item) => (
          <ProductCard key={item.name} item={item} group={item.group ?? block.group} counted={block.countInFilter} />
        ))}
      </div>
      {block.notes.map((n, i) => (
        <p key={i} className="t-body mt-6 max-w-4xl text-muted">
          {n}
        </p>
      ))}
      {block.comparison && <Comparison table={block.comparison} id={`${gridId}-compare`} />}
    </Section>
  );
}
