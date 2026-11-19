import { Icon } from "@/site-parts/Icon";
import type { IconValue } from "@/theme/values";

export const CONTAINER = "mx-auto w-full max-w-(--container) px-4 md:px-8";

type Header = { anchor?: string; eyebrow?: string; eyebrowIcon?: IconValue; title?: string; intro?: string; background: "default" | "tinted" };

// The shared section frame: anchor, eyebrow, title, intro, optional tinted band.
export function Section({
  block,
  colors,
  children,
  aside,
  data,
}: {
  block: Header;
  colors: Record<string, string>;
  children: React.ReactNode;
  aside?: React.ReactNode;
  data?: Record<string, string>;
}) {
  const hasHeader = block.eyebrow || block.title || block.intro || aside;
  return (
    <section id={block.anchor} {...data} className={`scroll-mt-40 ${block.background === "tinted" ? "my-6 bg-surface-low" : ""}`}>
      <div className={`${CONTAINER} py-10 md:py-12`}>
        {hasHeader && (
          <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div className="max-w-3xl">
              {block.eyebrow && (
                <p className="t-eyebrow mb-1 inline-flex items-center gap-1 uppercase tracking-wider text-secondary">
                  <Icon icon={block.eyebrowIcon} colors={colors} size={15} />
                  {block.eyebrow}
                </p>
              )}
              {block.title && <h2 className="t-h2 text-primary">{block.title}</h2>}
              {block.intro && <p className="t-body mt-2 text-muted">{block.intro}</p>}
            </div>
            {aside}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
