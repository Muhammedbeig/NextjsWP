import Image from "next/image";
import { editItem, editText, type Edit } from "./edit";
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

// Card widths: 1 column on phones, 2 from 768 px, 3 from 1024 px inside the container.
const CARD_SIZES = "(min-width: 1024px) 380px, (min-width: 768px) 46vw, calc(100vw - 64px)";

// Uploaded photos get responsive WebP sizes; outside images are shown as they are.
function CardImage({ image, fallbackAlt, blurFill = false }: { image: NonNullable<Product["image"]>; fallbackAlt: string; blurFill?: boolean }) {
  const local = image.src.startsWith("/uploads/");
  const width = image.width ?? 800;
  const height = image.height ?? 800;
  const alt = image.alt || fallbackAlt;
  if (!local) {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element -- remote image, not optimized */}
        <img src={image.src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="card-media-img" />
      </>
    );
  }
  return (
    <>
      {blurFill && <Image src={image.src} alt="" aria-hidden width={64} height={Math.round((64 * height) / width)} sizes="64px" decoding="async" className="card-media-blur" />}
      <Image src={image.src} alt={alt} width={width} height={height} sizes={CARD_SIZES} decoding="async" className="card-media-img" />
    </>
  );
}

// The reference unit (DESIGN.md "Menu Item Card"): photo, badges, name, serving, note, every size with its price.
export function ProductCard({ item, group, counted, edit, at, blurFill = false }: { item: Product; group?: string; counted: boolean; edit?: Edit; at?: string; blurFill?: boolean }) {
  const grande = item.sizes.find((s) => /^grande/i.test(s.size)) ?? item.sizes[0];
  const price = grande ? priceNumber(grande.price) : null;
  const searchTokens = `${item.name} ${item.description ?? ""} ${group ?? ""} ${item.sizes.map((s) => s.size).join(" ")}`.toLowerCase();
  const sizeTokens = item.sizes.map((s) => s.size.toLowerCase().split(/\s+/)[0]).filter(Boolean).join(",");
  const cols = item.sizes.length >= 5 ? "grid-cols-3" : item.sizes.length === 1 ? "grid-cols-1" : "grid-cols-2";
  const t = (rel: string) => (at ? editText(edit, `${at}.${rel}`) : {});
  return (
    <article
      {...(at ? editItem(edit, at) : {})}
      data-menu-item=""
      data-name={item.name.toLowerCase()}
      data-label={item.name}
      data-search={searchTokens}
      data-sizes={sizeTokens}
      data-group={group}
      data-count={counted ? undefined : "false"}
      data-rank={item.rank}
      data-price={price ?? undefined}
      data-cal={item.calories}
      data-img={item.image?.src}
      data-price-text={grande?.price}
      className="flex flex-col justify-between rounded-2xl bg-surface-lowest p-4 shadow-md transition hover:shadow-xl"
    >
      <div>
        {/* Frame shape, fit, fill, padding, corners and zoom come from the theme (Appearance → Images), for every card at once. */}
        <div className="card-media mb-4 w-full">
          {item.image && <CardImage image={item.image} fallbackAlt={item.name} blurFill={blurFill} />}
          <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
            {item.calories !== undefined && <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${BADGE.neutral}`}>{item.calories} Cal</span>}
            {item.badges.map((b, i) => (
              <span key={i} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${BADGE[b.tone]}`} {...t(`badges.${i}.text`)}>
                {b.text}
              </span>
            ))}
          </div>
        </div>
        <h3 className="t-h3 font-bold text-fg" {...t("name")}>
          {item.name}
        </h3>
        {item.serving && (
          <p className="mt-0.5 text-xs font-semibold text-secondary" {...t("serving")}>
            {item.serving}
          </p>
        )}
        {item.description && (
          <p className="mt-1 mb-4 text-sm text-muted" {...t("description")}>
            {item.description}
          </p>
        )}
      </div>
      {item.sizes.length > 0 && (
        <div className="rounded-xl bg-surface-low p-3">
          <div className="mb-2 flex justify-between text-[11px] font-bold text-secondary">
            <span>Size availability</span>
            <span className="text-primary" {...t("priceLabel")}>
              {item.priceLabel}
            </span>
          </div>
          <ul className={`grid ${cols} gap-2 text-center`}>
            {item.sizes.map((s, i) => (
              <li key={i} className="rounded-lg bg-surface-lowest px-2 py-1.5 shadow-sm" {...(at ? editItem(edit, `${at}.sizes.${i}`) : {})}>
                <span className="block text-[11px] font-semibold text-muted">
                  <span {...t(`sizes.${i}.size`)}>{s.size}</span>
                  {s.serving && (
                    <>
                      {" ("}
                      <span {...t(`sizes.${i}.serving`)}>{s.serving}</span>
                      {")"}
                    </>
                  )}
                </span>
                <span className="t-price tabular text-primary" {...t(`sizes.${i}.price`)}>
                  {s.price}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

function Comparison({ table, id, edit }: { table: Table; id: string; edit?: Edit }) {
  return (
    <div className="mt-8" {...editItem(edit, "comparison")}>
      {table.title && (
        <h3 className="t-h3 mb-3 text-fg" {...editText(edit, "comparison.title")}>
          {table.title}
        </h3>
      )}
      <TableView table={table} id={id} edit={edit} at="comparison" />
    </div>
  );
}

export function ProductGrid({ block, colors, index, edit, blurFill = false }: { block: BlockOf<"productGrid">; colors: Record<string, string>; index: number; edit?: Edit; blurFill?: boolean }) {
  const gridId = `grid-${block.anchor ?? index}`;
  return (
    <Section
      block={block}
      colors={colors}
      edit={edit}
      data={{ "data-menu-section": "" }}
      aside={block.sortable ? <SortSelect target={gridId} /> : undefined}
    >
      <div id={gridId} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {block.items.map((item, i) => (
          <ProductCard key={i} item={item} group={item.group ?? block.group} counted={block.countInFilter} edit={edit} at={`items.${i}`} blurFill={blurFill} />
        ))}
      </div>
      {block.notes.map((n, i) => (
        <p key={i} className="t-body mt-6 max-w-4xl text-muted" {...editText(edit, `notes.${i}`)}>
          {n}
        </p>
      ))}
      {block.comparison && <Comparison table={block.comparison} id={`${gridId}-compare`} edit={edit} />}
    </Section>
  );
}
