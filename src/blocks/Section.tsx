import { Icon } from "@/site-parts/Icon";
import type { IconValue } from "@/theme/values";
import { editBlock, editText, type Edit } from "./edit";

export const CONTAINER = "mx-auto w-full max-w-(--container) px-4 md:px-8";

type Header = { anchor?: string; eyebrow?: string; eyebrowIcon?: IconValue; title?: string; intro?: string; background: "default" | "tinted" };

// Eyebrow, title and intro of a section (also used by blocks with their own layout).
export function SectionHeading({
  block,
  colors,
  edit,
  center = false,
  titleClass = "t-h2 text-primary",
}: {
  block: Header;
  colors: Record<string, string>;
  edit?: Edit;
  center?: boolean;
  titleClass?: string;
}) {
  return (
    <>
      {block.eyebrow && (
        <p className={`t-eyebrow mb-1 inline-flex items-center gap-1 uppercase tracking-wider text-secondary ${center ? "justify-center" : ""}`}>
          <Icon icon={block.eyebrowIcon} colors={colors} size={15} />
          <span {...editText(edit, "eyebrow")}>{block.eyebrow}</span>
        </p>
      )}
      {block.title && (
        <h2 className={titleClass} {...editText(edit, "title")}>
          {block.title}
        </h2>
      )}
      {block.intro && (
        <p className="t-body mt-2 text-muted" {...editText(edit, "intro")}>
          {block.intro}
        </p>
      )}
    </>
  );
}

// The shared section frame: anchor, eyebrow, title, intro, optional tinted band.
export function Section({
  block,
  colors,
  children,
  aside,
  data,
  edit,
}: {
  block: Header;
  colors: Record<string, string>;
  children: React.ReactNode;
  aside?: React.ReactNode;
  data?: Record<string, string>;
  edit?: Edit;
}) {
  const hasHeader = block.eyebrow || block.title || block.intro || aside;
  return (
    <section id={block.anchor} {...data} {...editBlock(edit)} className={`section-deferred scroll-mt-40 ${block.background === "tinted" ? "my-6 bg-surface-low" : ""}`}>
      <div className={`${CONTAINER} py-10 md:py-12`}>
        {hasHeader && (
          <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <SectionHeading block={block} colors={colors} edit={edit} />
            </div>
            {aside}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
